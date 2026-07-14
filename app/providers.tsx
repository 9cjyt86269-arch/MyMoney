"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { LiffProfile, NewTransaction, Transaction } from "@/lib/types";
import { fetchTransactions, addTransaction, sheetConfigured } from "@/lib/google-script";
import { getLiffProfile, liffConfigured } from "@/lib/liff";

interface ToastState {
  type: "ok" | "err";
  msg: string;
}

interface AppContextValue {
  ready: boolean;
  loading: boolean;
  error: string | null;
  profile: LiffProfile | null;
  /** ชื่อที่แสดง (LINE displayName หรือ default จาก demo) */
  userName: string;
  transactions: Transaction[];
  demoMode: boolean;
  liveProfile: boolean;
  toast: ToastState | null;
  showToast: (t: ToastState) => void;
  refresh: () => Promise<void>;
  saveTransaction: (txn: NewTransaction) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

const DEFAULT_NAME = "หนึ่ง";

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState<LiffProfile | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const seqRef = useRef(0);

  const demoMode = !sheetConfigured();
  const liveProfile = liffConfigured();

  const showToast = useCallback((t: ToastState) => {
    setToast(t);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2400);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const txns = await fetchTransactions(profile?.userId);
      setTransactions(txns);
      setError(null);
    } catch (err) {
      console.error(err);
      setError("โหลดข้อมูลจาก Google Sheet ไม่สำเร็จ");
    }
  }, [profile?.userId]);

  // bootstrap: LIFF profile + first load
  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      const p = await getLiffProfile();
      if (!active) return;
      setProfile(p);
      try {
        const txns = await fetchTransactions(p?.userId);
        if (active) setTransactions(txns);
      } catch (err) {
        console.error(err);
        if (active) setError("โหลดข้อมูลจาก Google Sheet ไม่สำเร็จ");
      } finally {
        if (active) {
          setLoading(false);
          setReady(true);
        }
      }
    })();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveTransaction = useCallback(
    async (txn: NewTransaction) => {
      // optimistic update — id ชั่วคราวที่ไม่ชนกันแม้บันทึกถี่ใน ms เดียว
      const tempId = `tmp_${Date.now()}_${++seqRef.current}`;
      const optimistic: Transaction = { id: tempId, ...txn };
      setTransactions((prev) => [optimistic, ...prev]);
      try {
        const saved = await addTransaction(txn, profile?.userId);
        setTransactions((prev) =>
          prev.map((t) => (t.id === tempId ? saved : t))
        );
        showToast({ type: "ok", msg: "บันทึกลง Google Sheet แล้ว ✅" });
        // เซิร์ฟเวอร์ไม่คืน id จริง -> ดึงใหม่เพื่อ reconcile กันรายการซ้ำตอน refetch
        if (String(saved.id).startsWith("local_")) void refresh();
      } catch (err) {
        console.error(err);
        setTransactions((prev) => prev.filter((t) => t.id !== tempId));
        showToast({ type: "err", msg: "บันทึกไม่สำเร็จ ลองใหม่อีกครั้ง 🙏" });
        throw err;
      }
    },
    [profile?.userId, showToast, refresh]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      ready,
      loading,
      error,
      profile,
      userName: profile?.displayName || DEFAULT_NAME,
      transactions,
      demoMode,
      liveProfile,
      toast,
      showToast,
      refresh,
      saveTransaction,
    }),
    [ready, loading, error, profile, transactions, demoMode, liveProfile, toast, showToast, refresh, saveTransaction]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
