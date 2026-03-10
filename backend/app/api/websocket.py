from fastapi import APIRouter, WebSocket, WebSocketDisconnect

router = APIRouter()

class ConnectionManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast(self, message: bytes, sender: WebSocket):
        for connection in self.active_connections:
            if connection != sender:
                try:
                    await connection.send_bytes(message)
                except Exception as e:
                    print(f"[Warn] WebSocket Broadcast Error: {e}")

manager = ConnectionManager()

@router.websocket("/ws/editor/{document_id}")
async def websocket_editor(websocket: WebSocket, document_id: str):
    """
    Yjs 클라이언트 간 문서 동기화 데이터를 중계하는 핵심 엔드포인트
    (단순 Relay 방식으로 구현하여 y-websocket 공급자와 호환되도록 구성)
    """
    await manager.connect(websocket)
    print(f"[Info] New client connected to document: {document_id}")
    try:
        while True:
            data = await websocket.receive_bytes()
            # Yjs에서 전달된 바이너리 데이터를 발송자를 제외한 모든 연결 클라이언트에게 전송
            await manager.broadcast(data, sender=websocket)
    except WebSocketDisconnect:
        print(f"[Info] Client disconnected from document: {document_id}")
        manager.disconnect(websocket)
    except Exception as e:
        print(f"[Error] WebSocket connection error: {e}")
        manager.disconnect(websocket)
