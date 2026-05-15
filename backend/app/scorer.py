def calculate_score(
    user_skills,
    interests,
    job
):

    score = 0

    title = (
        job.get("title", "")
        .lower()
    )

    description = (
        job.get(
            "description", ""
        )
        .lower()
    )

    #Skill match (50)
    matched_skills = []

    for skill in user_skills:

        if skill.lower() in description:

            matched_skills.append(
                skill
            )

    skill_score = (
        len(matched_skills)
        / max(
            len(user_skills),
            1
        )
    ) * 50

    score += skill_score

    #Interest match (20)
    interest_keywords = {
        "ai": [
            "machine learning",
            "artificial intelligence",
            "llm",
            "deep learning",
            "computer vision",
            "nlp",
            "data science"
        ],

        "fintech": [
            "finance",
            "payment",
            "banking",
            "trading",
            "fintech",
            "crypto",
            "transaction"
        ],

        "gaming": [
            "unity",
            "game",
            "gaming",
            "3d",
            "simulation"
        ],

        "software engineering": [
            "backend",
            "api",
            "software engineer",
            "full stack",
            "web development"
        ]
    }

    for interest in interests:

        keywords = (
            interest_keywords.get(
                interest.lower(),
                []
            )
        )

        for keyword in keywords:

            if (
                keyword in description
                or keyword in title
            ):
                score += 5

    #Query alignment boost
    query = (
        job.get(
            "search_query", ""
        ).lower()
    )

    for interest in interests:

        if interest.lower() in query:
            score += 10

    #Internship boost (15)
    if "intern" in title:
        score += 15

    if "junior" in title:
        score += 8

    #Penalize mismatch
    bad_keywords = [
        "senior",
        "manager",
        "director",
        "principal",
        "staff engineer",
        "5+ years",
        "7+ years"
    ]

    for keyword in bad_keywords:

        if (
            keyword in title
            or keyword
            in description
        ):
            score -= 20

    return max(
        min(round(score), 100),
        0
    )