"use client";

import { useMemo } from "react";
import { useApp } from "@/app/providers";
import BalanceCard from "@/components/BalanceCard";
import TopCategories from "@/components/TopCategories";
import TransactionList from "@/components/TransactionList";
import {
  computeTotals,
  expenseByCategory,
  filterByMonth,
  sortByDateDesc,
} from "@/lib/derive";
import { monthKey, monthLabel, todayISO } from "@/lib/format";

export default function DashboardPage() {
  const { transactions, userName, loading } = useApp();

  const data = useMemo(() => {
    const sorted = sortByDateDesc(transactions);
    const activeMonth = sorted.length
      ? monthKey(sorted[0].date)
      : monthKey(todayISO());
    const monthTxns = filterByMonth(transactions, activeMonth);
    return {
      activeMonth,
      totals: computeTotals(monthTxns),
      byCat: expenseByCategory(monthTxns),
      recent: sorted.slice(0, 5),
    };
  }, [transactions]);

  return (
    <div className="fade-up">
      {/* greeting */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 14,
        }}
      >
        <div>
          <div style={{ fontSize: 13, color: "var(--muted)" }}>
            สวัสดี, คุณ{userName} 👋
          </div>
          <div
            style={{
              fontSize: 13,
              color: "var(--accent)",
              fontWeight: 600,
              marginTop: 2,
            }}
          >
            📅 {monthLabel(data.activeMonth)}
          </div>
        </div>
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: "50%",
            background: "linear-gradient(135deg,#06C755,#04A14B)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#fff",
            fontWeight: 600,
          }}
        >
          {userName.charAt(0)}
        </div>
      </div>

      <BalanceCard totals={data.totals} />
      <TopCategories stats={data.byCat} />
      <TransactionList
        title="รายการล่าสุด"
        transactions={data.recent}
        seeAllHref="/history"
        emptyText={loading ? "กำลังโหลด…" : "ยังไม่มีรายการ — กด ＋ เพื่อเพิ่ม"}
      />
    </div>
  );
}
