import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ProblyStateProvider } from "@/components/state/probly-state-provider";
import { getInitialProblyState } from "@/lib/probly-data";
import { getCurrentUser } from "@/lib/user-auth";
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
  const currentUser = await getCurrentUser();
  const initialState = await getInitialProblyState(currentUser);

  return (
    <html lang="zh-CN">
      <body>
        <ProblyStateProvider initialState={initialState}>
          {children}
        </ProblyStateProvider>
      </body>
    </html>
  );
}
