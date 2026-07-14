"use client";

import { useApp } from "@/app/providers";

/** แถบเตือนเล็ก ๆ ตอนยังไม่ได้ตั้งค่า Google Sheet (demo mode) */
export default function DemoBanner() {
  const { demoMode } = useApp();
  if (!demoMode) return null;

  return (
    <div
      style={{
        flex: "none",
        background: "#FFF7E6",
        color: "#9A6B00",
        fontSize: 12,
        fontWeight: 500,
        textAlign: "center",
        padding: "7px 12px",
        borderBottom: "1px solid #FBEBC8",
      }}
    >
      🧪 โหมดตัวอย่าง · ยังไม่ได้เชื่อม Google Sheet — แก้ค่าใน .env.local
    </div>
  );
}
