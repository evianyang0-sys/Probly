import Image from "next/image";
import Link from "next/link";
import { Award, Crown, Flame, Medal, Sparkles } from "lucide-react";
import type { LeaderboardUser } from "@/lib/types";

function RankIcon({ rank }: { rank: number }) {
  if (rank === 1) {
    return <Crown size={18} />;
  }
  if (rank === 2) {
    return <Medal size={18} />;
  }
  if (rank === 3) {
    return <Award size={18} />;
  }
  return <span>{rank}</span>;
}

export function LeaderboardTable({
  users,
  totalVerifiedPredictions
}: {
  users: LeaderboardUser[];
  totalVerifiedPredictions: number;
}) {
  return (
    <section className="leaderboard-card surface-card">
      <div className="leaderboard-banner">
        <div>
          <span className="section-kicker">本周焦点</span>
          <h2>谁在更早看见信号？</h2>
        </div>
        <div className="leaderboard-banner-stat">
          <Sparkles size={18} />
          <span>{totalVerifiedPredictions.toLocaleString()} 个已验证判断</span>
        </div>
      </div>
      <div className="leaderboard-table-wrap">
        <table className="leaderboard-table">
          <thead>
            <tr>
              <th>排名</th>
              <th>用户</th>
              <th>能力评分</th>
              <th>预测准确率</th>
              <th>预测次数</th>
              <th>连续命中</th>
              <th>擅长领域</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.handle}>
                <td>
                  <span className={`rank-mark rank-mark-${user.rank}`}>
                    <RankIcon rank={user.rank} />
                  </span>
                </td>
                <td>
                  <Link className="leader-user" href={`/users/${user.handle}`}>
                    <Image alt="" height={42} src={user.avatar} unoptimized width={42} />
                    <span>
                      <strong>{user.name}</strong>
                      <small>{user.badge}</small>
                    </span>
                  </Link>
                </td>
                <td className="leader-metric-cell">
                  <strong className="rating-value">{user.abilityRating}</strong>
                  <small>{user.representativeCount} 个代表性判断</small>
                </td>
                <td className="leader-metric-cell">
                  <strong>{user.accuracy}%</strong>
                  <small>已验证 {user.resolvedPredictionCount}</small>
                </td>
                <td className="leader-metric-cell">
                  <strong>{user.predictionCount}</strong>
                  <small>{user.badge}</small>
                </td>
                <td>
                  <span className="streak-value">
                    <Flame size={15} /> {user.streak}
                  </span>
                </td>
                <td>{user.specialty}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="table-note">能力评分综合预测结果、提前量、事件难度、信心强度、领域覆盖和长期稳定性；页面不展示单次评分细节。</p>
    </section>
  );
}
