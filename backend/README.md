# CodeCraft Backend

FastAPI backend for the CodeCraft platform providing code execution, assessment, and real-time collaboration features.

## Features

- **Code Execution**: Sandboxed Docker containers for safe code execution
- **Assessment System**: Automated testing and scoring
- **Real-time Collaboration**: WebSocket-based code sharing
- **Email Service**: OTP delivery and notifications
- **Health Monitoring**: Service status and performance metrics

## Setup

### Prerequisites

- Python 3.8+
- Docker
- Redis (optional, for caching)
- PostgreSQL (optional, for database)

### Installation

1. **Install Python dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

2. **Set up environment variables**:
   ```bash
   cp env.example .env
   # Edit .env with your configuration
   ```

3. **Start the server**:
   ```bash
   python start.py
   ```

### Development

```bash
# Start with auto-reload
python start.py

# Or use uvicorn directly
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

## API Endpoints

### Health Check
- `GET /` - API status
- `GET /health` - Detailed service health

### Code Execution
- `POST /execute` - Execute code in sandbox
- `GET /execution/{execution_id}` - Get execution status

### Assessment
- `POST /assess` - Assess code submission

### Real-time
- `WS /ws/{client_id}` - WebSocket for collaboration

### Email
- `POST /send-email` - Send email notifications

## Supported Languages

- Python 3.11
- JavaScript (Node.js 18)
- Java 17
- C++ (GCC 11)

## Security

- Docker container isolation
- Resource limits (CPU, memory)
- Network access restrictions
- Timeout mechanisms
- Input validation

## Architecture

```
FastAPI App (Port 8000)
├── Code Execution Service
├── Assessment Service
├── WebSocket Manager
├── Email Service
└── Health Monitor
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `API_HOST` | Server host | `0.0.0.0` |
| `API_PORT` | Server port | `8000` |
| `DEBUG` | Debug mode | `false` |
| `REDIS_URL` | Redis connection | `redis://localhost:6379` |
| `DOCKER_HOST` | Docker socket | `unix://var/run/docker.sock` | 