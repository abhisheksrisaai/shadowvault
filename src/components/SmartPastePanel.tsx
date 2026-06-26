import { useState, useEffect } from "react";
import { parseCredential, type ParsedCredential } from "@/lib/credential-parser";
import { classifyWithAI, loadAIClassifier } from "@/lib/ai-classifier";
import { Wand2, ChevronDown, ChevronUp, Sparkles, Cpu, Loader2 } from "lucide-react";

interface SmartPastePanelProps {
  onDetect: (result: ParsedCredential) => void;
}

const typeLabels: Record<string, string> = {
  password: "Password",
  apikey: "API Key",
  creditcard: "Credit Card",
  note: "Secure Note",
  personal: "Personal Info",
};

function isConfident(result: ParsedCredential): boolean {
  const fieldCount = Object.values(result.fields).filter(Boolean).length;
  if (result.type === "apikey" && result.fields.key) return true;
  if (result.type === "creditcard" && result.fields.number) return true;
  if (fieldCount >= 2) return true;
  if (fieldCount === 1 && result.type !== "note") return true;
  return false;
}

export default function SmartPastePanel({ onDetect }: SmartPastePanelProps) {
  const [expanded, setExpanded] = useState(false);
  const [pastedText, setPastedText] = useState("");
  const [preview, setPreview] = useState<ParsedCredential | null>(null);
  const [detected, setDetected] = useState(false);
  const [aiReady, setAiReady] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiScore, setAiScore] = useState(0);
  const [usingAI, setUsingAI] = useState(false);

  useEffect(() => {
    if (expanded && !aiReady && !aiLoading) {
      setAiLoading(true);
      loadAIClassifier().then((ok) => {
        setAiReady(ok);
        setAiLoading(false);
      });
    }
  }, [expanded, aiReady, aiLoading]);

  const handleDetect = async () => {
    if (!pastedText.trim()) return;

    const regexResult = parseCredential(pastedText);
    setAiScore(0);
    setUsingAI(false);

    if (isConfident(regexResult)) {
      setPreview(regexResult);
      setDetected(true);
      return;
    }

    if (aiReady) {
      try {
        const scores = await classifyWithAI(pastedText);
        if (scores.length > 0 && scores[0].score > 0.45) {
          const top = scores[0];
          setAiScore(top.score);
          setUsingAI(true);
          if (top.type !== regexResult.type) {
            setPreview({ ...regexResult, type: top.type });
          } else {
            setPreview(regexResult);
          }
          setDetected(true);
          return;
        }
      } catch {
        // fall through to regex result
      }
    }

    setPreview(regexResult);
    setDetected(true);
  };

  const handleApply = () => {
    if (preview) {
      onDetect(preview);
      setExpanded(false);
      setPastedText("");
      setPreview(null);
      setDetected(false);
    }
  };

  const handleReset = () => {
    setPastedText("");
    setPreview(null);
    setDetected(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      if (!preview) handleDetect();
      else handleApply();
    }
  };

  return (
    <div
      style={{
        border: "1px solid rgba(212, 165, 116, 0.2)",
        background: "rgba(212, 165, 116, 0.04)",
        marginBottom: "20px",
      }}
    >
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "10px 14px",
          background: "none",
          border: "none",
          cursor: "pointer",
          fontFamily: "'GeistMono', monospace",
          fontSize: "12px",
          fontWeight: 300,
          color: "#E8C496",
          letterSpacing: "0.5px",
          textTransform: "uppercase",
          transition: "background 0.2s ease",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = "rgba(212, 165, 116, 0.06)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = "none";
        }}
      >
        <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <Sparkles style={{ width: "14px", height: "14px" }} />
          Smart Paste — Auto-Detect
          {aiReady && (
            <span
              style={{
                display: "flex",
                alignItems: "center",
                gap: "4px",
                fontSize: "10px",
                color: "rgba(255, 255, 255, 0.35)",
                textTransform: "none",
                letterSpacing: "0",
              }}
            >
              <Cpu style={{ width: "10px", height: "10px" }} />
              AI
            </span>
          )}
          {aiLoading && (
            <Loader2
              style={{
                width: "10px",
                height: "10px",
                color: "rgba(255, 255, 255, 0.35)",
                animation: "spin 1s linear infinite",
              }}
            />
          )}
        </span>
        {expanded ? (
          <ChevronUp style={{ width: "14px", height: "14px", opacity: 0.7 }} />
        ) : (
          <ChevronDown
            style={{ width: "14px", height: "14px", opacity: 0.7 }}
          />
        )}
      </button>

      {expanded && (
        <div style={{ padding: "0 14px 14px" }}>
          <p
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: "12px",
              fontWeight: 200,
              color: "rgba(255, 255, 255, 0.5)",
              margin: "0 0 10px",
              lineHeight: 1.5,
            }}
          >
            Paste a URL, credentials, API key, or any text. The AI agent will
            detect the type and fill the form automatically.
          </p>

          <textarea
            value={pastedText}
            onChange={(e) => {
              setPastedText(e.target.value);
              setDetected(false);
              setPreview(null);
            }}
            onKeyDown={handleKeyDown}
            placeholder={`Paste here... e.g.\nhttps://github.com\nusername: admin@example.com\npassword: my-secret-pass`}
            style={{
              width: "100%",
              minHeight: "80px",
              background: "rgba(255, 255, 255, 0.03)",
              border: detected
                ? "1px solid rgba(212, 165, 116, 0.4)"
                : "1px solid rgba(255, 255, 255, 0.08)",
              color: "#FFFFFF",
              padding: "10px 12px",
              fontFamily: "'GeistMono', monospace",
              fontSize: "12px",
              fontWeight: 300,
              outline: "none",
              resize: "vertical",
              transition: "border-color 0.3s ease",
            }}
            onFocus={(e) => {
              if (!detected)
                e.currentTarget.style.borderColor =
                  "rgba(212, 165, 116, 0.4)";
            }}
            onBlur={(e) => {
              if (!detected)
                e.currentTarget.style.borderColor =
                  "rgba(255, 255, 255, 0.08)";
            }}
          />

          {!detected ? (
            <button
              type="button"
              onClick={handleDetect}
              disabled={!pastedText.trim()}
              style={{
                marginTop: "10px",
                display: "flex",
                alignItems: "center",
                gap: "6px",
                padding: "8px 16px",
                background: pastedText.trim()
                  ? "rgba(212, 165, 116, 0.15)"
                  : "rgba(255, 255, 255, 0.03)",
                border: pastedText.trim()
                  ? "1px solid rgba(212, 165, 116, 0.3)"
                  : "1px solid rgba(255, 255, 255, 0.06)",
                color: pastedText.trim() ? "#E8C496" : "rgba(255, 255, 255, 0.3)",
                fontFamily: "'GeistMono', monospace",
                fontSize: "12px",
                fontWeight: 300,
                cursor: pastedText.trim() ? "pointer" : "not-allowed",
                transition: "all 0.2s ease",
              }}
              onMouseEnter={(e) => {
                if (pastedText.trim()) {
                  e.currentTarget.style.background =
                    "rgba(212, 165, 116, 0.25)";
                }
              }}
              onMouseLeave={(e) => {
                if (pastedText.trim()) {
                  e.currentTarget.style.background =
                    "rgba(212, 165, 116, 0.15)";
                }
              }}
            >
              <Wand2 style={{ width: "14px", height: "14px" }} />
              Auto-Detect{aiLoading ? " (Loading AI...)" : ""}
            </button>
          ) : (
            <div
              style={{
                marginTop: "12px",
                background: "rgba(212, 165, 116, 0.06)",
                border: "1px solid rgba(212, 165, 116, 0.15)",
                padding: "12px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: "8px",
                }}
              >
                <span
                  style={{
                    fontFamily: "'GeistMono', monospace",
                    fontSize: "11px",
                    fontWeight: 300,
                    color: "#E8C496",
                    textTransform: "uppercase",
                    letterSpacing: "1px",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >
                  Detected:{" "}
                  <span style={{ color: "#FFFFFF" }}>
                    {typeLabels[preview?.type || "note"]}
                  </span>
                  {usingAI && aiScore > 0 && (
                    <span
                      style={{
                        fontSize: "9px",
                        color: "rgba(255, 255, 255, 0.3)",
                        background: "rgba(255, 255, 255, 0.05)",
                        padding: "1px 6px",
                        letterSpacing: "0",
                      }}
                    >
                      AI {(aiScore * 100).toFixed(0)}%
                    </span>
                  )}
                </span>
                <span
                  style={{
                    fontFamily: "'GeistMono', monospace",
                    fontSize: "11px",
                    color: "rgba(255, 255, 255, 0.4)",
                  }}
                >
                  {preview?.name}
                </span>
              </div>

              {preview && Object.keys(preview.fields).length > 0 && (
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "4px",
                    marginBottom: "10px",
                  }}
                >
                  {Object.entries(preview.fields).map(
                    ([key, value]) =>
                      value && (
                        <span
                          key={key}
                          style={{
                            fontFamily: "'GeistMono', monospace",
                            fontSize: "10px",
                            padding: "2px 8px",
                            background: "rgba(255, 255, 255, 0.05)",
                            border: "1px solid rgba(255, 255, 255, 0.08)",
                            color: "rgba(255, 255, 255, 0.6)",
                          }}
                        >
                          {key}: {value.length > 20 ? value.slice(0, 20) + "..." : value}
                        </span>
                      ),
                  )}
                </div>
              )}

              <div style={{ display: "flex", gap: "8px" }}>
                <button
                  type="button"
                  onClick={handleApply}
                  style={{
                    flex: 1,
                    padding: "8px 16px",
                    background: "#D4A574",
                    border: "none",
                    color: "#0A0A0A",
                    fontFamily: "'GeistMono', monospace",
                    fontSize: "12px",
                    fontWeight: 400,
                    cursor: "pointer",
                    transition: "background 0.2s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "#E8C496";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "#D4A574";
                  }}
                >
                  Fill Form
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  style={{
                    padding: "8px 16px",
                    background: "transparent",
                    border: "1px solid rgba(255, 255, 255, 0.1)",
                    color: "rgba(255, 255, 255, 0.7)",
                    fontFamily: "'GeistMono', monospace",
                    fontSize: "12px",
                    fontWeight: 300,
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor =
                      "rgba(255, 255, 255, 0.2)";
                    e.currentTarget.style.color = "#FFFFFF";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor =
                      "rgba(255, 255, 255, 0.1)";
                    e.currentTarget.style.color = "rgba(255, 255, 255, 0.7)";
                  }}
                >
                  Retry
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
