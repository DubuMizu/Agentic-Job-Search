from pydantic import BaseModel


class JobRequest(BaseModel):
    skills: list[str]
    interests: list[str]
    location: str = "Singapore"