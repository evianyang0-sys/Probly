"use client";

import Link from "next/link";
import { AlertTriangle, Compass, RefreshCcw } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { StateBoundary } from "@/components/layout/state-boundary";

export default function EventDetailError({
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
              <Compass size={16} />
              浏览事件
            </Link>
          </>
        }
        icon={<AlertTriangle size={24} />}
        kicker="事件详情暂时不可用"
        meta={error.digest ? `错误标识：${error.digest}` : "错误已被事件页边界捕获"}
        title="这条未来事件没有顺利加载。"
      >
        可能是本地数据读取或页面渲染遇到了异常。你可以重试，或返回事件列表查看其他群体预期。
      </StateBoundary>
    </AppShell>
  );
}
