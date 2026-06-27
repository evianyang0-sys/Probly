import { AppShell } from "@/components/layout/app-shell";
import { LeaderboardTable } from "@/components/leaderboard/leaderboard-table";
import { leaderboardUsers } from "@/lib/mock-data";

export default function LeaderboardPage() {
  return (
    <AppShell>
      <section className="page-heading leaderboard-heading">
        <div>
          <p className="eyebrow">预测能力榜</p>
          <h1>长期判断，留下清晰的轨迹。</h1>
          <p>能力评分综合长期表现、领域稳定度与代表性预测计算。</p>
        </div>
        <div className="heading-note">
          <span className="live-dot" />
          本周更新
        </div>
      </section>
      <LeaderboardTable users={leaderboardUsers} />
    </AppShell>
  );
}
