import type { LiffProfile } from "./types";

const LIFF_ID = process.env.NEXT_PUBLIC_LIFF_ID || "";

let initPromise: Promise<boolean> | null = null;

/** มี LIFF ID ตั้งค่าไว้ไหม (ถ้าไม่มี = demo mode) */
export function liffConfigured(): boolean {
  return LIFF_ID.trim().length > 0;
}

/**
 * init LIFF ครั้งเดียว (idempotent). คืน true ถ้าพร้อมใช้งานในแอป LINE จริง
 * ถ้าไม่มี LIFF_ID หรือ init พลาด -> คืน false แล้วแอปจะรันแบบ demo
 */
export async function initLiff(): Promise<boolean> {
  if (!liffConfigured()) return false;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    try {
      const liff = (await import("@line/liff")).default;
      await liff.init({ liffId: LIFF_ID });
      if (!liff.isLoggedIn()) {
        // ใน external browser จะ redirect ไป LINE Login
        liff.login();
        return false;
      }
      return true;
    } catch (err) {
      console.warn("[liff] init failed, fallback to demo mode:", err);
      return false;
    }
  })();

  return initPromise;
}

/** ดึงโปรไฟล์ผู้ใช้จาก LINE (คืน null ถ้า demo mode) */
export async function getLiffProfile(): Promise<LiffProfile | null> {
  if (!liffConfigured()) return null;
  try {
    const ready = await initLiff();
    if (!ready) return null;
    const liff = (await import("@line/liff")).default;
    const p = await liff.getProfile();
    return {
      userId: p.userId,
      displayName: p.displayName,
      pictureUrl: p.pictureUrl,
    };
  } catch (err) {
    console.warn("[liff] getProfile failed:", err);
    return null;
  }
}

/** ปิดหน้าต่าง LIFF (ใช้ใน LINE เท่านั้น) */
export async function closeLiff(): Promise<void> {
  if (!liffConfigured()) return;
  try {
    const liff = (await import("@line/liff")).default;
    if (liff.isInClient()) liff.closeWindow();
  } catch {
    /* noop */
  }
}
