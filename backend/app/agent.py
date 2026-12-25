from langchain_openai import ChatOpenAI
from app.tools import search_jobs
from app.config import OPENAI_API_KEY
from app.scorer import calculate_score

import json
import re


def _strip_fences(text: str) -> str:
    text = text.strip()
    if text.startswith("```"):
        text = text.split("\n", 1)[1]
        text = text.rsplit("```", 1)[0]
    return text.strip()


COMPANY_SUFFIXES = {
    "corp", "corporation", "inc", "ltd", "limited",
    "llc", "pte", "pvt", "co", "company"
}


def _job_key(job: dict, location: str) -> tuple[str, str]:
    """Match the same job listed as "Acme Corp." and "Acme Corp. Singapore"."""
    title = re.findall(r"\w+", (job.get("title") or "").lower())
    company = re.findall(r"\w+", (job.get("company") or "").lower())

    ignored = COMPANY_SUFFIXES | set(
        re.findall(r"\w+", location.lower())
    )

    while len(company) > 1 and company[-1] in ignored:
        company.pop()

    return " ".join(title), " ".join(company)


llm = ChatOpenAI(
    model="gpt-4.1-mini",
    api_key=OPENAI_API_KEY,
    max_tokens=2000
)

# Each query costs one JSearch call
MAX_QUERIES = 10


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
            _strip_fences(query_response.content)
        )

        queries = queries_json[
            "queries"
        ][:MAX_QUERIES]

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

        unique_jobs[_job_key(job, location)] = job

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

            "apply_link":
                job.get("apply_link"),

            "description":
                (
                    job.get(
                        "description", ""
                    )[:300]
                )
        })

    #Final recommendation

    recommendation_prompt = f"""
    You are a generous internship advisor
    evaluating jobs for a student.

    SCORING RULES:
    - Start from the pre-computed score
      in each job's "score" field
    - Add 10-20 points if the role is
      an internship or junior position
    - Partial skill matches still count —
      do not penalise for missing niche tools
    - Interest alignment should push the
      score up, not down
    - Scores should reflect opportunity,
      not perfection — range 40-95

    Return ONLY valid JSON.

    Format:

    {{
    "jobs": [
        {{
        "company": "...",
        "title": "...",
        "score": 85,
        "why_match": "...",
        "missing_skills": "...",
        "growth": "..."
        }}
    ]
    }}

    User:
    Skills: {skills}
    Interests: {interests}

    Jobs:
    {simplified_jobs}
    """

    response = llm.invoke(
    recommendation_prompt
    )

    try:
        result = json.loads(
            _strip_fences(response.content)
        )
    except Exception as e:
        print("Final parse failed:", e)
        print("Raw response:", response.content)
        return {"jobs": []}

    link_map = {
        (job.get("title"), job.get("company")): job.get("apply_link")
        for job in simplified_jobs
    }

    for job in result.get("jobs", []):
        key = (job.get("title"), job.get("company"))
        job["apply_link"] = link_map.get(key)

    return result