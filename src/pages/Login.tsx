import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "@/hooks/useAuth";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { KeyRound, Eye, EyeOff, Mail, Lock, Loader2, AlertCircle } from "lucide-react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import OtpVerification from "@/components/OtpVerification";

type Mode = "login" | "register";

export default function Login() {
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const isMobile = useMediaQuery("(max-width: 768px)");
  const [mode, setMode] = useState<Mode>("login");

  useEffect(() => {
    document.title = mode === "login" ? "Sign In - ShadowVault" : "Create Account - ShadowVault";
  }, [mode]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showOtp, setShowOtp] = useState(false);
  const [pendingUserId, setPendingUserId] = useState<string | null>(null);
  const [pendingEmail, setPendingEmail] = useState("");

  if (isAuthenticated && !showOtp) {
    navigate("/dashboard");
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!auth) {
      setError("Firebase is not configured. Check your .env file");
      return;
    }

    if (!email.trim() || !password.trim()) {
      setError("Email and password are required");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setSubmitting(true);
    try {
      if (mode === "login") {
        const cred = await signInWithEmailAndPassword(auth, email, password);
        setPendingUserId(cred.user.uid);
        setPendingEmail(email);
        setShowOtp(true);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
        navigate("/dashboard");
      }
    } catch (err: unknown) {
      const code =
        err && typeof err === "object" && "code" in err
          ? (err as { code: string }).code
          : "";
      switch (code) {
        case "auth/user-not-found":
        case "auth/invalid-credential":
          setError("Invalid email or password");
          break;
        case "auth/email-already-in-use":
          setError("An account with this email already exists");
          break;
        case "auth/weak-password":
          setError("Password is too weak. Use at least 6 characters");
          break;
        case "auth/invalid-email":
          setError("Invalid email address");
          break;
        case "auth/too-many-requests":
          setError("Too many attempts. Please try again later");
          break;
        default:
          setError(
            mode === "login"
              ? "Failed to sign in. Check your credentials"
              : "Failed to create account",
          );
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (showOtp && pendingUserId) {
    return (
      <OtpVerification
        userId={pendingUserId}
        email={pendingEmail}
        onVerified={() => navigate("/dashboard")}
        onCancel={() => {
          setShowOtp(false);
          setPendingUserId(null);
        }}
      />
    );
  }

  const inputStyle: React.CSSProperties = {
    width: "100%",
    height: "44px",
    background: "rgba(255, 255, 255, 0.03)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    color: "#FFFFFF",
    paddingLeft: "36px",
    paddingRight: "40px",
    fontFamily: "'GeistMono', monospace",
    fontSize: "13px",
    fontWeight: 300,
    outline: "none",
    transition: "border-color 0.3s ease",
    boxSizing: "border-box",
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0A0A0A",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Ambient glow */}
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: "600px",
          height: "600px",
          background:
            "radial-gradient(circle, rgba(212, 165, 116, 0.08) 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          background: "rgba(30, 30, 30, 0.9)",
          backdropFilter: "blur(16px)",
          border: "1px solid rgba(212, 165, 116, 0.15)",
          width: "100%",
          maxWidth: "400px",
          padding: isMobile ? "32px 24px" : "48px",
          position: "relative",
          zIndex: 10,
          margin: isMobile ? "16px" : "0",
        }}
      >
        {/* Icon */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            marginBottom: "24px",
          }}
        >
          <div
            style={{
              width: "56px",
              height: "56px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "rgba(212, 165, 116, 0.1)",
              border: "1px solid rgba(212, 165, 116, 0.2)",
            }}
          >
            <KeyRound
              style={{
                width: "28px",
                height: "28px",
                color: "#E8C496",
              }}
            />
          </div>
        </div>

        {/* Title */}
        <h1
          style={{
            fontFamily: "'EB Garamond', serif",
            fontWeight: 400,
            fontSize: "28px",
            color: "#FFFFFF",
            textAlign: "center",
            margin: "0 0 8px 0",
          }}
        >
          {mode === "login" ? "Enter the Vault" : "Create Your Vault"}
        </h1>
        <p
          style={{
            fontFamily: "'Inter', sans-serif",
            fontWeight: 200,
            fontSize: "14px",
            color: "rgba(255, 255, 255, 0.5)",
            textAlign: "center",
            margin: "0 0 32px 0",
          }}
        >
          {mode === "login"
            ? "Sign in to access your encrypted data"
            : "Set up your personal password manager"}
        </p>

        {/* Error */}
        {error && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              background: "rgba(196, 120, 120, 0.1)",
              border: "1px solid rgba(196, 120, 120, 0.3)",
              padding: "10px 14px",
              marginBottom: "16px",
              fontFamily: "'GeistMono', monospace",
              fontSize: "12px",
              color: "#C47878",
            }}
          >
            <AlertCircle style={{ width: "14px", height: "14px", flexShrink: 0 }} />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Email */}
          <div style={{ position: "relative", marginBottom: "14px" }}>
            <Mail
              style={{
                position: "absolute",
                left: "12px",
                top: "50%",
                transform: "translateY(-50%)",
                width: "16px",
                height: "16px",
                color: "rgba(255, 255, 255, 0.4)",
                pointerEvents: "none",
                zIndex: 1,
              }}
            />
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={inputStyle}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = "rgba(212, 165, 116, 0.4)";
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.08)";
              }}
              required
            />
          </div>

          {/* Password */}
          <div style={{ position: "relative", marginBottom: "24px" }}>
            <Lock
              style={{
                position: "absolute",
                left: "12px",
                top: "50%",
                transform: "translateY(-50%)",
                width: "16px",
                height: "16px",
                color: "rgba(255, 255, 255, 0.4)",
                pointerEvents: "none",
                zIndex: 1,
              }}
            />
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ ...inputStyle, paddingRight: "40px" }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = "rgba(212, 165, 116, 0.4)";
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.08)";
              }}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{
                position: "absolute",
                right: "8px",
                top: "50%",
                transform: "translateY(-50%)",
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: "4px",
                color: "rgba(255, 255, 255, 0.4)",
                zIndex: 1,
              }}
            >
              {showPassword ? (
                <EyeOff style={{ width: "16px", height: "16px" }} />
              ) : (
                <Eye style={{ width: "16px", height: "16px" }} />
              )}
            </button>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={submitting || isLoading}
            style={{
              width: "100%",
              height: "48px",
              background: submitting ? "#A08060" : "#D4A574",
              border: "none",
              color: "#0A0A0A",
              fontFamily: "'GeistMono', monospace",
              fontSize: "14px",
              fontWeight: 400,
              letterSpacing: "0.5px",
              cursor: submitting ? "wait" : "pointer",
              transition: "all 0.2s ease",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
            }}
            onMouseEnter={(e) => {
              if (!submitting) e.currentTarget.style.background = "#E8C496";
            }}
            onMouseLeave={(e) => {
              if (!submitting) e.currentTarget.style.background = "#D4A574";
            }}
          >
            {submitting ? (
              <>
                <Loader2
                  style={{
                    width: "16px",
                    height: "16px",
                    animation: "spin 1s linear infinite",
                  }}
                />
                {mode === "login" ? "Signing in..." : "Creating account..."}
              </>
            ) : mode === "login" ? (
              "Sign In"
            ) : (
              "Create Account"
            )}
          </button>
        </form>

        {/* Toggle mode */}
        <p
          style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: "13px",
            fontWeight: 200,
            color: "rgba(255, 255, 255, 0.4)",
            textAlign: "center",
            margin: "20px 0 0 0",
          }}
        >
          {mode === "login" ? (
            <>
              Don't have an account?{" "}
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setError("");
                }}
                style={{
                  background: "none",
                  border: "none",
                  color: "#E8C496",
                  fontFamily: "'GeistMono', monospace",
                  fontSize: "13px",
                  fontWeight: 300,
                  cursor: "pointer",
                  padding: 0,
                  textDecoration: "underline",
                }}
              >
                Create one
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError("");
                }}
                style={{
                  background: "none",
                  border: "none",
                  color: "#E8C496",
                  fontFamily: "'GeistMono', monospace",
                  fontSize: "13px",
                  fontWeight: 300,
                  cursor: "pointer",
                  padding: 0,
                  textDecoration: "underline",
                }}
              >
                Sign in
              </button>
            </>
          )}
        </p>

        {/* Back link */}
        <button
          onClick={() => navigate("/")}
          style={{
            display: "block",
            margin: "16px auto 0",
            background: "none",
            border: "none",
            fontFamily: "'GeistMono', monospace",
            fontSize: "12px",
            fontWeight: 300,
            color: "rgba(255, 255, 255, 0.4)",
            cursor: "pointer",
            transition: "color 0.2s ease",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = "#E8C496";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = "rgba(255, 255, 255, 0.4)";
          }}
        >
          Back to home
        </button>
      </div>
    </div>
  );
}
