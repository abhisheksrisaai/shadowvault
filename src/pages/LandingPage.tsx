import { useEffect } from "react";
import { useNavigate } from "react-router";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import AmberCascades from "../sections/AmberCascades";
import LiquidGlassButton from "../components/LiquidGlassButton";
import { siteConfig, heroConfig, featuresConfig, footerConfig } from "../config";
import { Lock, Key, FileText, Shield } from "lucide-react";

const iconMap: Record<string, React.ReactNode> = {
  Lock: <Lock className="w-8 h-8" style={{ color: "#E8C496" }} />,
  Key: <Key className="w-8 h-8" style={{ color: "#E8C496" }} />,
  FileText: <FileText className="w-8 h-8" style={{ color: "#E8C496" }} />,
};

function HomePage() {
  const navigate = useNavigate();
  const isMobile = useMediaQuery("(max-width: 768px)");

  useEffect(() => {
    document.title = "ShadowVault - Personal Password Manager";
  }, []);

  const handleEnterVault = () => {
    navigate("/login");
  };

  return (
    <div
      style={{
        background: "#0a0a0a",
        minHeight: "100vh",
        overflowX: "hidden",
      }}
    >
      {/* Hero Section */}
      <section
        style={{
          position: "relative",
          width: "100%",
          height: "100vh",
          overflow: "hidden",
        }}
      >
        <AmberCascades />
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            padding: isMobile ? "40px 24px" : "80px",
            zIndex: 10,
            pointerEvents: "none",
          }}
        >
          <h1
            style={{
              fontFamily: "'GeistMono', monospace",
              fontWeight: 300,
              fontSize: "clamp(48px, 6vw, 96px)",
              letterSpacing: "-0.03em",
              color: "#FFFFFF",
              lineHeight: 1.1,
              marginBottom: "16px",
              wordBreak: "keep-all",
            }}
          >
            {siteConfig.brandName}
          </h1>
          <p
            style={{
              fontFamily: "'Inter', sans-serif",
              fontWeight: 200,
              fontSize: "clamp(16px, 1.5vw, 22px)",
              color: "rgba(255, 255, 255, 0.8)",
              lineHeight: 1.5,
              marginBottom: "8px",
            }}
          >
            {heroConfig.subtitleLine1}
          </p>
          <p
            style={{
              fontFamily: "'Inter', sans-serif",
              fontWeight: 200,
              fontSize: "clamp(16px, 1.5vw, 22px)",
              color: "rgba(255, 255, 255, 0.8)",
              lineHeight: 1.5,
              marginBottom: "32px",
            }}
          >
            {heroConfig.subtitleLine2}
          </p>
          <div style={{ pointerEvents: "auto" }}>
            <LiquidGlassButton onClick={handleEnterVault}>
              {heroConfig.ctaText}
            </LiquidGlassButton>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section
        style={{
          background: "#0a0a0a",
          padding: isMobile ? "80px 24px" : "120px 80px",
          position: "relative",
          zIndex: 5,
        }}
      >
        <div
          style={{
            maxWidth: "1200px",
            margin: "0 auto",
          }}
        >
          <p
            style={{
              fontFamily: "'GeistMono', monospace",
              fontSize: "12px",
              fontWeight: 300,
              letterSpacing: "2px",
              textTransform: "uppercase",
              color: "#E8C496",
              marginBottom: "16px",
            }}
          >
            {featuresConfig.sectionLabel}
          </p>
          <div
            style={{
              width: "100%",
              height: "1px",
              background: "rgba(255, 255, 255, 0.1)",
              marginBottom: "60px",
            }}
          />
          <div
            style={{
              display: "grid",
              gridTemplateColumns: isMobile ? "1fr" : "repeat(3, 1fr)",
              gap: "24px",
            }}
          >
            {featuresConfig.items.map((item, index) => (
              <div
                key={index}
                style={{
                  background: "rgba(20, 20, 20, 0.7)",
                  border: "1px solid rgba(255, 255, 255, 0.06)",
                  padding: "32px",
                  transition: "all 0.3s ease",
                  cursor: "default",
                }}
                onMouseEnter={(e) => {
                  const el = e.currentTarget;
                  el.style.background = "rgba(25, 25, 25, 0.85)";
                  el.style.borderColor = "rgba(212, 165, 116, 0.2)";
                  el.style.transform = "translateY(-2px)";
                }}
                onMouseLeave={(e) => {
                  const el = e.currentTarget;
                  el.style.background = "rgba(20, 20, 20, 0.7)";
                  el.style.borderColor = "rgba(255, 255, 255, 0.06)";
                  el.style.transform = "translateY(0)";
                }}
              >
                <div style={{ marginBottom: "20px" }}>
                  {iconMap[item.icon]}
                </div>
                <h3
                  style={{
                    fontFamily: "'EB Garamond', serif",
                    fontWeight: 400,
                    fontSize: "22px",
                    color: "#FFFFFF",
                    marginBottom: "12px",
                    letterSpacing: "-0.01em",
                  }}
                >
                  {item.title}
                </h3>
                <p
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontWeight: 200,
                    fontSize: "15px",
                    color: "rgba(255, 255, 255, 0.7)",
                    lineHeight: 1.7,
                  }}
                >
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer
        style={{
          background: "#0a0a0a",
          borderTop: "1px solid rgba(255, 255, 255, 0.06)",
          padding: isMobile ? "24px" : "32px 80px",
        }}
      >
        <div
          style={{
            maxWidth: "1200px",
            margin: "0 auto",
            display: "flex",
            flexDirection: isMobile ? "column" : "row",
            justifyContent: "space-between",
            alignItems: "center",
            gap: isMobile ? "12px" : "0",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <Shield
              className="w-5 h-5"
              style={{ color: "#E8C496" }}
            />
            <span
              style={{
                fontFamily: "'GeistMono', monospace",
                fontSize: "14px",
                fontWeight: 300,
                color: "#FFFFFF",
              }}
            >
              {siteConfig.brandName}
            </span>
          </div>
          <p
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: "13px",
              fontWeight: 200,
              color: "rgba(255, 255, 255, 0.5)",
            }}
          >
            {footerConfig.copyright}
          </p>
        </div>
      </footer>
    </div>
  );
}

export default HomePage;
