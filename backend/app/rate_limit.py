import os
import time
from threading import Lock

from fastapi import HTTPException, Request

HOUR = 3600
DAY = 86400

# Searches allowed per visitor per hour, and for everyone per day
PER_IP_HOURLY = int(os.getenv("RATE_LIMIT_PER_IP_HOURLY", "5"))
GLOBAL_DAILY = int(os.getenv("RATE_LIMIT_GLOBAL_DAILY", "30"))

# (timestamp, ip) for each search in the last 24 hours
_searches: list[tuple[float, str]] = []
_lock = Lock()


def client_ip(request: Request) -> str:
    # Behind Render's proxy, request.client is the proxy, not the visitor.
    # These headers can be faked, so the global limit is the real safeguard.
    forwarded = request.headers.get("x-forwarded-for", "")

    return (
        request.headers.get("cf-connecting-ip")
        or forwarded.split(",")[0].strip()
        or (request.client.host if request.client else "unknown")
    )


def _reject(message: str, retry_after: float) -> None:
    raise HTTPException(
        status_code=429,
        detail=message,
        headers={"Retry-After": str(int(retry_after) + 1)}
    )


def check_rate_limit(ip: str) -> None:
    now = time.time()

    with _lock:
        _searches[:] = [s for s in _searches if now - s[0] < DAY]

        if len(_searches) >= GLOBAL_DAILY:
            _reject(
                "The daily search limit has been reached. "
                "Please try again tomorrow.",
                DAY - (now - _searches[0][0]) if _searches else DAY
            )

        recent = [
            t for t, seen_ip in _searches
            if seen_ip == ip and now - t < HOUR
        ]

        if len(recent) >= PER_IP_HOURLY:
            _reject(
                "You've made too many searches. "
                "Please try again in an hour.",
                HOUR - (now - recent[0]) if recent else HOUR
            )

        _searches.append((now, ip))
