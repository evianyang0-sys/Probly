"use client";

import { AlertTriangle, RefreshCcw } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";

export default function Error({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <AppShell>
      <section className="state-boundary surface-card">
        <span className="state-boundary-icon">
          <AlertTriangle size={24} />
        </span>
        <p className="section-kicker">页面暂时不可用</p>
        <h1>这条预期信号没有顺利加载。</h1>
        <p>
          可能是本地数据读取或页面渲染遇到了异常。你可以重试，或回到首页继续查看其他未来事件。
        </p>
        <div className="state-boundary-actions">
          <button className="primary-action" onClick={reset} type="button">
            <RefreshCcw size={16} />
            重新加载
          </button>
          <span>{error.digest ? `错误标识：${error.digest}` : "错误已被边界捕获"}</span>
        </div>
      </section>
    </AppShell>
  );
}
