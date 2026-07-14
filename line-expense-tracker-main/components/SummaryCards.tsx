"use client";

import { formatBaht } from "@/lib/format";
import type { Totals } from "@/lib/derive";

const ACCENT = "#06C755";
const ACCENT_DARK = "#04A14B";

export default function SummaryCards({ totals }: { totals: Totals }) {
  return (
    <div className="kpi-grid">
      <div className="kpi-card">
        <div className="kpi-label">
          <span className="kpi-ico" style={{ background: "#EAF9F0" }}>
            ▲
          </span>
          รายรับ
        </div>
        <div className="kpi-value" style={{ color: ACCENT }}>
          {formatBaht(totals.income)}
        </div>
      </div>

      <div className="kpi-card">
        <div className="kpi-label">
          <span className="kpi-ico" style={{ background: "#FFF1F1" }}>
            ▼
          </span>
          รายจ่าย
        </div>
        <div className="kpi-value" style={{ color: "var(--expense)" }}>
          {formatBaht(totals.expense)}
        </div>
      </div>

      <div
        className="kpi-card"
        style={{
          background: `linear-gradient(135deg, ${ACCENT}, ${ACCENT_DARK})`,
          color: "#fff",
          border: "none",
        }}
      >
        <div className="kpi-label" style={{ color: "rgba(255,255,255,.92)" }}>
          <span
            className="kpi-ico"
            style={{ background: "rgba(255,255,255,.2)" }}
          >
            ＝
          </span>
          กำไรสุทธิ
        </div>
        <div className="kpi-value" style={{ color: "#fff" }}>
          {formatBaht(totals.net)}
        </div>
      </div>
    </div>
  );
}
