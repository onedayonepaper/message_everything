import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Message Everything - AI 뉴스 & 일정 관리",
  description: "AI 관련 뉴스, 일정, To-Do를 한 곳에서 관리하세요",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="antialiased">{children}</body>
    </html>
  );
}
