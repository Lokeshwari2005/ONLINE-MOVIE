import React from "react";
import { useApp } from "../context/AppContext";
import { Film, User, LogOut, Ticket, LogIn } from "lucide-react";

export default function Navbar({ currentPath, navigateTo }) {
  const { user, logoutUser } = useApp();

  return (
    <nav
      className="glass-panel"
      style={{
        position: "sticky",
        top: 0,
        zIndex: 1000,
        margin: "16px 24px",
        padding: "12px 32px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        borderRadius: "16px",
      }}
    >
      <div
        onClick={() => navigateTo("movies")}
        style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          cursor: "pointer",
          fontSize: "1.4rem",
          fontWeight: 800,
          background: "linear-gradient(to right, #a78bfa, #f472b6)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
        }}
      >
        <span>CineReserve</span>
        <span style={{ WebkitTextFillColor: "initial", fontSize: "1.2rem" }}>🎬</span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
        {user ? (
          <>
            <button
              onClick={() => navigateTo("movies")}
              style={{
                background: "none",
                border: "none",
                color: currentPath === "movies" ? "#c084fc" : "#94a3b8",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "8px",
                fontWeight: 500,
                fontSize: "0.95rem",
                transition: "var(--transition)",
              }}
            >
              <Film size={18} />
              <span>Browse Movies</span>
            </button>

            <button
              onClick={() => navigateTo("profile")}
              style={{
                background: "none",
                border: "none",
                color: currentPath === "profile" ? "#c084fc" : "#94a3b8",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "8px",
                fontWeight: 500,
                fontSize: "0.95rem",
                transition: "var(--transition)",
              }}
            >
              <User size={18} />
              <span>My Profile</span>
            </button>

            <div
              style={{
                height: "20px",
                width: "1px",
                background: "var(--border-glass)",
              }}
            ></div>

            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <span style={{ fontSize: "0.9rem", color: "#e2e8f0", fontWeight: 600 }}>
                {user.name}
              </span>
              <button
                onClick={() => {
                  logoutUser();
                  navigateTo("auth");
                }}
                className="btn-secondary"
                style={{
                  padding: "8px 12px",
                  fontSize: "0.85rem",
                  borderRadius: "8px",
                  gap: "6px",
                }}
              >
                <LogOut size={14} />
                <span>Logout</span>
              </button>
            </div>
          </>
        ) : (
          <button
            onClick={() => navigateTo("auth")}
            className="btn-primary"
            style={{
              padding: "8px 16px",
              fontSize: "0.85rem",
              borderRadius: "8px",
              gap: "6px",
            }}
          >
            <LogIn size={14} />
            <span>Login / Register</span>
          </button>
        )}
      </div>
    </nav>
  );
}
