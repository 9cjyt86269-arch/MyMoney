"use client";

import { useApp } from "@/app/providers";

export default function Toast() {
  const { toast } = useApp();
  if (!toast) return null;

  return (
    <div
      role="status"
      style={{
        position: "fixed",
        left: "50%",
        bottom: 96,
        transform: "translateX(-50%)",
        padding: "12px 20px",
        borderRadius: 13,
        fontSize: 13.5,
        fontWeight: 500,
        color: "#fff",
        whiteSpace: "nowrap",
        zIndex: 50,
        boxShadow: "0 10px 26px rgba(16,24,40,.25)",
        animation: "toastIn .25s ease both",
        background: toast.type === "ok" ? "var(--accent)" : "var(--expense)",
      }}
    >
      {toast.msg}
    </div>
  );
}
