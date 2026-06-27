import Image from "next/image";
import Link from "next/link";
import { Award, BadgeCheck, ChartNoAxesCombined, CircleCheckBig, Star, Trophy } from "lucide-react";
import { ProbabilityBar, ProbabilityRing } from "@/components/ui/probability-visuals";
import { futureEvents } from "@/lib/mock-data";
import type { ProfileUser } from "@/lib/types";

const recentPredictions = [
  { event: futureEvents[0], choice: "Yes", confidence: 82, result: "等待验证" },
  { event: futureEvents[4], choice: "Yes", confidence: 74, result: "等待验证" },
  { event: futureEvents[6], choice: "No", confidence: 66, result: "已验证" }
];

export function UserProfile({ user }: { user: ProfileUser }) {
  return (
    <div className="profile-page">
      <section className="profile-header surface-card">
        <div className="profile-identity">
          <div className="profile-avatar-wrap">
            <Image alt={user.name} height={92} priority src={user.avatar} unoptimized width={92} />
            <span className="verified-avatar">
              <BadgeCheck size={15} />
            </span>
          </div>
          <div>
            <div className="profile-name-row">
              <h1>{user.name}</h1>
              <span className="status-chip status-verified">已认证</span>
            </div>
            <p>@{user.handle} · {user.reputation}</p>
            <div className="profile-specialties">
              {user.specialties.map((specialty) => (
                <span key={specialty}>{specialty}</span>
              ))}
            </div>
          </div>
        </div>
        <div className="profile-rating">
          <span>能力评分</span>
          <strong>{user.abilityRating}</strong>
          <p>全站排名 # {user.rank}</p>
        </div>
      </section>

      <section className="profile-stats-grid">
        <div className="profile-stat surface-card">
          <span>预测准确率</span>
          <strong>{user.accuracy}%</strong>
          <ProbabilityBar yesProbability={user.accuracy} />
        </div>
        <div className="profile-stat surface-card">
          <span>预测次数</span>
          <strong>{user.predictionCount}</strong>
          <small>跨 7 个关注领域</small>
        </div>
        <div className="profile-stat surface-card">
          <span>代表性判断</span>
          <strong>18</strong>
          <small>被社区标记为高质量</small>
        </div>
        <div className="profile-stat surface-card">
          <span>连续命中</span>
          <strong>9</strong>
          <small>最近一次验证更新</small>
        </div>
      </section>

      <section className="profile-content-grid">
        <div className="profile-history surface-card">
          <div className="card-section-heading">
            <div>
              <p className="section-kicker">预测记录</p>
              <h2>近期判断</h2>
            </div>
            <Link className="text-link" href="/events">
              浏览事件
            </Link>
          </div>
          <div className="profile-list">
            {recentPredictions.map((prediction) => (
              <Link className="profile-prediction" href={`/events/${prediction.event.id}`} key={prediction.event.id}>
                <span className="prediction-result-mark">
                  {prediction.result === "已验证" ? <CircleCheckBig size={18} /> : <ChartNoAxesCombined size={18} />}
                </span>
                <div>
                  <strong>{prediction.event.title}</strong>
                  <span>{prediction.event.categoryLabel} · {prediction.result}</span>
                </div>
                <div className="profile-prediction-choice">
                  <strong>{prediction.choice}</strong>
                  <span>{prediction.confidence} 信心点数</span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <aside className="profile-insight surface-card">
          <div className="card-section-heading">
            <div>
              <p className="section-kicker">判断画像</p>
              <h2>领域优势</h2>
            </div>
            <Trophy size={19} />
          </div>
          <div className="profile-ring-layout">
            <ProbabilityRing yesProbability={68} />
            <div>
              <span>科技事件准确率</span>
              <strong>72%</strong>
              <p>高于全站平均表现</p>
            </div>
          </div>
          <div className="badge-list">
            {user.badges.map((badge) => (
              <span key={badge}>
                <Star size={13} />
                {badge}
              </span>
            ))}
          </div>
          <div className="profile-insight-note">
            <Award size={17} />
            这位用户更擅长在科技与天气事件中提前形成稳定判断。
          </div>
        </aside>
      </section>
    </div>
  );
}
