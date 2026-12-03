from __future__ import annotations

import time
from collections import defaultdict, deque

from fastapi import HTTPException


class RateLimiter:
    """Small in-memory sliding-window limiter (per worker process)."""

    def __init__(self, limit: int, window_seconds: int):
        self.limit = limit
        self.window = window_seconds
        self._hits: dict[str, deque[float]] = defaultdict(deque)

    def check(self, key: str) -> None:
        now = time.monotonic()
        hits = self._hits[key]
        while hits and now - hits[0] > self.window:
            hits.popleft()
        if len(hits) >= self.limit:
            raise HTTPException(status_code=429, detail="You’re sending requests too quickly. Please wait a moment and try again.")
        hits.append(now)


chat_limiter = RateLimiter(limit=30, window_seconds=60)
voice_limiter = RateLimiter(limit=10, window_seconds=60)
