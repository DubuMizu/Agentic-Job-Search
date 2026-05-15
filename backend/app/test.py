from app.tools import search_jobs

jobs = search_jobs()

print(f"Found {len(jobs)} jobs\n")

for job in jobs[:5]:
    print("=" * 50)
    print(job["title"])
    print(job["company"])
    print(job["location"])
    print(job["employment_type"])