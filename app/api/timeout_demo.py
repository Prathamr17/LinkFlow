
import asyncio

from fastapi import APIRouter

router = APIRouter(
    prefix="/api/v1/timeout-demo",
    tags=["Timeout Demo"]
)


@router.get("/slow")
async def slow_api():

    print("Processing slow request...")

    await asyncio.sleep(5)

    return {
        "message": "Slow API responded successfully",
        "delay_seconds": 5
    }
