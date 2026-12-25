from fastapi import FastAPI, Header, Request
from fastapi.middleware.cors import CORSMiddleware

from app.models import JobRequest
from app.agent import recommend_jobs
from app.idempotency import get_cached, set_cached
from app.rate_limit import check_rate_limit, client_ip

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message":
        "AI Internship Finder Running"
    }


@app.post("/recommend")
def recommend(
    request: JobRequest,
    http_request: Request,
    x_idempotency_key: str | None = Header(default=None)
):

    if x_idempotency_key:
        cached = get_cached(x_idempotency_key)
        if cached is not None:
            print(f"Cache hit: {x_idempotency_key}")
            return cached

    # Cache hits are free, so only new searches count
    check_rate_limit(client_ip(http_request))

    result = recommend_jobs(
        skills=request.skills,
        interests=request.interests,
        location=request.location
    )

    if x_idempotency_key:
        set_cached(x_idempotency_key, result)

    return result