"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/app/providers";
import TransactionRow from "@/components/TransactionRow";
import { groupByDate } from "@/lib/derive";
import { monthKey, monthLabel, todayISO } from "@/lib/format";
import type { TxnType } from "@/lib/types";

type TypeFilter = "all" | TxnType;

export default function HistoryPage() {
  const { transactions, loading } = useApp();
  const today = todayISO();

  const months = useMemo(() => {
    const set = new Set(transactions.map((t) => monthKey(t.date)));
    const arr = [...set].sort().reverse();
    return arr.length ? arr : [monthKey(today)];
  }, [transactions, today]);

  // null = auto (ตามเดือนล่าสุดที่มีข้อมูล) จนกว่าผู้ใช้จะเลือกเอง — กัน state ค้างหลังโหลด async
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const month =
    selectedMonth && months.includes(selectedMonth) ? selectedMonth : months[0];

  const groups = useMemo(() => {
    const filtered = transactions.filter((t) => {
      if (monthKey(t.date) !== month) return false;
      if (typeFilter !== "all" && t.type !== typeFilter) return false;
      return true;
    });
    return groupByDate(filtered, today);
  }, [transactions, month, typeFilter, today]);

  return (
    <div className="fade-up">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 14,
        }}
      >
        <div style={{ fontSize: 18, fontWeight: 600 }}>ประวัติรายการ</div>
        <span
          style={{
            fontSize: 12,
            color: "var(--accent)",
            fontWeight: 500,
          }}
        >
          ⤓ ส่งออก
        </span>
      </div>

      {/* filters */}
      <div
        style={{
          display: "flex",
          gap: 8,
          marginBottom: 18,
          flexWrap: "wrap",
        }}
      >
        <select
          value={month}
          onChange={(e) => setSelectedMonth(e.target.value)}
          aria-label="เลือกเดือน"
          style={chipSelectStyle(true)}
        >
          {months.map((m) => (
            <option key={m} value={m}>
              {monthLabel(m)}
            </option>
          ))}
        </select>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as TypeFilter)}
          aria-label="เลือกประเภท"
          style={chipSelectStyle(false)}
        >
          <option value="all">ทุกประเภท</option>
          <option value="expense">รายจ่าย</option>
          <option value="income">รายรับ</option>
        </select>
      </div>

      {groups.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            color: "var(--muted-2)",
            fontSize: 14,
            padding: "40px 0",
          }}
        >
          {loading ? "กำลังโหลด…" : "ไม่มีรายการในช่วงที่เลือก"}
        </div>
      ) : (
        groups.map((g) => (
          <div key={g.date}>
            <div
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: "var(--muted-2)",
                margin: "14px 2px 6px",
              }}
            >
              {g.label}
            </div>
            <div className="card" style={{ padding: "4px 14px" }}>
              {g.items.map((t, i) => (
                <TransactionRow
                  key={t.id}
                  txn={t}
                  showDate={false}
                  last={i === g.items.length - 1}
                />
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}

function chipSelectStyle(active: boolean): React.CSSProperties {
  return {
    padding: "7px 14px",
    borderRadius: 999,
    fontSize: 12.5,
    fontWeight: 500,
    cursor: "pointer",
    appearance: "none",
    WebkitAppearance: "none",
    background: active ? "var(--accent)" : "#fff",
    color: active ? "#fff" : "#5B6472",
    border: active ? "none" : "1px solid var(--border)",
  };
}
