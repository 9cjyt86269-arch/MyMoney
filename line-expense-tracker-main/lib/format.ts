const MONTHS_SHORT = [
  "ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.",
  "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค.",
];

const MONTHS_FULL = [
  "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
  "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม",
];

/** ชื่อเดือนแบบปลอดภัย (กัน index หลุดช่วง/NaN -> คืน "") */
function monthName(arr: string[], m: number): string {
  return m >= 1 && m <= 12 ? arr[m - 1] : "";
}

/** ฿1,234 (รองรับค่าติดลบ: -฿1,234 ไม่ใช่ ฿-1,234) */
export function formatBaht(n: number): string {
  const rounded = Math.round(n);
  const sign = rounded < 0 ? "-" : "";
  return sign + "฿" + Math.abs(rounded).toLocaleString("en-US");
}

/** +฿1,234 หรือ -฿1,234 ตามประเภท */
export function formatSigned(n: number, type: "income" | "expense"): string {
  return (type === "income" ? "+" : "-") + formatBaht(Math.abs(n));
}

/** YYYY-MM-DD -> "21 มิ.ย." (คืน iso เดิมถ้า parse ไม่ได้) */
export function shortThaiDate(iso: string): string {
  const [, m, d] = String(iso).split("-").map(Number);
  const name = monthName(MONTHS_SHORT, m);
  return name && d ? `${d} ${name}` : String(iso);
}

/** YYYY-MM-DD -> "21 มิถุนายน" (เติม "วันนี้ ·" ถ้าตรงกับ today) */
export function fullThaiDate(iso: string, today: string): string {
  const [, m, d] = String(iso).split("-").map(Number);
  const name = monthName(MONTHS_FULL, m);
  const label = name && d ? `${d} ${name}` : String(iso);
  return iso === today ? `วันนี้ · ${label}` : label;
}

/** YYYY-MM -> "มิถุนายน 2026" (พ.ศ. + 543 ปกติคนไทยใช้ ค.ศ. ในแอปนี้ตาม design) */
export function monthLabel(iso: string): string {
  const [y, m] = String(iso).split("-").map(Number);
  const name = monthName(MONTHS_FULL, m);
  return name && y ? `${name} ${y}` : String(iso);
}

/** YYYY-MM key ของ transaction */
export function monthKey(iso: string): string {
  return iso.slice(0, 7);
}

/** วันนี้ในรูปแบบ YYYY-MM-DD (ตาม local timezone) */
export function todayISO(): string {
  const d = new Date();
  const tz = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return tz.toISOString().slice(0, 10);
}

export function rgba(hex: string, a: number): string {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${a})`;
}
