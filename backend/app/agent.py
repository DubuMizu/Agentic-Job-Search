from langchain_openai import ChatOpenAI
from app.tools import search_jobs
from app.config import OPENAI_API_KEY
from app.scorer import calculate_score

import json


llm = ChatOpenAI(
    model="gpt-4.1-mini",
    api_key=OPENAI_API_KEY
)


def recommend_jobs(
    skills,
    interests,
    location="Singapore"
):

    #Generate search queries

    query_prompt = f"""
    You are a job search planner.

    Generate internship search queries
    based on the user's profile.

    USER SKILLS:
    {skills}

    USER INTERESTS:
    {interests}

    RULES:

    - Focus on internships only
    - Prioritize user's interests
    - Generate niche searches
    - Avoid overly generic roles
    - Include software engineering
    when relevant

    GOOD examples:

    AI:
    "machine learning intern"

    Fintech:
    "fintech software engineer intern"

    Gaming:
    "unity game developer intern"

    Backend:
    "backend engineer intern"

    Return ONLY JSON.

    Example:

    {{
        "queries": [
            "fintech software engineer intern",
            "backend engineer intern",
            "AI engineering intern",
            "unity game developer intern"
        ]
    }}
    """

    query_response = llm.invoke(
        query_prompt
    )

    try:
        queries_json = json.loads(
            query_response.content
        )

        queries = queries_json[
            "queries"
        ]

    except Exception as e:

        print(
            "Query generation failed:",
            e
        )

        queries = [
            "software engineer intern"
        ]

    print("Generated Queries:")
    print(queries)

    #Search jobs
    all_jobs = []

    for query in queries:

        try:

            jobs = search_jobs(
                role=query,
                location=location
            )

            for job in jobs:

                job["search_query"] = query

            all_jobs.extend(jobs)

        except Exception as e:

            print(
                f"Failed search: {query}"
            )

            print(e)

    print(
        f"Found {len(all_jobs)} jobs"
    )

    #Remove duplicates

    unique_jobs = {}

    for job in all_jobs:

        key = (
            f"{job.get('title', '')}"
            f"{job.get('company', '')}"
        ).lower()

        unique_jobs[key] = job

    jobs = list(
        unique_jobs.values()
    )

    print(
        f"{len(jobs)} unique jobs"
    )

    #Score jobs
    scored_jobs = []

    for job in jobs:

        try:

            score = calculate_score(
                skills,
                interests,
                job
            )

            job["score"] = score

            scored_jobs.append(job)

        except Exception as e:

            print(
                "Scoring failed"
            )

            print(e)

    scored_jobs.sort(
        key=lambda x: x["score"],
        reverse=True
    )

    top_jobs = scored_jobs[:10]

    #Reduce token usage
    simplified_jobs = []

    for job in top_jobs:

        simplified_jobs.append({
            "title":
                job.get("title"),

            "company":
                job.get("company"),

            "location":
                job.get("location"),

            "score":
                job.get("score"),

            "description":
                (
                    job.get(
                        "description", ""
                    )[:300]
                )
        })

    #Final recommendation

    recommendation_prompt = f"""
    You are an internship advisor.

    USER PROFILE

    Skills:
    {skills}

    Interests:
    {interests}

    TOP MATCHED JOBS:
    {simplified_jobs}

    TASK:

    Rank the BEST 5 jobs.

    For each provide:

    1. Fit score (/100)
    2. Company name
    3. Job title
    4. Why it matches
    5. Missing skills
    6. Growth opportunity

    Be concise and practical.
    """

    response = llm.invoke(
        recommendation_prompt
    )

    return response.content