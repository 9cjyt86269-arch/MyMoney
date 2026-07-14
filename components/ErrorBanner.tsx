"use client";

import { useApp } from "@/app/providers";

/** แถบ error + ปุ่มลองใหม่ (โผล่เมื่อโหลด/บันทึกข้อมูลจาก Google Sheet ไม่สำเร็จ) */
export default function ErrorBanner() {
  const { error, refresh } = useApp();
  if (!error) return null;

  return (
    <div
      style={{
        flex: "none",
        display: "flex",
        alignItems: "center",
        gap: 10,
        background: "#FDECEC",
        color: "#B42318",
        fontSize: 12.5,
        fontWeight: 500,
        padding: "8px 14px",
        borderBottom: "1px solid #F7D4D4",
      }}
    >
      <span style={{ flex: 1 }}>⚠️ {error}</span>
      <button
        onClick={() => refresh()}
        style={{
          flex: "none",
          border: "1px solid #E5A3A3",
          background: "#fff",
          color: "#B42318",
          fontWeight: 600,
          fontSize: 12,
          borderRadius: 8,
          padding: "5px 12px",
        }}
      >
        ลองใหม่
      </button>
    </div>
  );
}
