import Image from "next/image";
import Link from "next/link";
import { Award, BadgeCheck, ChartNoAxesCombined, CircleCheckBig, Star, Trophy } from "lucide-react";
import { ProbabilityBar, ProbabilityRing } from "@/components/ui/probability-visuals";
import type { ProfilePrediction, ProfileUser } from "@/lib/types";

function formatChoice(choice: ProfilePrediction["choice"]) {
  return choice === "yes" ? "Yes" : "No";
}

function ResultIcon({ result }: { result: string }) {
  return result === "预期被验证" ? <CircleCheckBig size={18} /> : <ChartNoAxesCombined size={18} />;
}

export function UserProfile({
  representativePredictions,
  user
}: {
  representativePredictions: ProfilePrediction[];
  user: ProfileUser;
}) {
  const specialties = user.specialties.length > 0 ? user.specialties : ["综合"];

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
              {specialties.map((specialty) => (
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
          <small>已验证 {user.resolvedPredictionCount} 条</small>
        </div>
        <div className="profile-stat surface-card">
          <span>代表性判断</span>
          <strong>{user.representativeCount}</strong>
          <small>少数派命中与高难度事件</small>
        </div>
        <div className="profile-stat surface-card">
          <span>连续命中</span>
          <strong>{user.streak}</strong>
          <small>按最近已验证事件计算</small>
        </div>
      </section>

      <section className="profile-content-grid">
        <div className="profile-history surface-card">
          <div className="card-section-heading">
            <div>
              <p className="section-kicker">代表性预测</p>
              <h2>最能体现判断力的记录</h2>
            </div>
            <Link className="text-link" href="/events">
              浏览事件
            </Link>
          </div>
          <div className="profile-list">
            {representativePredictions.map((prediction) => (
              <Link className="profile-prediction" href={`/events/${prediction.eventId}`} key={prediction.id}>
                <span className="prediction-result-mark">
                  <ResultIcon result={prediction.result} />
                </span>
                <div>
                  <strong>{prediction.title}</strong>
                  <span>{prediction.categoryLabel} · {prediction.result}</span>
                  <small>{prediction.signalLabel} · {prediction.signalDetail}</small>
                </div>
                <div className="profile-prediction-choice">
                  <strong>{formatChoice(prediction.choice)}</strong>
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
            <ProbabilityRing yesProbability={user.topCategoryAccuracy} />
            <div>
              <span>{user.topCategoryLabel}事件准确率</span>
              <strong>{user.topCategoryAccuracy}%</strong>
              <p>基于已验证记录计算</p>
            </div>
          </div>
          <div className="profile-signal-grid">
            {user.abilitySignals.map((signal) => (
              <div className={`profile-signal-card profile-signal-${signal.tone}`} key={signal.label}>
                <span>{signal.label}</span>
                <strong>{signal.value}</strong>
                <p>{signal.detail}</p>
              </div>
            ))}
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
            {user.insight}
          </div>
        </aside>
      </section>
    </div>
  );
}
