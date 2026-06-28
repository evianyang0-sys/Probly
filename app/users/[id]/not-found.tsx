import Link from "next/link";
import { Crown, SearchX } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { StateBoundary } from "@/components/layout/state-boundary";

export default function UserNotFound() {
  return (
    <AppShell>
      <StateBoundary
        actions={
          <>
            <Link className="primary-action" href="/leaderboard">
              <Crown size={16} />
              查看排行榜
            </Link>
            <Link className="text-link" href="/">
              回到首页
            </Link>
          </>
        }
        icon={<SearchX size={24} />}
        kicker="没有找到这个观察者"
        title="这个用户主页暂时不可用。"
      >
        用户可能不存在，或当前本地数据还没有收录这个主页。你可以回到排行榜查看已有用户的预测能力轨迹。
      </StateBoundary>
    </AppShell>
  );
}
