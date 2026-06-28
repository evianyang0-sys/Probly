import Link from "next/link";
import { Activity, ArrowRight, CheckCircle2, CircleX, Clock3, Minus, TrendingDown, TrendingUp } from "lucide-react";
import { formatProbability } from "@/lib/community-probability";
import type { MyPredictionGroup, MyPredictionItem, PredictionChoice } from "@/lib/types";

function formatChoice(choice: PredictionChoice) {
  return choice === "yes" ? "Yes" : "No";
}

function formatDelta(change: number) {
  if (change === 0) {
    return "0";
  }

  const prefix = change > 0 ? "+" : "-";
  return prefix + formatProbability(Math.abs(change));
}

function ResultIcon({ tone }: { tone: MyPredictionItem["resultTone"] }) {
  const Icon =
    tone === "verified" ? CheckCircle2 : tone === "missed" || tone === "invalid" ? CircleX : tone === "active" ? Activity : Clock3;

  return <Icon size={18} />;
}

function ProbabilityDelta({ change }: { change: number }) {
  const Icon = change > 0 ? TrendingUp : change < 0 ? TrendingDown : Minus;
  const tone = change > 0 ? "up" : change < 0 ? "down" : "flat";

  return (
    <span className={"my-prediction-delta my-prediction-delta-" + tone}>
      <Icon size={12} />
      {formatDelta(change)}
    </span>
  );
}

function getTimelineText(prediction: MyPredictionItem) {
  if (prediction.invalidReason) {
    return "无效原因：" + prediction.invalidReason;
  }

  if (prediction.outcomeSummary) {
    return "结果说明：" + prediction.outcomeSummary;
  }

  if (prediction.status === "active") {
    return "截止时间：" + prediction.closeTime;
  }

  return "预计验证：" + prediction.resolutionTime;
}

function PredictionRow({ prediction }: { prediction: MyPredictionItem }) {
  return (
    <Link className="my-prediction-row" href={"/events/" + prediction.eventId}>
      <span className={"prediction-result-mark prediction-result-" + prediction.resultTone}>
        <ResultIcon tone={prediction.resultTone} />
      </span>
      <div className="my-prediction-main">
        <strong>{prediction.title}</strong>
        <span>
          {prediction.categoryLabel} · {prediction.resultLabel} · 提交于 {prediction.submittedAt}
        </span>
        <small>{getTimelineText(prediction)}</small>
      </div>
      <div className="my-prediction-snapshot">
        <span>提交时 Yes {formatProbability(prediction.communityProbabilityAtSubmission)}%</span>
        <span>
          当前 Yes {formatProbability(prediction.currentCommunityProbability)}%
          <ProbabilityDelta change={prediction.probabilityChange} />
        </span>
        <strong>
          {formatChoice(prediction.choice)} · {prediction.confidence} 信心点数
        </strong>
      </div>
      <ArrowRight size={16} />
    </Link>
  );
}

export function MyPredictions({ groups }: { groups: MyPredictionGroup[] }) {
  const total = groups.reduce((sum, group) => sum + group.items.length, 0);
  const activeCount = groups.find((group) => group.key === "active")?.items.length ?? 0;
  const waitingCount = groups.find((group) => group.key === "waiting")?.items.length ?? 0;
  const resolvedCount = groups.find((group) => group.key === "resolved")?.items.length ?? 0;

  return (
    <div className="my-predictions-page">
      <section className="page-heading my-predictions-heading">
        <div>
          <p className="eyebrow">我的预测</p>
          <h1>等待事实回应你的判断。</h1>
          <p>提交时社区概率会被保留，用来回看群体预期如何变化。</p>
        </div>
      </section>

      <section className="my-prediction-summary surface-card">
        <div>
          <span>全部预测</span>
          <strong>{total}</strong>
        </div>
        <div>
          <span>进行中</span>
          <strong>{activeCount}</strong>
        </div>
        <div>
          <span>等待验证</span>
          <strong>{waitingCount}</strong>
        </div>
        <div>
          <span>已验证</span>
          <strong>{resolvedCount}</strong>
        </div>
      </section>

      <div className="my-prediction-groups">
        {groups.map((group) => (
          <section className="my-prediction-group surface-card" key={group.key}>
            <div className="card-section-heading">
              <div>
                <p className="section-kicker">{group.detail}</p>
                <h2>{group.title}</h2>
              </div>
              <span className="count-badge">{group.items.length}</span>
            </div>
            <div className="my-prediction-list">
              {group.items.length > 0 ? (
                group.items.map((prediction) => <PredictionRow key={prediction.id} prediction={prediction} />)
              ) : (
                <div className="my-prediction-empty">{group.emptyText}</div>
              )}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
