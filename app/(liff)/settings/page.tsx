"use client";

import { useApp } from "@/app/providers";

const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "LINE Money Sheet";
const LIFF_ID = process.env.NEXT_PUBLIC_LIFF_ID || "";
const SCRIPT_URL = process.env.NEXT_PUBLIC_GOOGLE_SCRIPT_URL || "";

export default function SettingsPage() {
  const { userName, liveProfile, demoMode } = useApp();

  return (
    <div className="fade-up">
      <div style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>
        ตั้งค่า
      </div>

      {/* profile */}
      <div
        className="card"
        style={{
          padding: 16,
          display: "flex",
          alignItems: "center",
          gap: 13,
          marginBottom: 16,
        }}
      >
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: "50%",
            background: "linear-gradient(135deg,#06C755,#04A14B)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#fff",
            fontWeight: 600,
            fontSize: 18,
          }}
        >
          {userName.charAt(0)}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: 15 }}>คุณ{userName}</div>
          <div style={{ fontSize: 12, color: "var(--muted-2)" }}>
            {liveProfile ? "เชื่อมต่อผ่าน LINE Login" : "โหมดตัวอย่าง (ยังไม่เชื่อม LINE)"}
          </div>
        </div>
        <span
          style={{
            fontSize: 11,
            color: liveProfile ? "var(--accent)" : "var(--muted)",
            background: liveProfile ? "#EAF9F0" : "#F1F3F6",
            padding: "5px 11px",
            borderRadius: 999,
            fontWeight: 500,
          }}
        >
          {liveProfile ? "LINE ✓" : "DEMO"}
        </span>
      </div>

      {/* connections */}
      <SectionLabel>การเชื่อมต่อ</SectionLabel>
      <div className="card" style={{ overflow: "hidden", marginBottom: 16 }}>
        <Row
          emoji="📗"
          title="Google Sheet"
          sub={demoMode ? "ยังไม่ได้ตั้งค่า" : "เชื่อมแล้ว"}
          ok={!demoMode}
        />
        <Row
          emoji="⚙️"
          title="Apps Script Web App"
          sub={SCRIPT_URL ? "Deploy แล้ว" : "ยังไม่ได้ตั้งค่า"}
          ok={!!SCRIPT_URL}
        />
        <Row
          emoji="🔗"
          title="LIFF ID"
          sub={LIFF_ID || "ยังไม่ได้ตั้งค่า"}
          mono
          last
        />
      </div>

      {/* templates */}
      <SectionLabel>เทมเพลตสำหรับสมาชิก</SectionLabel>
      <a
        href="https://docs.google.com/spreadsheets/"
        target="_blank"
        rel="noreferrer"
        className="btn-outline"
        style={{ display: "block", textAlign: "center", marginBottom: 9 }}
      >
        📋 คัดลอกเทมเพลต Google Sheet
      </a>
      <a
        href="/docs/setup-google-sheet.md"
        target="_blank"
        rel="noreferrer"
        style={{
          display: "block",
          textAlign: "center",
          width: "100%",
          padding: 14,
          border: "1.5px solid var(--border)",
          borderRadius: 13,
          background: "#fff",
          color: "var(--ink-2)",
          fontWeight: 600,
          fontSize: 14,
        }}
      >
        {"{ }"} คัดลอกโค้ด Apps Script
      </a>

      <div
        style={{
          textAlign: "center",
          fontSize: 11.5,
          color: "var(--muted-2)",
          marginTop: 20,
        }}
      >
        {APP_NAME} · v1.0
      </div>
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        fontSize: 12,
        fontWeight: 600,
        color: "var(--muted-2)",
        margin: "0 2px 8px",
      }}
    >
      {children}
    </div>
  );
}

function Row({
  emoji,
  title,
  sub,
  ok,
  mono,
  last,
}: {
  emoji: string;
  title: string;
  sub: string;
  ok?: boolean;
  mono?: boolean;
  last?: boolean;
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "14px 15px",
        borderBottom: last ? "none" : "1px solid var(--border-soft)",
      }}
    >
      <span style={{ fontSize: 18 }}>{emoji}</span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13.5, fontWeight: 500 }}>{title}</div>
        <div
          style={{
            fontSize: 11.5,
            color: "var(--muted-2)",
            fontFamily: mono ? "'JetBrains Mono', monospace" : "inherit",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {sub}
        </div>
      </div>
      {ok !== undefined && (
        <span
          style={{
            width: 9,
            height: 9,
            borderRadius: "50%",
            background: ok ? "var(--accent)" : "#D7DDE6",
          }}
        />
      )}
    </div>
  );
}
