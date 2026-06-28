"use client";

import { AlertTriangle, RefreshCcw } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { StateBoundary } from "@/components/layout/state-boundary";

export default function Error({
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
          <button className="primary-action" onClick={reset} type="button">
            <RefreshCcw size={16} />
            重新加载
          </button>
        }
        icon={<AlertTriangle size={24} />}
        kicker="页面暂时不可用"
        meta={error.digest ? `错误标识：${error.digest}` : "错误已被边界捕获"}
        title="这条预期信号没有顺利加载。"
      >
        可能是本地数据读取或页面渲染遇到了异常。你可以重试，或回到首页继续查看其他未来事件。
      </StateBoundary>
    </AppShell>
  );
}
