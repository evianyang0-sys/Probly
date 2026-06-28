"use client";

import Link from "next/link";
import { AlertTriangle, RefreshCcw } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { StateBoundary } from "@/components/layout/state-boundary";

export default function AdminEventsError({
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
            <Link className="text-link" href="/events">
              回到事件列表
            </Link>
          </>
        }
        icon={<AlertTriangle size={24} />}
        kicker="后台事件管理暂时不可用"
        meta={error.digest ? `错误标识：${error.digest}` : "错误已被后台边界捕获"}
        title="事件管理数据没有顺利加载。"
      >
        可能是本地数据库读取或管理表单渲染遇到了异常。你可以重试，或先回到前台事件列表确认公开事件状态。
      </StateBoundary>
    </AppShell>
  );
}
