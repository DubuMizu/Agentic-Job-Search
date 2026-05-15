from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.models import JobRequest
from app.agent import recommend_jobs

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
        "AI Job Agent Running"
    }


@app.post("/recommend")
def recommend(
    request: JobRequest
):

    result = recommend_jobs(
        skills=request.skills,
        interests=request.interests,
        location=request.location
    )

    return {
        "recommendation": result
    }