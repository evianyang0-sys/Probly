import Image from "next/image";
import Link from "next/link";
import { Layers3, Medal } from "lucide-react";
import type { CategoryLeaderboard as CategoryLeaderboardGroup } from "@/lib/types";

export function CategoryLeaderboard({
  categories
}: {
  categories: CategoryLeaderboardGroup[];
}) {
  if (categories.length === 0) {
    return null;
  }

  return (
    <section className="category-leaderboard">
      <div className="category-leaderboard-heading">
        <div>
          <p className="section-kicker">分类能力榜</p>
          <h2>不同领域里，谁的判断更稳定？</h2>
        </div>
        <span>
          <Layers3 size={16} />
          {categories.length} 个领域
        </span>
      </div>
      <div className="category-leaderboard-grid">
        {categories.map((category) => (
          <article className="category-rank-card surface-card" key={category.key}>
            <div className="category-rank-card-heading">
              <div>
                <span>{category.label}</span>
                <strong>{category.totalPredictions} 条预测</strong>
              </div>
              <small>{category.totalResolvedPredictions} 条已验证</small>
            </div>
            <div className="category-rank-list">
              {category.leaders.map((leader) => (
                <Link className="category-rank-row" href={`/users/${leader.handle}`} key={leader.handle}>
                  <span className={`category-rank-number category-rank-${leader.rank}`}>{leader.rank}</span>
                  <Image alt="" height={34} src={leader.avatar} unoptimized width={34} />
                  <div>
                    <strong>{leader.name}</strong>
                    <small>{leader.badge} · 已验证 {leader.resolvedPredictionCount}</small>
                  </div>
                  <span className="category-rank-score">
                    <Medal size={13} />
                    {leader.abilityRating}
                  </span>
                </Link>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
