"use client";

import { closeLiff } from "@/lib/liff";

const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "LINE Money Sheet";

export default function AppHeader() {
  return (
    <header
      style={{
        flex: "none",
        background: "var(--accent)",
        color: "#fff",
        padding: "14px 18px 16px",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
          <div
            style={{
              width: 26,
              height: 26,
              borderRadius: 8,
              background: "rgba(255,255,255,.22)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 14,
              fontWeight: 700,
            }}
          >
            ฿
          </div>
          <span style={{ fontWeight: 600, fontSize: 16 }}>{APP_NAME}</span>
        </div>
        <button
          aria-label="ปิด"
          onClick={() => closeLiff()}
          style={{
            background: "none",
            border: "none",
            color: "#fff",
            fontSize: 22,
            opacity: 0.9,
            lineHeight: 1,
            padding: 0,
          }}
        >
          &times;
        </button>
      </div>
    </header>
  );
}
