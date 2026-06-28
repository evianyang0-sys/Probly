"use client";

import Link from "next/link";
import { AlertTriangle, Crown, RefreshCcw } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { StateBoundary } from "@/components/layout/state-boundary";

export default function UserProfileError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <AppShell>
      <StateBoundary
        actions={
          <>
            <button className="primary-action" onClick={reset} type="button">
              <RefreshCcw size={16} />
              重新加载
            </button>
            <Link className="text-link" href="/leaderboard">
              <Crown size={16} />
              查看排行榜
            </Link>
          </>
        }
        icon={<AlertTriangle size={24} />}
        kicker="用户主页暂时不可用"
        meta={error.digest ? `错误标识：${error.digest}` : "错误已被用户页边界捕获"}
        title="这个观察者主页没有顺利加载。"
      >
        可能是预测记录或排行榜数据读取遇到了异常。你可以重试，或先回到排行榜查看其他用户。
      </StateBoundary>
    </AppShell>
  );
}
