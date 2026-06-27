import type { Metadata } from "next";
import type { ReactNode } from "react";
import { MockProblyProvider } from "@/components/state/mock-probly-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Probly | 群体预期信息平台",
  description: "看见社区如何判断未来。"
};

export default function RootLayout({
  children
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body><MockProblyProvider>{children}</MockProblyProvider></body>
    </html>
  );
}
