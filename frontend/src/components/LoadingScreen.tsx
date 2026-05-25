export default function LoadingScreen() {
  return (
    <div style={{
      position: "fixed",
      inset: 0,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: "#0d0d14",
      zIndex: 999,
      gap: "1.5rem",
    }}>
      <div style={{
        width: "48px",
        height: "48px",
        border: "4px solid #2a2a3e",
        borderTop: "4px solid #7eb8f7",
        borderRadius: "50%",
        animation: "spin 0.8s linear infinite",
      }} />
      <p style={{ color: "#a0a0b0", fontSize: "1rem", margin: 0 }}>
        Finding jobs for you...
      </p>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
