import type { Transaction } from "./types";
import { categoryMeta } from "./categories";
import { fullThaiDate, monthKey } from "./format";

export interface Totals {
  income: number;
  expense: number;
  net: number;
  /** อัตราการออม % (net / income) */
  rate: number;
}

export interface CategoryStat {
  name: string;
  emoji: string;
  color: string;
  total: number;
  /** สัดส่วนเทียบรายจ่ายรวม (0-100) */
  pct: number;
}

export interface DateGroup {
  date: string;
  label: string;
  items: Transaction[];
}

/**
 * ดึงส่วนตัวเลขจาก id เพื่อใช้เรียงลำดับ
 * รองรับทั้ง id แบบ number (demo) และ string 'tx_1718900000000' (Apps Script)
 */
function idOrder(id: string | number): number {
  if (typeof id === "number") return id;
  const digits = String(id).replace(/\D/g, "");
  return digits ? Number(digits) : 0;
}

/** เรียงรายการใหม่ -> เก่า (วันเดียวกันใช้ id มากก่อน) */
export function sortByDateDesc(txns: Transaction[]): Transaction[] {
  return txns.slice().sort((a, b) => {
    if (a.date < b.date) return 1;
    if (a.date > b.date) return -1;
    return idOrder(b.id) - idOrder(a.id);
  });
}

export function filterByMonth(txns: Transaction[], ym: string): Transaction[] {
  return txns.filter((t) => monthKey(t.date) === ym);
}

export function computeTotals(txns: Transaction[]): Totals {
  let income = 0;
  let expense = 0;
  for (const t of txns) {
    if (t.type === "income") income += t.amount;
    else expense += t.amount;
  }
  const net = income - expense;
  // อัตราการออม ไม่ให้ติดลบ (เดือนที่ใช้เกินรายรับ = ออม 0%)
  const rate = income > 0 ? Math.max(0, Math.round((net / income) * 100)) : 0;
  return { income, expense, net, rate };
}

/** สรุปรายจ่ายแยกหมวด เรียงจากมากไปน้อย */
export function expenseByCategory(txns: Transaction[]): CategoryStat[] {
  const totalExpense = txns
    .filter((t) => t.type === "expense")
    .reduce((s, t) => s + t.amount, 0);

  const map = new Map<string, number>();
  for (const t of txns) {
    if (t.type !== "expense") continue;
    map.set(t.category, (map.get(t.category) ?? 0) + t.amount);
  }

  return [...map.entries()]
    .map(([name, total]) => {
      const meta = categoryMeta(name);
      return {
        name,
        emoji: meta.emoji,
        color: meta.color,
        total,
        pct: totalExpense > 0 ? (total / totalExpense) * 100 : 0,
      };
    })
    .sort((a, b) => b.total - a.total);
}

/** จัดกลุ่มรายการตามวัน (เรียงวันใหม่ก่อน) */
export function groupByDate(txns: Transaction[], today: string): DateGroup[] {
  const sorted = sortByDateDesc(txns);
  const groups: DateGroup[] = [];
  const index = new Map<string, DateGroup>();
  for (const t of sorted) {
    let g = index.get(t.date);
    if (!g) {
      g = { date: t.date, label: fullThaiDate(t.date, today), items: [] };
      index.set(t.date, g);
      groups.push(g);
    }
    g.items.push(t);
  }
  return groups;
}

/** สร้าง conic-gradient สำหรับ donut chart จากสัดส่วนหมวด */
export function donutGradient(stats: CategoryStat[]): string {
  if (stats.length === 0) return "conic-gradient(#E6E9EF 0deg 360deg)";
  let acc = 0;
  const segs = stats.map((c) => {
    const start = acc;
    acc += c.pct * 3.6;
    return `${c.color} ${start}deg ${acc}deg`;
  });
  return `conic-gradient(${segs.join(",")})`;
}
