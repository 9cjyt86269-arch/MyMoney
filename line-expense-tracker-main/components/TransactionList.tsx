"use client";

import Link from "next/link";
import type { Transaction } from "@/lib/types";
import TransactionRow from "./TransactionRow";

interface Props {
  title: string;
  transactions: Transaction[];
  /** ลิงก์ "ดูทั้งหมด" (ถ้ามี) */
  seeAllHref?: string;
  emptyText?: string;
  showDate?: boolean;
}

export default function TransactionList({
  title,
  transactions,
  seeAllHref,
  emptyText = "ยังไม่มีรายการ",
  showDate = true,
}: Props) {
  return (
    <div className="card" style={{ padding: 15, marginTop: 14 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 6,
        }}
      >
        <span style={{ fontSize: 13.5, fontWeight: 600 }}>{title}</span>
        {seeAllHref && (
          <Link
            href={seeAllHref}
            style={{ fontSize: 12, color: "var(--accent)" }}
          >
            ดูทั้งหมด ›
          </Link>
        )}
      </div>

      {transactions.length === 0 ? (
        <div style={{ fontSize: 13, color: "var(--muted-2)", padding: "10px 0" }}>
          {emptyText}
        </div>
      ) : (
        transactions.map((t, i) => (
          <TransactionRow
            key={t.id}
            txn={t}
            showDate={showDate}
            last={i === transactions.length - 1}
          />
        ))
      )}
    </div>
  );
}
