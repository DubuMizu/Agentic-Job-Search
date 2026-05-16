import type { Job } from "../types/job";

interface JobCardProps {
  job: Job;
}

export default function JobCard({ job }: JobCardProps) {
  return (
    <div className="job-card">
      <h3>
        {job.title} — {job.company}
      </h3>
      <p>
        <strong>Score:</strong> {job.score}% Match
      </p>
      <p>
        <strong>Why it fits:</strong> {job.why_match}
      </p>
      <p>
        <strong>Missing skills:</strong> {job.missing_skills}
      </p>
      <p>
        <strong>Growth:</strong> {job.growth}
      </p>
    </div>
  );
}
