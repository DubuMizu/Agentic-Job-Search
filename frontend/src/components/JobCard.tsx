import type { Job } from "../types/job";

interface JobCardProps {
  job: Job;
  isExpanded: boolean;
  onClick: () => void;
  lineClamp?: number;
  titleRef?: (el: HTMLHeadingElement | null) => void;
}

export default function JobCard({ job, isExpanded, onClick, lineClamp, titleRef }: JobCardProps) {
  return (
    <div
      onClick={onClick}
      style={{
        border: "1px solid #444",
        borderRadius: "8px",
        padding: "1rem",
        cursor: "pointer",
        backgroundColor: isExpanded ? "#1e1e2e" : "#13131a",
        boxShadow: isExpanded ? "0 0 12px rgba(126,184,247,0.2)" : "none",
        transition: "background-color 0.2s ease, box-shadow 0.2s ease",
        display: "flex",
        flexDirection: "column",
        minHeight: "140px",
        width: "100%",
        boxSizing: "border-box",
      }}
    >
      <h3
        ref={titleRef}
        title={job.title}
        style={{
          margin: "0",
          fontSize: "0.95rem",
          flex: 1,
          ...(!isExpanded && lineClamp != null && lineClamp < 99 && {
            display: "-webkit-box",
            WebkitLineClamp: lineClamp,
            WebkitBoxOrient: "vertical" as const,
            overflow: "hidden",
          }),
        }}
      >
        {job.title}
      </h3>
      <div style={{ marginTop: "0.75rem" }}>
        <p style={{
          margin: "0 0 0.25rem 0",
          color: "#a0a0b0",
          fontSize: "0.85rem",
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}>
          {job.company}
        </p>
        <p style={{ margin: 0, fontWeight: "bold", color: "#7eb8f7" }}>
          {job.score}% Match
        </p>
      </div>

      <div style={{
        maxHeight: isExpanded ? "1000px" : "0",
        overflow: "hidden",
        transition: "max-height 0.35s ease",
      }}>
        <div style={{ marginTop: "1rem", borderTop: "1px solid #444", paddingTop: "1rem" }}>
          <p style={{ margin: "0 0 0.5rem 0" }}><strong>Why it fits:</strong> {job.why_match}</p>
          <p style={{ margin: "0 0 0.5rem 0" }}><strong>Missing skills:</strong> {job.missing_skills}</p>
          <p style={{ margin: 0 }}><strong>Growth:</strong> {job.growth}</p>
          {job.apply_link && (
            <a
              href={job.apply_link}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              style={{
                display: "inline-block",
                marginTop: "1rem",
                color: "#7eb8f7",
                fontSize: "0.85rem",
                textDecoration: "underline",
              }}
            >
              View Job Listing →
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
