import Link from "next/link";
import { Compass, SearchX } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";

export default function NotFound() {
  return (
    <AppShell>
      <section className="state-boundary surface-card">
        <span className="state-boundary-icon">
          <SearchX size={24} />
        </span>
        <p className="section-kicker">没有找到这个页面</p>
        <h1>这条未来事件可能还没有公开。</h1>
        <p>
          草稿事件不会出现在前台；已删除或不存在的页面也会在这里停下。
        </p>
        <div className="state-boundary-actions">
          <Link className="primary-action" href="/events">
            <Compass size={16} />
            浏览事件
          </Link>
          <Link className="text-link" href="/">
            回到首页
          </Link>
        </div>
      </section>
    </AppShell>
  );
}
