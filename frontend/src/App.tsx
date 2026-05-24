import { useState, useRef, useLayoutEffect } from "react";
import { recommendJobs } from "./services/api";
import type { Job } from "./types/job";
import JobCard from "./components/JobCard";

const CARDS_PER_ROW = 4;

type View = "home" | "results";

function App() {
  const [view, setView] = useState<View>("home");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [lineCaps, setLineCaps] = useState<number[]>([]);
  const titleRefs = useRef<(HTMLHeadingElement | null)[]>([]);

  useLayoutEffect(() => {
    if (jobs.length === 0) return;

    const caps: number[] = new Array(jobs.length).fill(99);

    for (let row = 0; row * CARDS_PER_ROW < jobs.length; row++) {
      const start = row * CARDS_PER_ROW;
      const end = Math.min(start + CARDS_PER_ROW, jobs.length);

      let minHeight = Infinity;
      for (let i = start; i < end; i++) {
        const el = titleRefs.current[i];
        if (el) minHeight = Math.min(minHeight, el.scrollHeight);
      }

      const firstEl = titleRefs.current[start];
      if (firstEl && minHeight !== Infinity) {
        const lineHeight = parseFloat(getComputedStyle(firstEl).lineHeight);
        const lineCount = Math.max(1, Math.round(minHeight / lineHeight));
        for (let i = start; i < end; i++) caps[i] = lineCount;
      }
    }

    setLineCaps(caps);
  }, [jobs]);

  const handleSearch = async () => {
    setLoading(true);
    setError("");
    setJobs([]);
    setExpandedIndex(null);

    try {
      const payload = {
        skills: ["Python", "FastAPI", "React", "Unity"],
        interests: ["AI", "fintech", "gaming"],
        location: "Singapore",
      };

      const result = await recommendJobs(payload);
      setJobs([...result.jobs].sort((a, b) => b.score - a.score));
      setView("results");
    } catch (error) {
      console.error(error);
      setError("Something went wrong. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  const handleHome = () => {
    setView("home");
    setJobs([]);
    setExpandedIndex(null);
    setError("");
  };

  const handleCardClick = (index: number) => {
    setExpandedIndex(expandedIndex === index ? null : index);
  };

  if (view === "home") {
    return (
      <div style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        height: "100vh",
        gap: "1.5rem",
      }}>
        <h1 style={{ fontSize: "2.5rem", margin: 0 }}>AI Job Agent</h1>
        <button onClick={handleSearch} disabled={loading} style={{ padding: "0.75rem 2rem", fontSize: "1rem" }}>
          {loading ? "Searching..." : "Find Jobs"}
        </button>
        {error && <p style={{ color: "red" }}>{error}</p>}
      </div>
    );
  }

  return (
    <div style={{ padding: "2rem", paddingTop: "5rem" }}>
      <button
        onClick={handleHome}
        style={{
          position: "fixed",
          top: "1.5rem",
          left: "1.5rem",
          padding: "0.5rem 1.25rem",
          fontSize: "0.9rem",
          cursor: "pointer",
        }}
      >
        ← Home
      </button>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(4, 1fr)",
        gap: "1rem",
        alignItems: "start",
      }}>
        {jobs.map((job, i) => (
          <JobCard
            key={i}
            job={job}
            isExpanded={expandedIndex === i}
            onClick={() => handleCardClick(i)}
            lineClamp={lineCaps[i]}
            titleRef={(el) => { titleRefs.current[i] = el; }}
          />
        ))}
      </div>
    </div>
  );
}

export default App;
