import time
from typing import Any

# key -> { "response": Any, "timestamp": float }
_cache: dict[str, dict] = {}

TTL = 86400  # 24 hours


def get_cached(key: str) -> Any | None:
    entry = _cache.get(key)

    if not entry:
        return None

    if time.time() - entry["timestamp"] > TTL:
        del _cache[key]
        return None

    return entry["response"]


def set_cached(key: str, response: Any) -> None:
    _cache[key] = {
        "response": response,
        "timestamp": time.time()
    }
