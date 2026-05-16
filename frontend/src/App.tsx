import { useState } from "react";
import { recommendJobs } from "./services/api";
import type { Job } from "./types/job";
import JobCard from "./components/JobCard";

function App() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  const handleSearch = async () => {
    setLoading(true);
    setError("");
    setJobs([]);

    try {
      const payload = {
        skills: ["Python", "FastAPI", "React", "Unity"],
        interests: ["AI", "fintech", "gaming"],
        location: "Singapore",
      };

      const result = await recommendJobs(payload);
      setJobs(
        [...result.jobs].sort((a, b) => b.score - a.score)
      );
      console.log(jobs);
    } catch (error) {
      console.error(error);
      setError("Something went wrong. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "2rem" }}>
      <h1>AI Job Agent</h1>
      <button onClick={handleSearch} disabled={loading}>
        {loading ? "Searching..." : "Find Jobs"}
      </button>

      {error && <p>{error}</p>}
      {jobs?.map((job, i) => (
        <JobCard key={i} job={job} />
      ))}
    </div>
  );
}

export default App;
