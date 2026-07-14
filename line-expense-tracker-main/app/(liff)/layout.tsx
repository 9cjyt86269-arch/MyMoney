import AppHeader from "@/components/AppHeader";
import BottomNav from "@/components/BottomNav";
import Toast from "@/components/Toast";
import DemoBanner from "@/components/DemoBanner";
import ErrorBanner from "@/components/ErrorBanner";

export default function LiffLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="app-frame">
      <AppHeader />
      <DemoBanner />
      <ErrorBanner />
      <main className="screen scl">{children}</main>
      <BottomNav />
      <Toast />
    </div>
  );
}
