import { Routes, Route } from "react-router-dom";
import { hasConfig } from "./lib/supabase";
import LandingPage from "./pages/LandingPage";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import NotFound from "./pages/NotFound";

function SupabaseSetupPage() {
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0A0A0A",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px",
      }}
    >
      <div
        style={{
          maxWidth: "560px",
          background: "rgba(30, 30, 30, 0.9)",
          backdropFilter: "blur(16px)",
          border: "1px solid rgba(212, 165, 116, 0.15)",
          padding: "48px",
        }}
      >
        <h1
          style={{
            fontFamily: "'EB Garamond', serif",
            fontWeight: 400,
            fontSize: "28px",
            color: "#FFFFFF",
            margin: "0 0 16px",
          }}
        >
          Supabase Not Configured
        </h1>
        <p
          style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: "14px",
            fontWeight: 200,
            color: "rgba(255, 255, 255, 0.7)",
            lineHeight: 1.7,
            margin: "0 0 24px",
          }}
        >
          To use this app, you need to set up a Supabase project and add your
          credentials to the <code style={{ color: "#E8C496" }}>.env</code>{" "}
          file in the project root.
        </p>

        <div
          style={{
            background: "rgba(212, 165, 116, 0.06)",
            border: "1px solid rgba(212, 165, 116, 0.15)",
            padding: "20px",
            marginBottom: "24px",
          }}
        >
          <p
            style={{
              fontFamily: "'GeistMono', monospace",
              fontSize: "12px",
              fontWeight: 300,
              color: "#E8C496",
              margin: "0 0 12px",
              textTransform: "uppercase",
              letterSpacing: "1px",
            }}
          >
            Setup Steps
          </p>
          <ol
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: "13px",
              fontWeight: 200,
              color: "rgba(255, 255, 255, 0.7)",
              lineHeight: 2,
              margin: 0,
              paddingLeft: "20px",
            }}
          >
            <li>
              Go to{" "}
              <a
                href="https://supabase.com/dashboard"
                target="_blank"
                rel="noopener"
                style={{ color: "#E8C496" }}
              >
                Supabase Dashboard
              </a>{" "}
              and create a project
            </li>
            <li>Enable Email/Password auth in Authentication → Providers</li>
            <li>Run the SQL migration (SQL Editor) to create the vault_items table</li>
            <li>
              Copy your Project URL and anon key from Settings → API
            </li>
            <li>
              Paste them into <code style={{ color: "#E8C496" }}>.env</code>
            </li>
          </ol>
        </div>

        <p
          style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: "13px",
            fontWeight: 200,
            color: "rgba(255, 255, 255, 0.5)",
            fontStyle: "italic",
          }}
        >
          After updating <code style={{ color: "#E8C496" }}>.env</code>,
          restart the dev server.
        </p>
      </div>
    </div>
  );
}

export default function App() {
  if (!hasConfig) {
    return <SupabaseSetupPage />;
  }

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
