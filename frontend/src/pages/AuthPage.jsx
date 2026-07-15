import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { LogIn, UserPlus, Eye, EyeOff, ShieldCheck } from "lucide-react";

export default function AuthPage({ navigateTo }) {
  const { API_BASE, loginUser, showToast } = useApp();
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Form states
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        // Login API: login + password (login can be name or phone)
        const res = await fetch(`${API_BASE}/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ login: email, password })
        });
        const data = await res.json();
        
        if (data.success) {
          loginUser(data.user);
          navigateTo("movies");
        } else {
          showToast(data.message || "Invalid credentials", "error");
        }
      } else {
        // Register API: name + email + phone + password
        const res = await fetch(`${API_BASE}/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, phone, password })
        });
        const data = await res.json();

        if (data.success) {
          showToast("Registration successful! Please login.");
          setIsLogin(true);
          // Pre-fill login input
          setEmail(email);
          setPassword("");
        } else {
          showToast(data.message || "Registration failed", "error");
        }
      }
    } catch (err) {
      console.error(err);
      showToast("Server Connection Failed", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="animate-fade-in"
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "75vh",
        padding: "24px",
      }}
    >
      <div
        className="glass-panel"
        style={{
          width: "100%",
          maxWidth: "450px",
          padding: "40px",
          display: "flex",
          flexDirection: "column",
          gap: "24px",
          boxShadow: "0 10px 40px rgba(124, 58, 237, 0.15), 0 0 2px rgba(255, 255, 255, 0.1)",
        }}
      >
        <div style={{ textAlign: "center", display: "flex", flexDirection: "column", gap: "8px" }}>
          <div
            style={{
              margin: "0 auto",
              width: "50px",
              height: "50px",
              borderRadius: "50%",
              background: "rgba(124, 58, 237, 0.15)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: "1px solid var(--border-active)",
              color: "#c084fc",
              boxShadow: "0 0 15px var(--primary-glow)",
            }}
          >
            <ShieldCheck size={28} />
          </div>
          <h2 style={{ fontSize: "1.8rem", fontWeight: 700, letterSpacing: "-0.5px" }}>
            {isLogin ? "Welcome Back" : "Create Account"}
          </h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
            {isLogin ? "Login to access your bookings and offers" : "Sign up to start booking premium movies"}
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          {!isLogin && (
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-secondary)" }}>
                Full Name
              </label>
              <input
                type="text"
                required
                className="glass-input"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-secondary)" }}>
              {isLogin ? "Username or Phone Number" : "Email Address"}
            </label>
            <input
              type={isLogin ? "text" : "email"}
              required
              className="glass-input"
              placeholder={isLogin ? "Enter name or phone" : "Enter email"}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {!isLogin && (
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-secondary)" }}>
                Phone Number
              </label>
              <input
                type="tel"
                required
                className="glass-input"
                placeholder="Enter 10-digit number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-secondary)" }}>
              Password
            </label>
            <div style={{ position: "relative" }}>
              <input
                type={showPassword ? "text" : "password"}
                required
                className="glass-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ paddingRight: "44px" }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: "absolute",
                  right: "12px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  color: "var(--text-secondary)",
                  cursor: "pointer",
                }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary" style={{ width: "100%", marginTop: "10px" }}>
            {loading ? (
              <span>Loading...</span>
            ) : isLogin ? (
              <>
                <LogIn size={18} />
                <span>Log In</span>
              </>
            ) : (
              <>
                <UserPlus size={18} />
                <span>Register</span>
              </>
            )}
          </button>
        </form>

        <div style={{ height: "1px", background: "var(--border-glass)" }}></div>

        <div style={{ textAlign: "center" }}>
          <button
            onClick={() => setIsLogin(!isLogin)}
            style={{
              background: "none",
              border: "none",
              color: "#c084fc",
              fontWeight: 600,
              cursor: "pointer",
              fontSize: "0.9rem",
              transition: "var(--transition)",
            }}
            onMouseOver={(e) => (e.target.style.textDecoration = "underline")}
            onMouseOut={(e) => (e.target.style.textDecoration = "none")}
          >
            {isLogin ? "New user? Create an account" : "Already have an account? Log In"}
          </button>
        </div>
      </div>
    </div>
  );
}
