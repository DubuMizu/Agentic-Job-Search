from typing import Annotated

from pydantic import BaseModel, Field

Tag = Annotated[str, Field(max_length=50)]


class JobRequest(BaseModel):
    skills: list[Tag] = Field(max_length=30)
    interests: list[Tag] = Field(max_length=30)
    location: str = Field(default="Singapore", max_length=100)
