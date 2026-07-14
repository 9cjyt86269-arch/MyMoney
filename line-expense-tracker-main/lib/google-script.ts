import type { NewTransaction, Transaction } from "./types";
import { DEMO_TRANSACTIONS } from "./demo-data";

const SCRIPT_URL = process.env.NEXT_PUBLIC_GOOGLE_SCRIPT_URL || "";
const API_TOKEN = process.env.NEXT_PUBLIC_API_TOKEN || "";
const REQUEST_TIMEOUT_MS = 12000;

/** มีการตั้งค่า Apps Script URL ไหม (ถ้าไม่มี = demo mode) */
export function sheetConfigured(): boolean {
  return SCRIPT_URL.trim().length > 0;
}

/**
 * demo mode เก็บข้อมูลไว้ใน memory ของ session นี้
 * (refresh แล้วกลับมาเป็นชุดตัวอย่างเหมือนเดิม)
 */
let demoStore: Transaction[] = [...DEMO_TRANSACTIONS];

function parseJson(text: string): any {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/** fetch ที่มี timeout กันแอปค้างหน้า "กำลังโหลด…" เมื่อ Apps Script ช้า/ล่ม */
async function fetchWithTimeout(
  input: string,
  init: RequestInit = {},
  ms = REQUEST_TIMEOUT_MS
): Promise<Response> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(input, { ...init, signal: ctrl.signal });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new Error("เชื่อมต่อ Google Sheet ช้าเกินไป (timeout)");
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

/** เรียก Apps Script ด้วย text/plain (เลี่ยง CORS preflight + ไม่ส่ง token ผ่าน URL) */
async function callScript(payload: Record<string, unknown>): Promise<any> {
  const res = await fetchWithTimeout(SCRIPT_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ token: API_TOKEN || undefined, ...payload }),
  });
  if (!res.ok) throw new Error(`Apps Script HTTP ${res.status}`);
  const data = parseJson(await res.text());
  if (data && data.ok === false) {
    throw new Error(`Apps Script: ${data.error || "error"}`);
  }
  return data;
}

/** แปลง row ดิบ -> Transaction; ทิ้งแถวที่ไม่มีวันที่หรือจำนวนเงินไม่ใช่ตัวเลขบวก */
function normalize(rows: any[]): Transaction[] {
  const out: Transaction[] = [];
  rows.forEach((r, i) => {
    if (!r || !r.date) return;
    const amount = Number(r.amount);
    if (!Number.isFinite(amount) || amount <= 0) return;
    out.push({
      id: r.id ?? `row_${i + 1}`,
      type: r.type === "income" ? "income" : "expense",
      amount,
      category: String(r.category ?? ""),
      note: String(r.note ?? ""),
      date: String(r.date).slice(0, 10),
    });
  });
  return out;
}

/** ดึงรายการทั้งหมดจาก Google Sheet (หรือ demo store) */
export async function fetchTransactions(userId?: string): Promise<Transaction[]> {
  if (!sheetConfigured()) {
    return [...demoStore];
  }
  const data = await callScript({ action: "list", userId });
  const rows = Array.isArray(data) ? data : data?.transactions ?? [];
  return normalize(rows);
}

/** บันทึกรายการใหม่ลง Google Sheet (หรือ demo store) คืน Transaction ที่บันทึกแล้ว */
export async function addTransaction(
  txn: NewTransaction,
  userId?: string
): Promise<Transaction> {
  if (!sheetConfigured()) {
    const created: Transaction = { id: `demo_${Date.now()}`, ...txn };
    demoStore = [created, ...demoStore];
    return created;
  }

  const data = await callScript({ action: "add", userId, ...txn });
  const saved = normalize([data?.transaction ?? data].filter(Boolean))[0];
  // id 'local_' = เซิร์ฟเวอร์ไม่คืน id ที่ใช้ได้ -> provider จะ refresh เพื่อ reconcile
  return saved ?? { id: `local_${Date.now()}`, ...txn };
}
