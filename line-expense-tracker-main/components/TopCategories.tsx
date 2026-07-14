"use client";

import type { CategoryStat } from "@/lib/derive";
import { formatBaht } from "@/lib/format";

export default function TopCategories({ stats }: { stats: CategoryStat[] }) {
  const top = stats.slice(0, 4);

  return (
    <div className="card" style={{ padding: 15, marginTop: 14 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 11,
        }}
      >
        <span style={{ fontSize: 13.5, fontWeight: 600 }}>หมวดที่ใช้เยอะสุด</span>
      </div>

      {top.length === 0 ? (
        <div style={{ fontSize: 13, color: "var(--muted-2)", padding: "6px 0" }}>
          ยังไม่มีรายจ่ายเดือนนี้
        </div>
      ) : (
        top.map((c) => (
          <div
            key={c.name}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 11,
              marginBottom: 11,
            }}
          >
            <span style={{ fontSize: 18, width: 22, textAlign: "center" }}>
              {c.emoji}
            </span>
            <div style={{ flex: 1 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: 12.5,
                  marginBottom: 5,
                }}
              >
                <span style={{ color: "var(--ink-2)" }}>{c.name}</span>
                <span style={{ fontWeight: 600 }}>{formatBaht(c.total)}</span>
              </div>
              <div
                style={{
                  height: 7,
                  background: "#F0F2F6",
                  borderRadius: 999,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    height: "100%",
                    borderRadius: 999,
                    width: `${c.pct}%`,
                    background: c.color,
                  }}
                />
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
