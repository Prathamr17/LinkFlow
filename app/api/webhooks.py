import os
import hmac
import hashlib
import json
import time

from fastapi import APIRouter, Request, HTTPException
from datetime import datetime, timezone

from app.core.config import settings

router = APIRouter(
    prefix="/api/v1/webhooks",
    tags=["Webhooks"]
)

WEBHOOK_SECRET = settings.WEBHOOK_SECRET

MAX_TIMESTAMP_AGE = 300

# Store processed webhook event IDs
processed_events = set()


@router.post("/events")
async def receive_webhook(request: Request):

    if not WEBHOOK_SECRET:
        raise HTTPException(
            status_code=500,
            detail="Webhook secret not configured"
        )

    body = await request.body()

    signature = request.headers.get("X-Webhook-Signature")
    timestamp = request.headers.get("X-Webhook-Timestamp")

    if not signature or not timestamp:
        raise HTTPException(
            status_code=401,
            detail="Missing signature or timestamp"
        )

    try:
        timestamp_int = int(timestamp)
    except ValueError:
        raise HTTPException(
            status_code=401,
            detail="Invalid timestamp"
        )

    if abs(int(time.time()) - timestamp_int) > MAX_TIMESTAMP_AGE:
        raise HTTPException(
            status_code=401,
            detail="Webhook timestamp expired"
        )

    signed_payload = timestamp.encode() + b"." + body

    expected_signature = hmac.new(
        WEBHOOK_SECRET.encode(),
        signed_payload,
        hashlib.sha256
    ).hexdigest()

    if not hmac.compare_digest(
        expected_signature,
        signature
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid webhook signature"
        )

    try:
        payload = json.loads(body)
    except (json.JSONDecodeError, UnicodeDecodeError):
        raise HTTPException(
            status_code=400,
            detail="Invalid JSON payload"
        )

    event_id = payload.get("event_id")

    if not isinstance(event_id, str) or not event_id.strip():
        raise HTTPException(
            status_code=400,
            detail="Missing or invalid event_id"
        )

    # Check for duplicate events
    if event_id in processed_events:
        return {
            "message": "Duplicate event ignored",
            "event_id": event_id
        }

    # Process the event
    print("Processing webhook:", payload)

    # Mark event as processed
    processed_events.add(event_id)

    return {
        "message": "Webhook processed successfully",
        "event_id": event_id,
        "event": payload.get("event", "unknown"),
        "received_at": datetime.now(timezone.utc).isoformat()
    }
