import asyncio
import json
import logging
from typing import Dict, Set, Any
from fastapi import WebSocket, WebSocketDisconnect
from datetime import datetime

logger = logging.getLogger(__name__)

class ConnectionManager:
    def __init__(self):
        # Store active connections by session
        self.active_connections: Dict[str, Dict[str, WebSocket]] = {}
        # Store session participants
        self.session_participants: Dict[str, Dict[str, Dict[str, Any]]] = {}
        
    async def connect(self, websocket: WebSocket, session_id: str, client_id: str):
        """Connect a client to a session"""
        await websocket.accept()
        
        # Initialize session if it doesn't exist
        if session_id not in self.active_connections:
            self.active_connections[session_id] = {}
            self.session_participants[session_id] = {}
        
        # Add connection
        self.active_connections[session_id][client_id] = websocket
        
        logger.info(f"Client {client_id} connected to session {session_id}")
        
        # Notify other participants
        await self.broadcast_to_session(session_id, {
            "type": "user_joined",
            "client_id": client_id,
            "timestamp": datetime.now().isoformat(),
            "session_id": session_id
        }, exclude_client=client_id)
    
    def disconnect(self, session_id: str, client_id: str):
        """Disconnect a client from a session"""
        if session_id in self.active_connections:
            if client_id in self.active_connections[session_id]:
                del self.active_connections[session_id][client_id]
                
            # Remove from participants
            if session_id in self.session_participants:
                if client_id in self.session_participants[session_id]:
                    del self.session_participants[session_id][client_id]
            
            # Clean up empty sessions
            if not self.active_connections[session_id]:
                del self.active_connections[session_id]
                if session_id in self.session_participants:
                    del self.session_participants[session_id]
        
        logger.info(f"Client {client_id} disconnected from session {session_id}")
    
    async def send_personal_message(self, message: Dict[str, Any], session_id: str, client_id: str):
        """Send a message to a specific client"""
        if session_id in self.active_connections and client_id in self.active_connections[session_id]:
            try:
                await self.active_connections[session_id][client_id].send_text(json.dumps(message))
            except Exception as e:
                logger.error(f"Error sending personal message: {e}")
                self.disconnect(session_id, client_id)
    
    async def broadcast_to_session(self, session_id: str, message: Dict[str, Any], exclude_client: str = None):
        """Broadcast a message to all clients in a session"""
        if session_id in self.active_connections:
            disconnected_clients = []
            
            for client_id, connection in self.active_connections[session_id].items():
                if client_id != exclude_client:
                    try:
                        await connection.send_text(json.dumps(message))
                    except Exception as e:
                        logger.error(f"Error broadcasting to {client_id}: {e}")
                        disconnected_clients.append(client_id)
            
            # Clean up disconnected clients
            for client_id in disconnected_clients:
                self.disconnect(session_id, client_id)
    
    async def handle_message(self, session_id: str, client_id: str, message: Dict[str, Any]):
        """Handle incoming messages from clients"""
        message_type = message.get("type")
        
        if message_type == "join_session":
            # Add participant info
            if session_id not in self.session_participants:
                self.session_participants[session_id] = {}
            
            self.session_participants[session_id][client_id] = {
                "name": message.get("user_info", {}).get("name", f"User {client_id}"),
                "role": message.get("user_info", {}).get("role", "student"),
                "joined_at": datetime.now().isoformat()
            }
            
            # Notify others about new participant
            await self.broadcast_to_session(session_id, {
                "type": "user_joined",
                "client_id": client_id,
                "user_info": self.session_participants[session_id][client_id],
                "timestamp": datetime.now().isoformat()
            }, exclude_client=client_id)
            
            # Send current participants to new user
            participants = list(self.session_participants[session_id].values())
            await self.send_personal_message({
                "type": "session_info",
                "participants": participants,
                "session_id": session_id
            }, session_id, client_id)
            
        elif message_type == "code_update":
            # Broadcast code update to other participants
            await self.broadcast_to_session(session_id, {
                "type": "code_update",
                "client_id": client_id,
                "code": message.get("code", ""),
                "timestamp": datetime.now().isoformat()
            }, exclude_client=client_id)
            
        elif message_type == "cursor_position":
            # Broadcast cursor position
            await self.broadcast_to_session(session_id, {
                "type": "cursor_position",
                "client_id": client_id,
                "position": message.get("position", {}),
                "timestamp": datetime.now().isoformat()
            }, exclude_client=client_id)
            
        elif message_type == "chat_message":
            # Broadcast chat message
            await self.broadcast_to_session(session_id, {
                "type": "chat_message",
                "client_id": client_id,
                "message": message.get("message", ""),
                "timestamp": datetime.now().isoformat()
            })
            
        elif message_type == "leave_session":
            # Handle session leave
            await self.broadcast_to_session(session_id, {
                "type": "user_disconnected",
                "client_id": client_id,
                "timestamp": datetime.now().isoformat()
            }, exclude_client=client_id)
            
            self.disconnect(session_id, client_id)
            
        else:
            logger.warning(f"Unknown message type: {message_type}")

# Global connection manager
manager = ConnectionManager()

async def websocket_endpoint(websocket: WebSocket, session_id: str, client_id: str):
    """WebSocket endpoint for real-time collaboration"""
    await manager.connect(websocket, session_id, client_id)
    
    try:
        while True:
            # Receive message from client
            data = await websocket.receive_text()
            
            try:
                message = json.loads(data)
                await manager.handle_message(session_id, client_id, message)
            except json.JSONDecodeError:
                logger.error(f"Invalid JSON received from {client_id}")
                continue
                
    except WebSocketDisconnect:
        logger.info(f"WebSocket disconnected for {client_id}")
    except Exception as e:
        logger.error(f"WebSocket error for {client_id}: {e}")
    finally:
        manager.disconnect(session_id, client_id)