import Link from "next/link";
import { Compass, SearchX } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { StateBoundary } from "@/components/layout/state-boundary";

export default function EventNotFound() {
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
        kicker="事件不存在或未公开"
        title="这条未来事件暂时无法查看。"
      >
        它可能仍是草稿、已经移除，或链接地址不正确。你可以回到事件列表，继续查看正在形成的群体预期。
      </StateBoundary>
    </AppShell>
  );
}
