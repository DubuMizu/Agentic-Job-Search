import requests
from app.config import RAPIDAPI_KEY


def search_jobs(
    role="software engineer intern",
    location="Singapore",
    pages=1
):

    url = "https://jsearch.p.rapidapi.com/search"

    querystring = {
        "query": f"{role} in {location}",
        "page": "1",
        "num_pages": str(pages)
    }

    headers = {
        "X-RapidAPI-Key": RAPIDAPI_KEY,
        "X-RapidAPI-Host":
        "jsearch.p.rapidapi.com"
    }

    response = requests.get(
        url,
        headers=headers,
        params=querystring
    )

    if response.status_code != 200:
        print(response.text)
        return []

    data = response.json()

    jobs = []

    for job in data.get("data", []):

        jobs.append({
            "title":
                job.get("job_title"),

            "company":
                job.get("employer_name"),

            "location":
                job.get("job_city"),

            "employment_type":
                job.get(
                    "job_employment_type"
                ),

            "description":
                job.get(
                    "job_description", ""
                )[:1000],

            "apply_link":
                job.get(
                    "job_apply_link"
                )
        })

    return jobs