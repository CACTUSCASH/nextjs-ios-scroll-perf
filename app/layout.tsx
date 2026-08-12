import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Next.js iOS Scroll-Perf Case Study",
  description:
    "Three scroll-jank bugs fixed on a production Next.js 15 site running a fixed WebGL background on iOS Safari.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
