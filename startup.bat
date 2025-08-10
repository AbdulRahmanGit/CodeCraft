@echo off
echo 🚀 Starting CodeCraft Monorepo...

REM Set default ports - Azure App Service expects port 8080
set AZURE_PORT=8080
set BACKEND_PORT=8000
set FRONTEND_PORT=3000

REM Start backend (FastAPI)
echo 🐍 Starting FastAPI backend on port %BACKEND_PORT%...
cd backend

REM Create virtual environment if it doesn't exist
if not exist "venv" (
    echo Creating Python virtual environment...
    python -m venv venv
)

REM Activate virtual environment
call venv\Scripts\activate.bat

REM Install requirements
echo Installing Python dependencies...
pip install -r requirements.txt

REM Start backend in background
echo Starting backend server...
start /B python start.py

REM Wait a moment for backend to start
timeout /t 5 /nobreak > nul

REM Go back to root and start frontend
cd ..

REM Start frontend (Next.js)
echo ⚛️ Starting Next.js frontend on port %FRONTEND_PORT%...
cd frontend

REM Install Node.js dependencies if needed
if not exist "node_modules" (
    echo Installing Node.js dependencies...
    npm install
)

REM Build the frontend
echo Building Next.js application...
npm run build

REM Start frontend in background
echo Starting frontend server...
start /B npm start

REM Go back to root
cd ..

echo 🎉 Both services are starting...
echo Backend: http://localhost:%BACKEND_PORT%
echo Frontend: http://localhost:%FRONTEND_PORT%
echo.
echo Press any key to stop all services...
pause > nul

REM Stop all background processes
taskkill /f /im python.exe > nul 2>&1
taskkill /f /im node.exe > nul 2>&1

echo Services stopped. 