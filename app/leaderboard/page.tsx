import { AppShell } from "@/components/layout/app-shell";
import { CategoryLeaderboard } from "@/components/leaderboard/category-leaderboard";
import { LeaderboardTable } from "@/components/leaderboard/leaderboard-table";
import { getLeaderboardData } from "@/lib/leaderboard-data";

export const dynamic = "force-dynamic";

export default async function LeaderboardPage() {
  const { categoryLeaderboards, users, totalVerifiedPredictions } = await getLeaderboardData();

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
          数据库当前汇总
        </div>
      </section>
      <LeaderboardTable totalVerifiedPredictions={totalVerifiedPredictions} users={users} />
      <CategoryLeaderboard categories={categoryLeaderboards} />
    </AppShell>
  );
}
