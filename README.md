# AI Internship Finder

A web app that finds internships matching a student's skills and interests, ranks them, and explains why each one fits and which skills are missing.

**[Live demo](https://dubumizu.github.io/Agentic-Job-Search/)**: sign up with an email and password to search. The first search can take a couple of minutes, because the free backend sleeps when idle.

![Ten ranked internships, each with a match percentage](docs/results.png)

Clicking a job shows why it fits, the missing skills and a link to the listing:

![An expanded job card with the explanation](docs/job-details.png)

## Features

- **Targeted searches:** an LLM turns your profile into specific job queries, such as "fintech software engineer intern".
- **Two-stage ranking:** a rule-based scorer shortlists the listings, then an LLM re-ranks the top 10.
- **Explained results:** each job comes with a score, why it matches, missing skills, growth potential and a link to apply.
- **Caching:** repeating a search within 24 hours returns the saved result without calling OpenAI or the job search API again.
- **Rate limiting:** per-visitor and overall limits keep API costs under control.

## How it works

```mermaid
flowchart TD
    A[Skills, interests, location] --> B{Saved in Firebase?}
    B -- Yes --> H[Show ranked jobs]
    B -- No --> C{Saved in backend memory?}
    C -- Yes --> H
    C -- No --> R[Rate limit check]
    R --> D[LLM writes up to 10 job queries]
    D --> E[JSearch API finds listings]
    E --> F[Remove duplicates and score by rules]
    F --> G[LLM re-ranks and explains the top 10]
    G --> H
```

The steps run in a fixed order. The LLM writes the queries and judges the results, but it doesn't choose which steps to run.

## Tech stack

| Part | Tools |
|---|---|
| Frontend | React 19, TypeScript, Vite, Axios |
| Backend | Python, FastAPI, LangChain, OpenAI GPT-4.1-mini |
| Job listings | JSearch API (RapidAPI) |
| Login and per-user cache | Firebase Authentication, Realtime Database |
| Hosting | GitHub Pages (frontend), Render (backend) |

## Performance

| | New search | Repeated search (backend cache) |
|---|---|---|
| Time | about 40 s | under 100 ms |
| OpenAI calls | 2 | 0 |
| JSearch calls | about 9 | 0 |

The new-search figures are the average of 3 local runs. The repeated-search time is from a single request to the live backend. New searches on the free hosting tier can be slower: one took 109 s.

## Run it locally

You need Python 3.13, Node.js 22, an [OpenAI API key](https://platform.openai.com/api-keys), a [RapidAPI](https://rapidapi.com) key subscribed to JSearch, and a Firebase project with email/password login and Realtime Database turned on.

### Backend

Create `backend/.env`:

```
OPENAI_API_KEY=your-key
RAPIDAPI_KEY=your-key
```

Then run:

```bash
cd backend
python -m venv venv
venv\Scripts\activate        # macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

The API runs at `http://127.0.0.1:8000`, with interactive docs at `/docs`.

### Frontend

Create `frontend/.env` using the values from your Firebase project settings:

```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_FIREBASE_DATABASE_URL=
```

Then run:

```bash
cd frontend
npm install
npm run dev
```

### Firebase database rules

These let each user read and write only their own saved searches:

```json
{
  "rules": {
    "cache": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid"
      }
    }
  }
}
```

### Optional settings

| Variable | Where | Default | Purpose |
|---|---|---|---|
| `RATE_LIMIT_PER_IP_HOURLY` | Backend | `5` | New searches per visitor per hour |
| `RATE_LIMIT_GLOBAL_DAILY` | Backend | `30` | New searches for everyone per 24 hours |
| `VITE_API_URL` | Frontend | `http://127.0.0.1:8000` | Backend address |

## API

`POST /recommend`

```json
{
  "skills": ["Python", "React"],
  "interests": ["AI", "Fintech"],
  "location": "Singapore"
}
```

Send an optional `X-Idempotency-Key` header to reuse a saved result. A response looks like this:

```json
{
  "jobs": [
    {
      "company": "Example Co",
      "title": "Software Engineer Intern",
      "score": 85,
      "why_match": "...",
      "missing_skills": "...",
      "growth": "...",
      "apply_link": "https://..."
    }
  ]
}
```

The API returns `429` when a rate limit is reached.

## Project structure

```
backend/app/
  main.py           API routes
  agent.py          Search and ranking pipeline
  tools.py          JSearch client
  scorer.py         Rule-based scoring
  idempotency.py    In-memory cache
  rate_limit.py     Rate limits
frontend/src/
  App.tsx           Main pages
  components/       Job cards, tag inputs, login box
  context/          Login state
  services/         API client and Firebase cache
.github/workflows/  GitHub Pages deployment
```

## Deployment

- **Frontend:** pushing frontend changes to `main` runs a GitHub Actions workflow that publishes to GitHub Pages. The `VITE_*` values are stored as repository secrets.
- **Backend:** runs on Render from the `backend` folder with `uvicorn app.main:app --host 0.0.0.0 --port $PORT`.

## Known limitations

- Job searches run one after another, which makes new searches slow.
- The backend cache and rate limit counts are kept in memory, so they reset when the server restarts.
- Login is only enforced in the frontend. The backend doesn't verify users yet.
- Skill matching compares plain text, so "java" also matches "javascript".
