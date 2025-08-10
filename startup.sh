# #!/bin/bash

# echo "🚀 Starting CodeCraft Monorepo..."

# # Set default ports - Azure App Service expects port 8080
# AZURE_PORT=${PORT:-8080}
# BACKEND_PORT=${BACKEND_PORT:-8000}
# FRONTEND_PORT=${FRONTEND_PORT:-3000}

# # Function to check if a port is available
# check_port() {
#     local port=$1
#     if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null ; then
#         echo "Port $port is already in use"
#         return 1
#     fi
#     return 0
# }

# # Function to wait for a service to be ready
# wait_for_service() {
#     local url=$1
#     local max_attempts=30
#     local attempt=1
    
#     echo "Waiting for service at $url..."
#     while [ $attempt -le $max_attempts ]; do
#         if curl -s "$url" > /dev/null; then
#             echo "✅ Service ready at $url"
#             return 0
#         fi
#         echo "Attempt $attempt/$max_attempts: Service not ready yet..."
#         sleep 2
#         attempt=$((attempt + 1))
#     done
#     echo "❌ Service failed to start at $url"
#     return 1
# }

# # Start backend (FastAPI)
# echo "🐍 Starting FastAPI backend on port $BACKEND_PORT..."
# cd backend

# # Install Python dependencies if needed
# if [ ! -d "venv" ]; then
#     echo "Creating Python virtual environment..."
#     python3 -m venv venv
# fi

# # Activate virtual environment
# source venv/bin/activate

# # Install requirements
# echo "Installing Python dependencies..."
# pip install -r requirements.txt

# # Start backend in background
# echo "Starting backend server..."
# python start.py &
# BACKEND_PID=$!

# # Wait for backend to be ready
# sleep 5
# if wait_for_service "http://localhost:$BACKEND_PORT/health"; then
#     echo "✅ Backend started successfully (PID: $BACKEND_PID)"
# else
#     echo "❌ Backend failed to start"
#     exit 1
# fi

# # Go back to root and start frontend
# cd ..

# # Start frontend (Next.js)
# echo "⚛️ Starting Next.js frontend on port $FRONTEND_PORT..."
# cd frontend

# # Install Node.js dependencies if needed
# if [ ! -d "node_modules" ]; then
#     echo "Installing Node.js dependencies..."
#     npm install
# fi

# # Build the frontend
# echo "Building Next.js application..."
# npm run build

# # Start frontend in background
# echo "Starting frontend server..."
# npm start &
# FRONTEND_PID=$!

# # Wait for frontend to be ready
# sleep 10
# if wait_for_service "http://localhost:$FRONTEND_PORT"; then
#     echo "✅ Frontend started successfully (PID: $FRONTEND_PID)"
# else
#     echo "❌ Frontend failed to start"
#     exit 1
# fi

# # Go back to root
# cd ..

# echo "🎉 Both services are running!"
# echo "Backend: http://localhost:$BACKEND_PORT"
# echo "Frontend: http://localhost:$FRONTEND_PORT"
# echo "Azure Health Check: http://localhost:$AZURE_PORT"

# # Start a simple HTTP server on Azure's expected port to handle health checks
# echo "🌐 Starting Azure health check server on port $AZURE_PORT..."
# python3 -c "
# import http.server
# import socketserver
# import urllib.request
# import urllib.parse
# import json
# import os

# class HealthCheckHandler(http.server.BaseHTTPRequestHandler):
#     def do_GET(self):
#         if self.path == '/health':
#             # Health check endpoint for Azure
#             self.send_response(200)
#             self.send_header('Content-type', 'application/json')
#             self.end_headers()
            
#             response = {
#                 'status': 'healthy',
#                 'environment': os.getenv('ENVIRONMENT', 'production'),
#                 'services': {
#                     'azure_proxy': 'healthy',
#                     'backend': 'running',
#                     'frontend': 'running'
#                 },
#                 'ports': {
#                     'azure': $AZURE_PORT,
#                     'backend': $BACKEND_PORT,
#                     'frontend': $FRONTEND_PORT
#                 }
#             }
            
