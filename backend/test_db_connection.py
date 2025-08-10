import psycopg2
from dotenv import load_dotenv
import os

# Load environment variables from .env
load_dotenv()

# Fetch variables from SUPABASE_DB_URL
db_url = os.getenv("SUPABASE_DB_URL")
print(f"Database URL: {db_url}")

if db_url and db_url.startswith("postgresql://"):
    # Parse the connection string
    # Format: postgresql://username:password@host:port/dbname
    try:
        # Remove postgresql:// prefix
        connection_string = db_url.replace("postgresql://", "")
        
        # Split into credentials and host parts
        if "@" in connection_string:
            credentials, host_part = connection_string.split("@", 1)
            user, password = credentials.split(":", 1)
            
            # Split host part
            if ":" in host_part:
                host, port_db = host_part.split(":", 1)
                if "/" in port_db:
                    port, dbname = port_db.split("/", 1)
                else:
                    port = port_db
                    dbname = "postgres"
            else:
                host = host_part.split("/")[0]
                port = "5432"
                dbname = host_part.split("/")[1] if "/" in host_part else "postgres"
        else:
            print("Invalid connection string format")
            exit(1)
            
        print(f"Parsed connection details:")
        print(f"  User: {user}")
        print(f"  Password: {'*' * len(password)}")
        print(f"  Host: {host}")
        print(f"  Port: {port}")
        print(f"  Database: {dbname}")
        
        # Connect to the database
        print(f"\n🔌 Attempting to connect to {host}:{port}...")
        connection = psycopg2.connect(
            user=user,
            password=password,
            host=host,
            port=port,
            dbname=dbname,
            sslmode="require"  # Supabase requires SSL
        )
        print("✅ Connection successful!")
        
        # Create a cursor to execute SQL queries
        cursor = connection.cursor()
        
        # Test basic query
        cursor.execute("SELECT NOW();")
        result = cursor.fetchone()
        print(f"⏰ Current Time: {result[0]}")
        
        # Test database version
        cursor.execute("SELECT version();")
        version = cursor.fetchone()
        print(f"🐘 PostgreSQL Version: {version[0][:50]}...")
        
        # Test if we can see tables
        cursor.execute("""
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public' 
            ORDER BY table_name;
        """)
        tables = cursor.fetchall()
        print(f"📋 Available tables: {[table[0] for table in tables]}")
        
        # Close the cursor and connection
        cursor.close()
        connection.close()
        print("🔒 Connection closed successfully.")
        
    except Exception as e:
        print(f"❌ Failed to connect: {e}")
        print(f"Error type: {type(e).__name__}")
        
        # Additional debugging info
        if "Name or service not known" in str(e):
            print("\n🔍 This looks like a DNS resolution issue.")
            print("Possible causes:")
            print("  - Corporate firewall blocking external domains")
            print("  - Network configuration issues")
            print("  - VPN requirements")
        elif "Connection refused" in str(e):
            print("\n🔍 This looks like a connection refused issue.")
            print("Possible causes:")
            print("  - Port 5432 is blocked")
            print("  - Firewall blocking outbound connections")
            print("  - Supabase service is down")
        elif "SSL" in str(e):
            print("\n🔍 This looks like an SSL configuration issue.")
            print("Possible causes:")
            print("  - SSL mode not properly configured")
            print("  - Certificate validation issues")
else:
    print("❌ SUPABASE_DB_URL not found or invalid format")
    print("Please check your .env file") 