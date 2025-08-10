#!/usr/bin/env python3
"""
Script to update the .env file with correct configuration
"""

import os

# Read the current .env file
env_path = '.env'
if os.path.exists(env_path):
    with open(env_path, 'r') as f:
        content = f.read()
    
    # Update Judge0 configuration to use free executor
    lines = content.split('\n')
    updated_lines = []
    
    for line in lines:
        if line.startswith('JUDGE0_API_KEY='):
            updated_lines.append('JUDGE0_API_KEY=')
        elif line.startswith('JUDGE0_URL='):
            updated_lines.append('JUDGE0_URL=http://localhost:2358')
        else:
            updated_lines.append(line)
    
    # Write back the updated content
    with open(env_path, 'w') as f:
        f.write('\n'.join(updated_lines))
    
    print("✅ .env file updated successfully!")
    print("📝 Judge0 configuration set to use local instance")
    print("🔧 Free executor will be used as fallback")
else:
    print("❌ .env file not found!")

if __name__ == "__main__":
    # Create a simple .env file if it doesn't exist
    if not os.path.exists(env_path):
        env_content = """# Database Configuration
DATABASE_URL=postgresql://username:password@localhost:5432/codecraft
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Redis Configuration
REDIS_URL=redis://localhost:6379

# Email Configuration (Gmail SMTP)
EMAIL_ADDRESS=your_email@gmail.com
EMAIL_PASSWORD=your_app_password

# JWT Configuration
JWT_SECRET=your_jwt_secret_key
JWT_ALGORITHM=HS256
JWT_EXPIRATION=3600

# Docker Configuration
DOCKER_HOST=unix:///var/run/docker.sock

# Judge0 Configuration - Local Instance (Free executor as fallback)
JUDGE0_API_KEY=
JUDGE0_URL=http://localhost:2358

# Server Configuration
HOST=0.0.0.0
PORT=8000
DEBUG=true
"""
        with open(env_path, 'w') as f:
            f.write(env_content)
        print("✅ .env file created successfully!")
    else:
        print("✅ .env file already exists!") 