import { useState } from "react";
import { useAuth } from "../context/AuthContext";

interface AuthModalProps {
  onClose: () => void;
}

export default function AuthModal({ onClose }: AuthModalProps) {
  const { signIn, signUp } = useAuth();
  const [tab, setTab] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      if (tab === "login") {
        await signIn(email, password);
      } else {
        await signUp(email, password);
      }
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(0,0,0,0.6)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: "#13131a",
          border: "1px solid #444",
          borderRadius: "12px",
          padding: "2rem",
          width: "100%",
          maxWidth: "380px",
          display: "flex",
          flexDirection: "column",
          gap: "1.25rem",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 style={{ margin: 0, fontSize: "1.25rem" }}>
            {tab === "login" ? "Log In" : "Sign Up"}
          </h2>
          <span
            onClick={onClose}
            style={{ cursor: "pointer", color: "#888", fontSize: "1.2rem" }}
          >
            ×
          </span>
        </div>

        <div style={{ display: "flex", gap: "0.5rem" }}>
          {(["login", "signup"] as const).map((t) => (
            <button
              key={t}
              onClick={() => { setTab(t); setError(""); }}
              style={{
                flex: 1,
                padding: "0.5rem",
                borderRadius: "6px",
                border: "1px solid #444",
                backgroundColor: tab === t ? "#2a2a3e" : "transparent",
                color: tab === t ? "#7eb8f7" : "#888",
                cursor: "pointer",
                fontSize: "0.9rem",
              }}
            >
              {t === "login" ? "Log In" : "Sign Up"}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{
              padding: "0.6rem",
              borderRadius: "8px",
              border: "1px solid #444",
              backgroundColor: "#0d0d14",
              color: "inherit",
              fontSize: "0.9rem",
            }}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{
              padding: "0.6rem",
              borderRadius: "8px",
              border: "1px solid #444",
              backgroundColor: "#0d0d14",
              color: "inherit",
              fontSize: "0.9rem",
            }}
          />

          {error && (
            <p style={{ margin: 0, color: "#f87171", fontSize: "0.8rem" }}>
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            style={{ padding: "0.65rem", borderRadius: "8px", fontSize: "0.95rem", cursor: "pointer" }}
          >
            {submitting ? "Please wait..." : tab === "login" ? "Log In" : "Sign Up"}
          </button>
        </form>
      </div>
    </div>
  );
}
