"use client";

import { formatBaht } from "@/lib/format";
import type { Totals } from "@/lib/derive";

const ACCENT = "#06C755";
const ACCENT_DARK = "#04A14B";

export default function BalanceCard({ totals }: { totals: Totals }) {
  return (
    <div
      style={{
        position: "relative",
        overflow: "hidden",
        borderRadius: 22,
        padding: 18,
        color: "#fff",
        boxShadow: "0 12px 28px -10px rgba(6,199,85,.6)",
        background: `linear-gradient(135deg, ${ACCENT} 0%, ${ACCENT_DARK} 100%)`,
      }}
    >
      <span
        style={{
          position: "absolute",
          width: 150,
          height: 150,
          borderRadius: "50%",
          background: "rgba(255,255,255,.12)",
          top: -50,
          right: -30,
        }}
      />
      <span
        style={{
          position: "absolute",
          width: 90,
          height: 90,
          borderRadius: "50%",
          background: "rgba(255,255,255,.10)",
          bottom: -30,
          left: 30,
        }}
      />
      <div style={{ position: "relative" }}>
        <div style={{ fontSize: 13, opacity: 0.9 }}>กำไรสุทธิเดือนนี้ · Net</div>
        <div
          style={{
            fontWeight: 600,
            fontSize: 34,
            letterSpacing: "-.5px",
            marginTop: 2,
          }}
        >
          {formatBaht(totals.net)}
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
          <Mini label="▲ รายรับ" value={formatBaht(totals.income)} />
          <Mini label="▼ รายจ่าย" value={formatBaht(totals.expense)} />
        </div>
      </div>
    </div>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div
      style={{
        flex: 1,
        background: "rgba(255,255,255,.16)",
        borderRadius: 13,
        padding: "10px 12px",
        backdropFilter: "blur(4px)",
      }}
    >
      <div style={{ fontSize: 11, opacity: 0.85 }}>{label}</div>
      <div style={{ fontWeight: 600, fontSize: 15, marginTop: 2 }}>{value}</div>
    </div>
  );
}
