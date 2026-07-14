import type { CategoryMeta, TxnType } from "./types";

/**
 * หมวดหมู่ + อีโมจิ + สี — ตรงกับ design "LINE Money Sheet"
 * ใช้ร่วมกันทั้ง LIFF app และ Web Dashboard
 */
export const CATEGORIES: Record<string, CategoryMeta> = {
  อาหาร: { name: "อาหาร", emoji: "🍜", color: "#FF6B6B" },
  เดินทาง: { name: "เดินทาง", emoji: "🚌", color: "#4D96FF" },
  ที่พัก: { name: "ที่พัก", emoji: "🏠", color: "#9B72FF" },
  บิล: { name: "บิล", emoji: "⚡", color: "#FFB020" },
  ช้อปปิ้ง: { name: "ช้อปปิ้ง", emoji: "🛍️", color: "#FF7AC6" },
  บันเทิง: { name: "บันเทิง", emoji: "🎬", color: "#5C7CFA" },
  เงินเดือน: { name: "เงินเดือน", emoji: "💼", color: "#06C755" },
  รายได้เสริม: { name: "รายได้เสริม", emoji: "🎨", color: "#00B8A3" },
};

export const EXPENSE_CATEGORIES = [
  "อาหาร",
  "เดินทาง",
  "ที่พัก",
  "บิล",
  "ช้อปปิ้ง",
  "บันเทิง",
];

export const INCOME_CATEGORIES = ["เงินเดือน", "รายได้เสริม"];

export function categoriesFor(type: TxnType): string[] {
  return type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
}

export function categoryMeta(name: string): CategoryMeta {
  return CATEGORIES[name] ?? { name, emoji: "💰", color: "#888888" };
}
