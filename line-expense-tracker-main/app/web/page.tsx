"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useApp } from "@/app/providers";
import SummaryCards from "@/components/SummaryCards";
import {
  computeTotals,
  donutGradient,
  expenseByCategory,
  filterByMonth,
  sortByDateDesc,
} from "@/lib/derive";
import {
  formatBaht,
  formatSigned,
  monthKey,
  monthLabel,
  shortThaiDate,
  todayISO,
} from "@/lib/format";
import { categoryMeta } from "@/lib/categories";
import { rgba } from "@/lib/format";
import "./web.css";

const ACCENT = "#06C755";
const MONTHS_SHORT = [
  "ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.",
  "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค.",
];

function shiftMonth(ym: string, delta: number): string {
  const [y, m] = ym.split("-").map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export default function WebDashboardPage() {
  const { transactions } = useApp();

  const data = useMemo(() => {
    const sorted = sortByDateDesc(transactions);
    const activeMonth = sorted.length
      ? monthKey(sorted[0].date)
      : monthKey(todayISO());
    const monthTxns = filterByMonth(transactions, activeMonth);
    const totals = computeTotals(monthTxns);
    const byCat = expenseByCategory(monthTxns);

    // แนวโน้ม 6 เดือนล่าสุด (จบที่ activeMonth)
    const trend = Array.from({ length: 6 }, (_, i) => {
      const ym = shiftMonth(activeMonth, i - 5);
      const t = computeTotals(filterByMonth(transactions, ym));
      const mLabel = MONTHS_SHORT[Number(ym.split("-")[1]) - 1];
      return { ym, m: mLabel, inc: t.income, exp: t.expense };
    });
    const max = Math.max(1, ...trend.map((t) => Math.max(t.inc, t.exp)));

    return {
      activeMonth,
      totals,
      byCat,
      donut: donutGradient(byCat),
      trend,
      max,
      table: sorted.slice(0, 8),
    };
  }, [transactions]);

  return (
    <div className="web-wrap">
      <div className="web-shell fade-up">
        {/* sidebar */}
        <aside className="web-sidebar">
          <div className="web-brand">
            <div className="web-brand-logo">฿</div>
            <span>{process.env.NEXT_PUBLIC_APP_NAME || "LINE Money Sheet"}</span>
          </div>
          <div className="web-nav active">📊 ภาพรวม</div>
          <Link href="/history" className="web-nav">
            🧾 รายการทั้งหมด
          </Link>
          <div className="web-nav">📈 รายงานรายเดือน</div>
          <Link href="/settings" className="web-nav">
            ⚙️ ตั้งค่า
          </Link>

          <div className="web-savings">
            <div className="web-savings-label">อัตราการออมเดือนนี้</div>
            <div className="web-savings-rate">{data.totals.rate}%</div>
            <div className="web-savings-sub">
              เก็บได้ {formatBaht(data.totals.net)} จาก{" "}
              {formatBaht(data.totals.income)}
            </div>
          </div>
        </aside>

        {/* main */}
        <main className="web-main">
          <div className="web-header">
            <div>
              <div className="web-title">ภาพรวมการเงิน</div>
              <div className="web-sub">{monthLabel(data.activeMonth)}</div>
            </div>
            <div className="web-header-right">
              <div className="web-month-pill">
                📅 {monthLabel(data.activeMonth)} ▾
              </div>
              <Link href="/" className="web-open-liff">
                เปิด LIFF App ›
              </Link>
            </div>
          </div>

          <SummaryCards totals={data.totals} />

          {/* charts */}
          <div className="web-charts">
            {/* trend */}
            <div className="web-card">
              <div className="web-card-head">
                <span className="web-card-title">แนวโน้ม 6 เดือน</span>
                <div className="web-legend">
                  <span>
                    <i style={{ background: ACCENT }} />
                    รายรับ
                  </span>
                  <span>
                    <i style={{ background: "#FFB4B4" }} />
                    รายจ่าย
                  </span>
                </div>
              </div>
              <div className="web-bars">
                {data.trend.map((b) => (
                  <div className="web-bar-col" key={b.ym}>
                    <div className="web-bar-pair">
                      <div
                        className="web-bar"
                        style={{
                          background: ACCENT,
                          height: `${Math.round((b.inc / data.max) * 140)}px`,
                        }}
                        title={`รายรับ ${formatBaht(b.inc)}`}
                      />
                      <div
                        className="web-bar"
                        style={{
                          background: "#FFB4B4",
                          height: `${Math.round((b.exp / data.max) * 140)}px`,
                        }}
                        title={`รายจ่าย ${formatBaht(b.exp)}`}
                      />
                    </div>
                    <span className="web-bar-label">{b.m}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* donut */}
            <div className="web-card">
              <span className="web-card-title">รายจ่ายแยกหมวด</span>
              <div className="web-donut-row">
                <div className="web-donut" style={{ background: data.donut }}>
                  <div className="web-donut-hole">
                    <span style={{ fontSize: 10, color: "var(--muted-2)" }}>
                      รวม
                    </span>
                    <span style={{ fontSize: 14, fontWeight: 600 }}>
                      {formatBaht(data.totals.expense)}
                    </span>
                  </div>
                </div>
                <div style={{ flex: 1 }}>
                  {data.byCat.length === 0 && (
                    <div style={{ fontSize: 12, color: "var(--muted-2)" }}>
                      ยังไม่มีรายจ่าย
                    </div>
                  )}
                  {data.byCat.map((c) => (
                    <div className="web-legend-row" key={c.name}>
                      <span
                        className="web-dot"
                        style={{ background: c.color }}
                      />
                      <span style={{ flex: 1, color: "var(--ink-2)" }}>
                        {c.name}
                      </span>
                      <span style={{ fontWeight: 600 }}>
                        {Math.round(c.pct)}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* table */}
          <div className="web-card">
            <div className="web-card-head">
              <span className="web-card-title">รายการล่าสุด</span>
              <Link
                href="/history"
                style={{ fontSize: 12.5, color: ACCENT, fontWeight: 500 }}
              >
                ดูทั้งหมด ›
              </Link>
            </div>
            {data.table.map((t, i) => {
              const meta = categoryMeta(t.category);
              return (
                <div
                  className="web-trow"
                  key={t.id}
                  style={{
                    borderBottom:
                      i === data.table.length - 1
                        ? "none"
                        : "1px solid var(--border-soft)",
                  }}
                >
                  <div
                    className="web-trow-ico"
                    style={{ background: rgba(meta.color, 0.13) }}
                  >
                    {meta.emoji}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 500 }}>
                      {t.note || t.category}
                    </div>
                    <div style={{ fontSize: 11.5, color: "var(--muted-2)" }}>
                      {t.category}
                    </div>
                  </div>
                  <div
                    style={{
                      fontSize: 12.5,
                      color: "var(--muted-2)",
                      width: 90,
                    }}
                  >
                    {shortThaiDate(t.date)}
                  </div>
                  <div
                    style={{
                      width: 100,
                      textAlign: "right",
                      fontWeight: 600,
                      fontSize: 13.5,
                      color: t.type === "income" ? ACCENT : "var(--expense)",
                    }}
                  >
                    {formatSigned(t.amount, t.type)}
                  </div>
                </div>
              );
            })}
          </div>
        </main>
      </div>
    </div>
  );
}
