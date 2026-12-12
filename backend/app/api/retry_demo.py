
from fastapi import APIRouter
from fastapi.responses import JSONResponse

router = APIRouter(
    prefix="/api/v1/retry-demo",
    tags=["Retry Demo"]
)

request_count = 0


@router.get("/flaky")
async def flaky_api():

    global request_count
    request_count += 1

    print(f"API attempt: {request_count}")

    if request_count <= 2:
        return JSONResponse(
            status_code=503,
            content={"message": "Temporary server error"}
        )

    return {
        "message": "API request successful",
        "attempt": request_count
    }
