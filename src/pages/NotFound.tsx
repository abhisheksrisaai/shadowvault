import { useEffect } from "react";
import { useNavigate } from "react-router";

export default function NotFound() {
  const navigate = useNavigate();

  useEffect(() => {
    document.title = "404 - ShadowVault";
  }, []);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0A0A0A",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        gap: "24px",
      }}
    >
      <h1
        style={{
          fontFamily: "'EB Garamond', serif",
          fontWeight: 400,
          fontSize: "72px",
          color: "#E8C496",
          margin: 0,
          letterSpacing: "-0.02em",
        }}
      >
        404
      </h1>
      <p
        style={{
          fontFamily: "'Inter', sans-serif",
          fontSize: "16px",
          fontWeight: 200,
          color: "rgba(255, 255, 255, 0.6)",
          margin: 0,
        }}
      >
        Page not found
      </p>
      <button
        onClick={() => navigate("/")}
        style={{
          padding: "10px 24px",
          background: "rgba(212, 165, 116, 0.15)",
          border: "1px solid rgba(212, 165, 116, 0.3)",
          color: "#E8C496",
          fontFamily: "'GeistMono', monospace",
          fontSize: "13px",
          fontWeight: 300,
          cursor: "pointer",
          transition: "all 0.2s ease",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = "rgba(212, 165, 116, 0.25)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = "rgba(212, 165, 116, 0.15)";
        }}
      >
        Back to Home
      </button>
    </div>
  );
}
