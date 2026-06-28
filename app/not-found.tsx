import Link from "next/link";
import { Compass, SearchX } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { StateBoundary } from "@/components/layout/state-boundary";

export default function NotFound() {
  return (
    <AppShell>
      <StateBoundary
        actions={
          <>
          <Link className="primary-action" href="/events">
            <Compass size={16} />
            浏览事件
          </Link>
          <Link className="text-link" href="/">
            回到首页
          </Link>
          </>
        }
        icon={<SearchX size={24} />}
        kicker="没有找到这个页面"
        title="这个入口暂时无法访问。"
      >
        页面可能尚未公开、已经移动，或链接地址不正确。你可以回到事件列表继续查看正在形成的群体预期。
      </StateBoundary>
    </AppShell>
  );
}
