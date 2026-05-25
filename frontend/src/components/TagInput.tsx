import { useState, type KeyboardEvent } from "react";

interface TagInputProps {
  label: string;
  tags: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
}

export default function TagInput({ label, tags, onChange, placeholder }: TagInputProps) {
  const [input, setInput] = useState("");

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      const value = input.trim().replace(/,$/, "");
      if (value && !tags.includes(value)) {
        onChange([...tags, value]);
      }
      setInput("");
    } else if (e.key === "Backspace" && input === "") {
      onChange(tags.slice(0, -1));
    }
  }

  function removeTag(index: number) {
    onChange(tags.filter((_, i) => i !== index));
  }

  return (
    <div style={{ width: "100%", maxWidth: "420px" }}>
      <label style={{ display: "block", marginBottom: "0.4rem", fontSize: "0.85rem", color: "#a0a0b0" }}>
        {label}
      </label>
      <div style={{
        display: "flex",
        flexWrap: "wrap",
        gap: "0.4rem",
        padding: "0.5rem",
        border: "1px solid #444",
        borderRadius: "8px",
        backgroundColor: "#13131a",
        minHeight: "44px",
        cursor: "text",
      }}
        onClick={() => document.getElementById(`tag-input-${label}`)?.focus()}
      >
        {tags.map((tag, i) => (
          <span
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.3rem",
              padding: "0.2rem 0.6rem",
              backgroundColor: "#2a2a3e",
              border: "1px solid #555",
              borderRadius: "999px",
              fontSize: "0.8rem",
              color: "#7eb8f7",
            }}
          >
            {tag}
            <span
              onClick={() => removeTag(i)}
              style={{ cursor: "pointer", color: "#888", fontWeight: "bold" }}
            >
              ×
            </span>
          </span>
        ))}
        <input
          id={`tag-input-${label}`}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={tags.length === 0 ? placeholder : ""}
          style={{
            border: "none",
            outline: "none",
            background: "transparent",
            fontSize: "0.9rem",
            color: "inherit",
            minWidth: "120px",
            flex: 1,
          }}
        />
      </div>
      <p style={{ margin: "0.3rem 0 0 0", fontSize: "0.75rem", color: "#666" }}>
        Press Enter or comma to add
      </p>
    </div>
  );
}
