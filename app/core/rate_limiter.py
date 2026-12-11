
import secrets

from fastapi import Depends, HTTPException, status

from app.core.config import settings
from app.core.redis import redis_client
from app.api.deps import get_current_user
from app.models.user import User


SLIDING_WINDOW_SCRIPT = """
local key = KEYS[1]
local window_ms = tonumber(ARGV[1])
local max_requests = tonumber(ARGV[2])
local request_id = ARGV[3]

local current_time = redis.call("TIME")
local now = (tonumber(current_time[1]) * 1000)
            + math.floor(tonumber(current_time[2]) / 1000)

local window_start = now - window_ms

redis.call("ZREMRANGEBYSCORE", key, "-inf", window_start)

local request_count = redis.call("ZCARD", key)

if request_count >= max_requests then
    local oldest = redis.call(
        "ZRANGE", key, 0, 0, "WITHSCORES"
    )

    local retry_after = 0

    if oldest[2] then
        retry_after = tonumber(oldest[2]) + window_ms - now
    end

    return {0, retry_after, request_count}
end

redis.call("ZADD", key, now, request_id)
redis.call("PEXPIRE", key, window_ms)

return {1, 0, request_count + 1}
"""


def check_rate_limit(user_id: int):
    key = f"rate_limit:create_url:user:{user_id}"

    window_ms = settings.RATE_LIMIT_WINDOW_SECONDS * 1000
    max_requests = settings.RATE_LIMIT_REQUESTS

    request_id = secrets.token_urlsafe(16)

    result = redis_client.eval(
        SLIDING_WINDOW_SCRIPT,
        1,
        key,
        window_ms,
        max_requests,
        request_id,
    )

    allowed = int(result[0])
    retry_after_ms = int(result[1])

    if not allowed:
        retry_after_seconds = max(
            1,
            (retry_after_ms + 999) // 1000
        )

        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Rate limit exceeded. Please try again later.",
            headers={
                "Retry-After": str(retry_after_seconds)
            },
        )


def rate_limit_url_creation(
    current_user: User = Depends(get_current_user),
):
    check_rate_limit(current_user.id)
