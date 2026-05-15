from langchain_openai import ChatOpenAI
from app.tools import search_jobs
from app.config import OPENAI_API_KEY


llm = ChatOpenAI(
    model="gpt-4.1-mini",
    api_key=OPENAI_API_KEY
)


def recommend_jobs(
    skills,
    interests,
    location="Singapore"
):

    # Step 1: Generate search queries
    query_prompt = f"""
    Based on the user's skills and
    interests, generate 3 internship
    search queries.

    Skills:
    {skills}

    Interests:
    {interests}

    Return ONLY a Python list.

    Example:
    [
        "AI engineering intern",
        "software engineer intern",
        "fintech internship"
    ]
    """

    query_response = llm.invoke(
        query_prompt
    )

    queries = eval(
        query_response.content
    )

    # Step 2: Search jobs
    all_jobs = []

    for query in queries:

        jobs = search_jobs(
            role=query,
            location=location
        )

        all_jobs.extend(jobs)

    # Remove duplicates
    unique_jobs = {}

    for job in all_jobs:

        key = (
            f"{job['title']}"
            f"{job['company']}"
        )

        unique_jobs[key] = job

    jobs = list(
        unique_jobs.values()
    )[:15]

    # Step 3: Recommendation
    recommendation_prompt = f"""
    You are an internship advisor.

    USER PROFILE

    Skills:
    {skills}

    Interests:
    {interests}

    AVAILABLE JOBS:
    {jobs}

    Rank the BEST 5 jobs.

    For each:
    - fit score /100
    - why it fits
    - missing skills
    - growth potential

    Be specific.
    """

    response = llm.invoke(
        recommendation_prompt
    )

    return response.content