#             self.wfile.write(json.dumps(response, indent=2).encode())
#         elif self.path.startswith('/api/'):
#             # Proxy API requests to backend
#             try:
#                 backend_url = f'http://localhost:$BACKEND_PORT{self.path}'
#                 req = urllib.request.Request(backend_url)
#                 with urllib.request.urlopen(backend_url) as response:
#                     self.send_response(response.status)
#                     for header, value in response.getheaders():
#                         self.send_header(header, value)
#                     self.end_headers()
#                     self.wfile.write(response.read())
#             except Exception as e:
#                 self.send_response(502)
#                 self.send_header('Content-type', 'application/json')
#                 self.end_headers()
#                 self.wfile.write(json.dumps({'error': 'Backend unavailable', 'details': str(e)}).encode())
#         elif self.path == '/' or self.path.startswith('/_next/'):
#             # Proxy frontend requests
#             try:
#                 frontend_url = f'http://localhost:$FRONTEND_PORT{self.path}'
#                 req = urllib.request.Request(frontend_url)
#                 with urllib.request.urlopen(frontend_url) as response:
#                     self.send_response(response.status)
#                     for header, value in response.getheaders():
#                         self.send_header(header, value)
#                     self.end_headers()
#                     self.wfile.write(response.read())
#             except Exception as e:
#                 self.send_response(502)
#                 self.send_header('Content-type', 'application/json')
#                 self.end_headers()
#                 self.wfile.write(json.dumps({'error': 'Frontend unavailable', 'details': str(e)}).encode())
#         else:
#             # Default response
#             self.send_response(200)
#             self.send_header('Content-type', 'text/html')
#             self.end_headers()
#             self.wfile.write(b'<h1>CodeCraft Platform</h1><p>Both services are running!</p>')
    
#     def log_message(self, format, *args):
#         # Suppress access logs for cleaner output
#         pass

# # Start the server
# with socketserver.TCPServer(('', $AZURE_PORT), HealthCheckHandler) as httpd:
#     print(f'✅ Azure health check server running on port $AZURE_PORT')
#     httpd.serve_forever()
# " &
# AZURE_PID=$!

# # Keep the script running and monitor processes
# while true; do
#     # Check if Azure proxy is still running
#     if ! kill -0 $AZURE_PID 2>/dev/null; then
#         echo "❌ Azure proxy process died, restarting..."
#         python3 -c "
# import http.server
# import socketserver
# import urllib.request
# import urllib.parse
# import json
# import os

# class HealthCheckHandler(http.server.BaseHTTPRequestHandler):
#     def do_GET(self):
#         if self.path == '/health':
#             self.send_response(200)
#             self.send_header('Content-type', 'application/json')
#             self.end_headers()
#             response = {'status': 'healthy', 'environment': os.getenv('ENVIRONMENT', 'production')}
#             self.wfile.write(json.dumps(response).encode())
#         else:
#             self.send_response(200)
#             self.send_header('Content-type', 'text/html')
#             self.end_headers()
#             self.wfile.write(b'<h1>CodeCraft Platform</h1><p>Azure proxy restarted!</p>')
    
#     def log_message(self, format, *args):
#         pass

# with socketserver.TCPServer(('', $AZURE_PORT), HealthCheckHandler) as httpd:
#     httpd.serve_forever()
# " &
#         AZURE_PID=$!
#         sleep 2
#     fi
    
#     # Check if backend is still running
#     if ! kill -0 $BACKEND_PID 2>/dev/null; then
#         echo "❌ Backend process died, restarting..."
#         cd backend
#         source venv/bin/activate
#         python start.py &
#         BACKEND_PID=$!
#         cd ..
#         sleep 5
#     fi
    
#     # Check if frontend is still running
#     if ! kill -0 $FRONTEND_PID 2>/dev/null; then
#         echo "❌ Frontend process died, restarting..."
#         cd frontend
#         npm start &
#         FRONTEND_PID=$!
#         cd ..
#         sleep 5
#     fi
    
#     # Wait before next check
#     sleep 30
# done 
#!/bin/bash

# Start backend
cd backend
gunicorn main:app --bind=0.0.0.0:8000 &

# Start frontend
cd ../
npm install
npm run build
npm start
