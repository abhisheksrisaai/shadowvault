import { useNavigate, useLocation } from "react-router";
import { useAuth } from "@/hooks/useAuth";
import { Shield, LogOut, Settings } from "lucide-react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";

export default function AppNavigation() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, logout } = useAuth();

  const isDashboard = location.pathname === "/dashboard";

  return (
    <nav
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        height: "64px",
        background: "rgba(15, 15, 15, 0.85)",
        backdropFilter: "blur(12px)",
        borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 32px",
        zIndex: 50,
      }}
    >
      {/* Left: Brand */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          cursor: "pointer",
        }}
        onClick={() => navigate("/")}
      >
        <Shield style={{ width: "20px", height: "20px", color: "#E8C496" }} />
        <span
          style={{
            fontFamily: "'GeistMono', monospace",
            fontSize: "14px",
            fontWeight: 300,
            color: "#FFFFFF",
            letterSpacing: "0.5px",
          }}
        >
          Shadow<span style={{ color: "#E8C496" }}>Vault</span>
        </span>
      </div>

      {/* Center: Nav Links */}
      {isAuthenticated && (
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <button
            onClick={() => navigate("/dashboard")}
            className="nav-link"
            style={{
              position: "relative",
              color: isDashboard ? "#FFFFFF" : "#dadada",
              fontFamily: "'GeistMono', monospace",
              fontWeight: 300,
              fontSize: "13px",
              letterSpacing: "0.5px",
              textDecoration: "none",
              paddingBottom: "2px",
              transition: "color 0.3s ease",
              background: "none",
              border: "none",
              cursor: "pointer",
            }}
          >
            Dashboard
          </button>
        </div>
      )}

      {/* Right: Auth */}
      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        {isAuthenticated && user ? (
          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <button
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: "4px",
                }}
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || "User"}
                    style={{
                      width: "32px",
                      height: "32px",
                      borderRadius: "50%",
                      objectFit: "cover",
                      border: "1px solid rgba(212, 165, 116, 0.3)",
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: "32px",
                      height: "32px",
                      borderRadius: "50%",
                      background: "rgba(212, 165, 116, 0.2)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      border: "1px solid rgba(212, 165, 116, 0.3)",
                    }}
                  >
                    <span
                      style={{
                        fontFamily: "'GeistMono', monospace",
                        fontSize: "12px",
                        color: "#E8C496",
                      }}
                    >
                      {(user.email || "U").charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
                <span
                  style={{
                    fontFamily: "'GeistMono', monospace",
                    fontSize: "12px",
                    fontWeight: 300,
                    color: "rgba(255, 255, 255, 0.7)",
                  }}
                >
                  {user.email || "User"}
                </span>
              </button>
            </DropdownMenu.Trigger>

            <DropdownMenu.Portal>
              <DropdownMenu.Content
                align="end"
                sideOffset={8}
                style={{
                  background: "rgba(25, 25, 25, 0.95)",
                  backdropFilter: "blur(12px)",
                  border: "1px solid rgba(255, 255, 255, 0.08)",
                  padding: "8px",
                  minWidth: "160px",
                  zIndex: 100,
                }}
              >
                <DropdownMenu.Item
                  onClick={() => navigate("/dashboard")}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "8px 12px",
                    fontFamily: "'GeistMono', monospace",
                    fontSize: "12px",
                    fontWeight: 300,
                    color: "rgba(255, 255, 255, 0.7)",
                    cursor: "pointer",
                    borderRadius: "0px",
                    outline: "none",
                    transition: "all 0.15s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background =
                      "rgba(255, 255, 255, 0.05)";
                    e.currentTarget.style.color = "#FFFFFF";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "transparent";
                    e.currentTarget.style.color = "rgba(255, 255, 255, 0.7)";
                  }}
                >
                  <Settings style={{ width: "14px", height: "14px" }} />
                  Dashboard
                </DropdownMenu.Item>
                <DropdownMenu.Separator
                  style={{
                    height: "1px",
                    background: "rgba(255, 255, 255, 0.08)",
                    margin: "4px 0",
                  }}
                />
                <DropdownMenu.Item
                  onClick={logout}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "8px 12px",
                    fontFamily: "'GeistMono', monospace",
                    fontSize: "12px",
                    fontWeight: 300,
                    color: "#C47878",
                    cursor: "pointer",
                    borderRadius: "0px",
                    outline: "none",
                    transition: "all 0.15s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background =
                      "rgba(196, 120, 120, 0.1)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "transparent";
                  }}
                >
                  <LogOut style={{ width: "14px", height: "14px" }} />
                  Logout
                </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        ) : (
          <button
            onClick={() => navigate("/login")}
            style={{
              padding: "8px 16px",
              background: "rgba(212, 165, 116, 0.15)",
              border: "1px solid rgba(212, 165, 116, 0.3)",
              color: "#E8C496",
              fontFamily: "'GeistMono', monospace",
              fontSize: "12px",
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
            Sign In
          </button>
        )}
      </div>
    </nav>
  );
}
