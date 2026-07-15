import React from "react";
import { useApp } from "../context/AppContext";
import { CheckCircle, AlertCircle } from "lucide-react";

export default function Toast() {
  const { toast } = useApp();

  if (!toast) return null;

  const isSuccess = toast.type === "success";
  const isWarning = toast.type === "warning";
  const isError = toast.type === "error";

  let bgStyles = "rgba(16, 185, 129, 0.15)";
  let borderStyles = "rgba(16, 185, 129, 0.3)";
  let textStyles = "#34d399";
  let glowStyles = "0 0 15px rgba(16, 185, 129, 0.25)";
  let Icon = CheckCircle;

  if (isError) {
    bgStyles = "rgba(244, 63, 94, 0.15)";
    borderStyles = "rgba(244, 63, 94, 0.3)";
    textStyles = "#fb7185";
    glowStyles = "0 0 15px rgba(244, 63, 94, 0.25)";
    Icon = AlertCircle;
  } else if (isWarning) {
    bgStyles = "rgba(245, 158, 11, 0.15)";
    borderStyles = "rgba(245, 158, 11, 0.3)";
    textStyles = "#fbbf24";
    glowStyles = "0 0 15px rgba(245, 158, 11, 0.25)";
    Icon = AlertCircle;
  }

  return (
    <div
      style={{
        position: "fixed",
        top: "24px",
        right: "24px",
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        gap: "12px",
        padding: "16px 20px",
        borderRadius: "12px",
        background: "rgba(15, 12, 30, 0.85)",
        backdropFilter: "blur(12px)",
        border: `1px solid ${borderStyles}`,
        boxShadow: `0 8px 32px rgba(0, 0, 0, 0.4), ${glowStyles}`,
        color: textStyles,
        animation: "fadeIn 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        maxWidth: "350px",
      }}
    >
      <Icon size={20} />
      <span style={{ fontSize: "0.95rem", fontWeight: 500, color: "#f8fafc" }}>
        {toast.message}
      </span>
    </div>
  );
}
