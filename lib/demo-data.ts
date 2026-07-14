import type { Transaction } from "./types";

/**
 * ข้อมูลตัวอย่าง — ใช้เมื่อยังไม่ได้ตั้งค่า NEXT_PUBLIC_GOOGLE_SCRIPT_URL
 * ชุดเดียวกับ prototype "LINE Money Sheet" เพื่อให้ preview เหมือน design
 */
export const DEMO_TRANSACTIONS: Transaction[] = [
  { id: 1, type: "income", amount: 45000, category: "เงินเดือน", note: "เงินเดือน มิ.ย.", date: "2026-06-01" },
  { id: 2, type: "expense", amount: 7500, category: "ที่พัก", note: "ค่าเช่าห้อง", date: "2026-06-01" },
  { id: 3, type: "expense", amount: 850, category: "บิล", note: "ค่าไฟฟ้า", date: "2026-06-03" },
  { id: 4, type: "expense", amount: 419, category: "บันเทิง", note: "Netflix", date: "2026-06-05" },
  { id: 5, type: "income", amount: 8500, category: "รายได้เสริม", note: "งานออกแบบโลโก้", date: "2026-06-12" },
  { id: 6, type: "expense", amount: 1290, category: "ช้อปปิ้ง", note: "Lazada", date: "2026-06-14" },
  { id: 7, type: "expense", amount: 250, category: "อาหาร", note: "ข้าวเย็น", date: "2026-06-18" },
  { id: 8, type: "expense", amount: 1000, category: "เดินทาง", note: "น้ำมันรถ", date: "2026-06-19" },
  { id: 9, type: "expense", amount: 120, category: "อาหาร", note: "ข้าวกลางวัน", date: "2026-06-20" },
  { id: 10, type: "expense", amount: 65, category: "อาหาร", note: "กาแฟ", date: "2026-06-21" },
  { id: 11, type: "expense", amount: 62, category: "เดินทาง", note: "BTS", date: "2026-06-21" },
];
