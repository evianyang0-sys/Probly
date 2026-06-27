import type { Metadata } from "next";
import type { ReactNode } from "react";
import { MockProblyProvider } from "@/components/state/mock-probly-provider";
import { getInitialProblyState } from "@/lib/probly-data";
import "./globals.css";

export const metadata: Metadata = {
  title: "Probly | 群体预期信息平台",
  description: "看见社区如何判断未来。"
};

export default async function RootLayout({
  children
}: Readonly<{
  children: ReactNode;
}>) {
  const initialState = await getInitialProblyState();

  return (
    <html lang="zh-CN">
      <body><MockProblyProvider initialState={initialState}>{children}</MockProblyProvider></body>
    </html>
  );
}
