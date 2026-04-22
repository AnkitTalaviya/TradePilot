from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from app.core.config import settings

router = APIRouter(tags=["realtime"])


@router.websocket("/ws/market-stream")
async def market_stream(websocket: WebSocket) -> None:
    await websocket.accept()
    await websocket.send_json(
        {
            "type": "system.ready",
            "message": "Realtime market stream scaffold is online.",
            "heartbeatSeconds": settings.ws_heartbeat_seconds,
        }
    )

    try:
        while True:
            message = await websocket.receive_text()

            if message.lower() == "ping":
                await websocket.send_json({"type": "pong"})
                continue

            await websocket.send_json(
                {
                    "type": "system.echo",
                    "message": "Realtime delivery contracts will be added in step 2.",
                    "received": message,
                }
            )
    except WebSocketDisconnect:
        return
