import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppProvider } from "./providers";

const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "LINE Money Sheet";

export const metadata: Metadata = {
  title: APP_NAME,
  description: "จดเงินใน LINE · เก็บลง Google Sheet",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#06C755",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="th">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Prompt:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
