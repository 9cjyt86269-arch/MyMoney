"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { rgba } from "@/lib/format";

const ACCENT = "#06C755";

interface Tab {
  href: string;
  emoji: string;
  label: string;
}

const LEFT: Tab[] = [
  { href: "/", emoji: "🏠", label: "หน้าหลัก" },
  { href: "/history", emoji: "🧾", label: "ประวัติ" },
];
const RIGHT: Tab[] = [
  { href: "/web", emoji: "📊", label: "รายงาน" },
  { href: "/settings", emoji: "⚙️", label: "ตั้งค่า" },
];

function NavButton({ tab, active }: { tab: Tab; active: boolean }) {
  return (
    <Link
      href={tab.href}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 3,
        flex: 1,
        fontSize: 11,
        fontWeight: 500,
        color: active ? ACCENT : "#A2AAB6",
        transition: ".15s",
      }}
    >
      <span style={{ fontSize: 19 }}>{tab.emoji}</span>
      {tab.label}
    </Link>
  );
}

export default function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <nav
      style={{
        flex: "none",
        position: "sticky",
        bottom: 0,
        display: "flex",
        alignItems: "flex-end",
        background: "#fff",
        borderTop: "1px solid #EEF1F5",
        padding: "10px 14px max(22px, env(safe-area-inset-bottom))",
        zIndex: 10,
      }}
    >
      {LEFT.map((t) => (
        <NavButton key={t.href} tab={t} active={pathname === t.href} />
      ))}

      <div style={{ flex: 1, display: "flex", justifyContent: "center" }}>
        <button
          aria-label="เพิ่มรายการ"
          onClick={() => router.push("/add")}
          style={{
            width: 54,
            height: 54,
            borderRadius: "50%",
            border: "none",
            color: "#fff",
            fontSize: 26,
            fontWeight: 300,
            marginTop: -26,
            background: ACCENT,
            boxShadow: `0 8px 20px ${rgba(ACCENT, 0.45)}`,
          }}
        >
          ＋
        </button>
      </div>

      {RIGHT.map((t) => (
        <NavButton key={t.href} tab={t} active={pathname === t.href} />
      ))}
    </nav>
  );
}
