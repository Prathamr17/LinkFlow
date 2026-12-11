
import asyncio
import json
from datetime import datetime, timezone

from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from fastapi.responses import StreamingResponse

router = APIRouter(
    prefix="/api/v1/realtime",
    tags=["Realtime"]
)


# WebSocket: two-way communication
@router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()

    print("WebSocket client connected")

    try:
        while True:
            message = await websocket.receive_text()

            await websocket.send_json({
                "message": f"Received: {message}",
                "timestamp": datetime.now(timezone.utc).isoformat()
            })

    except WebSocketDisconnect:
        print("WebSocket client disconnected")


# SSE: server-to-client event stream
@router.get("/events")
async def server_sent_events():

    async def event_generator():
        for number in range(1, 6):

            event_data = {
                "event": "linkflow.update",
                "count": number,
                "timestamp": datetime.now(timezone.utc).isoformat()
            }

            yield (
                f"id: {number}\n"
                f"event: linkflow.update\n"
                f"data: {json.dumps(event_data)}\n\n"
            )

            await asyncio.sleep(1)

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no"
        }
    )
