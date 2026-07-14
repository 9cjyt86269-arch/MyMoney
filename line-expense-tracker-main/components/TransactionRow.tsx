"use client";

import type { Transaction } from "@/lib/types";
import { categoryMeta } from "@/lib/categories";
import { formatSigned, rgba, shortThaiDate } from "@/lib/format";

const ACCENT = "#06C755";

interface Props {
  txn: Transaction;
  /** แสดงวันที่ต่อท้ายหมวด (ใช้ในหน้า dashboard/recent) */
  showDate?: boolean;
  last?: boolean;
}

export default function TransactionRow({ txn, showDate = true, last = false }: Props) {
  const meta = categoryMeta(txn.category);
  const isIncome = txn.type === "income";

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "11px 0",
        borderBottom: last ? "none" : "1px solid var(--border-soft)",
      }}
    >
      <div
        style={{
          width: 42,
          height: 42,
          borderRadius: 13,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 20,
          flex: "none",
          background: rgba(meta.color, 0.13),
        }}
      >
        {meta.emoji}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: 13.5,
            fontWeight: 500,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {txn.note || txn.category}
        </div>
        <div style={{ fontSize: 11.5, color: "var(--muted-2)" }}>
          {txn.category}
          {showDate ? ` · ${shortThaiDate(txn.date)}` : ""}
        </div>
      </div>
      <div
        style={{
          fontWeight: 600,
          fontSize: 14.5,
          whiteSpace: "nowrap",
          color: isIncome ? ACCENT : "var(--expense)",
        }}
      >
        {formatSigned(txn.amount, txn.type)}
      </div>
    </div>
  );
}
