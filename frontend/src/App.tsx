import { useState, useRef, useLayoutEffect } from "react";
import { isAxiosError } from "axios";
import { recommendJobs } from "./services/api";
import type { Job } from "./types/job";
import JobCard from "./components/JobCard";
import TagInput from "./components/TagInput";
import LoadingScreen from "./components/LoadingScreen";
import AuthModal from "./components/AuthModal";
import { useAuth } from "./context/AuthContext";

const CARDS_PER_ROW = 4;

type View = "home" | "results";

function App() {
  const [view, setView] = useState<View>("home");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [skills, setSkills] = useState<string[]>([]);
  const [interests, setInterests] = useState<string[]>([]);
  const [location, setLocation] = useState("Singapore");
  const [showAuthModal, setShowAuthModal] = useState(false);
  const { user, authLoading, logout } = useAuth();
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

  const handleSearch = async (forceRefresh = false) => {
    setLoading(true);
    setError("");
    setJobs([]);
    setExpandedIndex(null);

    try {
      const payload = { skills, interests, location };

      const result = await recommendJobs(payload, forceRefresh);
      setJobs([...result.jobs].sort((a, b) => b.score - a.score));
      setView("results");
    } catch (error) {
      console.error(error);
      if (isAxiosError(error) && error.response?.status === 429) {
        setError(error.response.data.detail);
      } else {
        setError("Something went wrong. Is the backend running?");
      }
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

  if (authLoading || loading) return <LoadingScreen />;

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
        <div style={{ position: "absolute", top: "1.5rem", right: "1.5rem", display: "flex", gap: "0.75rem", alignItems: "center" }}>
          {user ? (
            <>
              <span style={{ fontSize: "0.85rem", color: "#a0a0b0" }}>{user.email}</span>
              <button onClick={logout} style={{ padding: "0.4rem 1rem", fontSize: "0.85rem", cursor: "pointer" }}>
                Log Out
              </button>
            </>
          ) : (
            <>
              <button onClick={() => setShowAuthModal(true)} style={{ padding: "0.4rem 1rem", fontSize: "0.85rem", cursor: "pointer" }}>
                Log In
              </button>
              <button onClick={() => setShowAuthModal(true)} style={{ padding: "0.4rem 1rem", fontSize: "0.85rem", cursor: "pointer" }}>
                Sign Up
              </button>
            </>
          )}
        </div>

        <h1 style={{ fontSize: "2.5rem", margin: 0 }}>AI Internship Finder</h1>

        <TagInput
          label="Skills"
          tags={skills}
          onChange={setSkills}
          placeholder="e.g. Python, React..."
        />
        <TagInput
          label="Interests"
          tags={interests}
          onChange={setInterests}
          placeholder="e.g. AI, fintech..."
        />

        <div style={{ width: "100%", maxWidth: "420px" }}>
          <label style={{ display: "block", marginBottom: "0.4rem", fontSize: "0.85rem", color: "#a0a0b0" }}>
            Location
          </label>
          <input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Singapore"
            style={{
              width: "100%",
              padding: "0.5rem",
              borderRadius: "8px",
              border: "1px solid #444",
              backgroundColor: "#13131a",
              color: "inherit",
              fontSize: "0.9rem",
              boxSizing: "border-box",
            }}
          />
        </div>

        <button
          onClick={() => user ? handleSearch() : setShowAuthModal(true)}
          disabled={skills.length === 0 || interests.length === 0}
          style={{ padding: "0.75rem 2rem", fontSize: "1rem" }}
        >
          Find Jobs
        </button>
        {error && <p style={{ color: "red" }}>{error}</p>}

        {showAuthModal && <AuthModal onClose={() => setShowAuthModal(false)} />}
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

      <button
        onClick={() => handleSearch(true)}
        disabled={loading}
        style={{
          position: "fixed",
          top: "1.5rem",
          left: "8rem",
          padding: "0.5rem 1.25rem",
          fontSize: "0.9rem",
          cursor: "pointer",
        }}
      >
        {loading ? "Refreshing..." : "↺ Refresh"}
      </button>

      {error && <p style={{ color: "red" }}>{error}</p>}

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
