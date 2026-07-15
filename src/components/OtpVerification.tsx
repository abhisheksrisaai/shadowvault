import { useState, useEffect, useRef } from "react";
import { OTPInput, REGEXP_ONLY_DIGITS } from "input-otp";
import { Smartphone, Loader2, AlertCircle, RefreshCw } from "lucide-react";
import { createOtp, verifyOtp, cleanupOtp } from "@/lib/otp-service";

interface OtpVerificationProps {
  userId: string;
  email: string;
  onVerified: () => void;
  onCancel: () => void;
}

export default function OtpVerification({
  userId,
  email,
  onVerified,
  onCancel,
}: OtpVerificationProps) {
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [otpDisplay, setOtpDisplay] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  const sendOtp = async () => {
    setError("");
    try {
      const code = await createOtp(userId);
      setOtpDisplay(code);
      setCooldown(30);
    } catch {
      setError("Failed to send OTP. Please try again.");
    }
  };

  useEffect(() => {
    sendOtp();
  }, [userId]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleResend = async () => {
    if (cooldown > 0) return;
    setResending(true);
    await sendOtp();
    setResending(false);
    setOtp("");
  };

  const handleVerify = async () => {
    if (otp.length !== 6) {
      setError("Please enter the complete 6-digit code");
      return;
    }
    setVerifying(true);
    setError("");
    try {
      const valid = await verifyOtp(userId, otp);
      if (valid) {
        await cleanupOtp(userId);
        onVerified();
      } else {
        setError("Invalid or expired code. Please try again.");
      }
    } catch {
      setError("Verification failed. Please try again.");
    } finally {
      setVerifying(false);
    }
  };

  const maskedEmail =
    email.length > 3
      ? `${email.slice(0, 3)}***${email.slice(email.indexOf("@"))}`
      : email;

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
          maxWidth: "420px",
          padding: "48px",
          position: "relative",
          zIndex: 10,
          margin: "16px",
        }}
      >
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
            <Smartphone
              style={{ width: "28px", height: "28px", color: "#E8C496" }}
            />
          </div>
        </div>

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
          Verify Your Login
        </h1>
        <p
          style={{
            fontFamily: "'Inter', sans-serif",
            fontWeight: 200,
            fontSize: "14px",
            color: "rgba(255, 255, 255, 0.5)",
            textAlign: "center",
            margin: "0 0 32px 0",
            lineHeight: 1.6,
          }}
        >
          Enter the 6-digit code sent to{" "}
          <span style={{ color: "#E8C496" }}>{maskedEmail}</span>
        </p>

        <div style={{ marginBottom: "24px" }}>
          <OTPInput
            value={otp}
            onChange={setOtp}
            maxLength={6}
            pattern={REGEXP_ONLY_DIGITS}
            onComplete={handleVerify}
            render={({ slots }) => (
              <div
                style={{
                  display: "flex",
                  gap: "10px",
                  justifyContent: "center",
                }}
              >
                {slots.map((slot, idx) => (
                  <div
                    key={idx}
                    style={{
                      width: "48px",
                      height: "56px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontFamily: "'GeistMono', monospace",
                      fontSize: "22px",
                      fontWeight: 300,
                      color: "#FFFFFF",
                      background: "rgba(255, 255, 255, 0.03)",
                      border: `1px solid ${
                        slot.isActive
                          ? "rgba(212, 165, 116, 0.5)"
                          : "rgba(255, 255, 255, 0.08)"
                      }`,
                      transition: "border-color 0.2s ease",
                    }}
                  >
                    {slot.char !== null ? (
                      <span>{slot.char}</span>
                    ) : (
                      <span style={{ color: "rgba(255,255,255,0.15)" }}>
                        {slot.placeholderChar || "0"}
                      </span>
                    )}
                    {slot.hasFakeCaret && (
                      <span
                        style={{
                          width: "1px",
                          height: "24px",
                          background: "#E8C496",
                          animation: "blink 1s step-end infinite",
                        }}
                      />
                    )}
                  </div>
                ))}
              </div>
            )}
          />
        </div>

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

        {otpDisplay && (
          <div
            style={{
              background: "rgba(212, 165, 116, 0.06)",
              border: "1px solid rgba(212, 165, 116, 0.15)",
              padding: "12px 16px",
              marginBottom: "20px",
              textAlign: "center",
            }}
          >
            <p
              style={{
                fontFamily: "'GeistMono', monospace",
                fontSize: "11px",
                color: "rgba(255, 255, 255, 0.4)",
                letterSpacing: "0.5px",
                marginBottom: "4px",
              }}
            >
              VERIFICATION CODE (dev only)
            </p>
            <p
              style={{
                fontFamily: "'GeistMono', monospace",
                fontSize: "28px",
                fontWeight: 300,
                color: "#E8C496",
                letterSpacing: "8px",
                margin: 0,
              }}
            >
              {otpDisplay}
            </p>
          </div>
        )}

        <button
          onClick={handleVerify}
          disabled={verifying || otp.length !== 6}
          style={{
            width: "100%",
            height: "48px",
            background: verifying || otp.length !== 6 ? "#A08060" : "#D4A574",
            border: "none",
            color: "#0A0A0A",
            fontFamily: "'GeistMono', monospace",
            fontSize: "14px",
            fontWeight: 400,
            letterSpacing: "0.5px",
            cursor: verifying ? "wait" : otp.length !== 6 ? "not-allowed" : "pointer",
            transition: "all 0.2s ease",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
            marginBottom: "12px",
          }}
          onMouseEnter={(e) => {
            if (!verifying && otp.length === 6)
              e.currentTarget.style.background = "#E8C496";
          }}
          onMouseLeave={(e) => {
            if (!verifying)
              e.currentTarget.style.background = "#D4A574";
          }}
        >
          {verifying ? (
            <>
              <Loader2
                style={{
                  width: "16px",
                  height: "16px",
                  animation: "spin 1s linear infinite",
                }}
              />
              Verifying...
            </>
          ) : (
            "Verify & Continue"
          )}
        </button>

        <div style={{ textAlign: "center" }}>
          <button
            onClick={handleResend}
            disabled={cooldown > 0 || resending}
            style={{
              background: "none",
              border: "none",
              fontFamily: "'Inter', sans-serif",
              fontSize: "13px",
              fontWeight: 200,
              color: cooldown > 0 ? "rgba(255,255,255,0.3)" : "#E8C496",
              cursor: cooldown > 0 ? "not-allowed" : "pointer",
              padding: 0,
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            <RefreshCw
              style={{
                width: "12px",
                height: "12px",
                ...(resending ? { animation: "spin 1s linear infinite" } : {}),
              }}
            />
            {cooldown > 0
              ? `Resend in ${cooldown}s`
              : resending
                ? "Sending..."
                : "Resend code"}
          </button>
        </div>

        <button
          onClick={onCancel}
          style={{
            display: "block",
            margin: "20px auto 0",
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
          Back to sign in
        </button>
      </div>
    </div>
  );
}
