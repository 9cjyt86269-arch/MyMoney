"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/app/providers";
import { categoriesFor, categoryMeta } from "@/lib/categories";
import { rgba, todayISO } from "@/lib/format";
import type { TxnType } from "@/lib/types";

const ACCENT = "#06C755";

/** รับเฉพาะตัวเลขและจุดทศนิยม "จุดเดียว" (กัน 1.2.3 ที่ parseFloat ตัดเงียบ ๆ) */
function sanitizeAmount(v: string): string {
  const cleaned = v.replace(/[^\d.]/g, "");
  const parts = cleaned.split(".");
  return parts.length <= 1 ? cleaned : `${parts[0]}.${parts.slice(1).join("")}`;
}

export default function TransactionForm() {
  const router = useRouter();
  const { saveTransaction, showToast } = useApp();

  const [type, setType] = useState<TxnType>("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(categoriesFor("expense")[0]);
  const [note, setNote] = useState("");
  const [date, setDate] = useState(todayISO());
  const [saving, setSaving] = useState(false);

  const cats = categoriesFor(type);

  function switchType(next: TxnType) {
    setType(next);
    setCategory(categoriesFor(next)[0]);
  }

  async function onSave() {
    const value = parseFloat(amount);
    if (!value || value <= 0) {
      showToast({ type: "err", msg: "กรอกจำนวนเงินก่อนนะ 🙏" });
      return;
    }
    setSaving(true);
    try {
      await saveTransaction({
        type,
        amount: value,
        category,
        note: note || category,
        date,
      });
      router.push("/");
    } catch {
      // toast แสดงใน provider แล้ว
    } finally {
      setSaving(false);
    }
  }

  const segBase: React.CSSProperties = {
    flex: 1,
    padding: 11,
    border: "none",
    borderRadius: 12,
    fontWeight: 600,
    fontSize: 14,
    transition: ".15s",
  };

  return (
    <div className="fade-up">
      <div style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>
        เพิ่มรายการ
      </div>

      {/* type toggle */}
      <div
        style={{
          display: "flex",
          gap: 6,
          padding: 5,
          background: "#EEF1F5",
          borderRadius: 15,
          marginBottom: 18,
        }}
      >
        <button
          onClick={() => switchType("expense")}
          style={{
            ...segBase,
            background: type === "expense" ? "#fff" : "transparent",
            color: type === "expense" ? "var(--expense)" : "var(--muted)",
            boxShadow:
              type === "expense" ? "0 2px 7px rgba(0,0,0,.08)" : "none",
          }}
        >
          รายจ่าย
        </button>
        <button
          onClick={() => switchType("income")}
          style={{
            ...segBase,
            background: type === "income" ? "#fff" : "transparent",
            color: type === "income" ? ACCENT : "var(--muted)",
            boxShadow: type === "income" ? "0 2px 7px rgba(0,0,0,.08)" : "none",
          }}
        >
          รายรับ
        </button>
      </div>

      {/* amount */}
      <div style={{ textAlign: "center", marginBottom: 20 }}>
        <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 4 }}>
          จำนวนเงิน (บาท)
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
          }}
        >
          <span style={{ fontSize: 30, color: "#C2CAD6", fontWeight: 300 }}>
            ฿
          </span>
          <input
            value={amount}
            onChange={(e) => setAmount(sanitizeAmount(e.target.value))}
            placeholder="0"
            inputMode="decimal"
            autoFocus
            style={{
              width: 200,
              border: "none",
              background: "none",
              textAlign: "center",
              fontFamily: "Prompt",
              fontWeight: 600,
              fontSize: 42,
              color: "var(--ink)",
              outline: "none",
            }}
          />
        </div>
        <div
          style={{
            height: 2,
            width: 210,
            margin: "2px auto 0",
            background:
              "linear-gradient(90deg,transparent,#E0E4EA,transparent)",
          }}
        />
      </div>

      {/* category */}
      <div
        style={{
          fontSize: 13,
          fontWeight: 500,
          color: "var(--ink-2)",
          marginBottom: 10,
        }}
      >
        หมวดหมู่
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3,1fr)",
          gap: 9,
          marginBottom: 18,
        }}
      >
        {cats.map((name) => {
          const meta = categoryMeta(name);
          const on = category === name;
          return (
            <button
              key={name}
              onClick={() => setCategory(name)}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 6,
                padding: "12px 6px",
                borderRadius: 15,
                background: on ? rgba(meta.color, 0.1) : "#fff",
                border: `2px solid ${on ? meta.color : "#EAEDF2"}`,
                transition: ".15s",
              }}
            >
              <span style={{ fontSize: 22 }}>{meta.emoji}</span>
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 500,
                  color: on ? meta.color : "#5B6472",
                }}
              >
                {name}
              </span>
            </button>
          );
        })}
      </div>

      {/* note */}
      <div
        style={{
          fontSize: 13,
          fontWeight: 500,
          color: "var(--ink-2)",
          marginBottom: 8,
        }}
      >
        รายละเอียด
      </div>
      <input
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="เช่น กาแฟร้านโปรด"
        className="text-input"
        style={{ marginBottom: 14 }}
      />

      {/* date */}
      <div
        style={{
          fontSize: 13,
          fontWeight: 500,
          color: "var(--ink-2)",
          marginBottom: 8,
        }}
      >
        วันที่
      </div>
      <input
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        className="text-input"
        style={{ marginBottom: 22 }}
      />

      {/* save */}
      <button className="btn-primary" onClick={onSave} disabled={saving}>
        {saving ? "กำลังบันทึก…" : "💾 บันทึกลง Google Sheet"}
      </button>
    </div>
  );
}
