"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock3, CircleX } from "lucide-react";
import { useMockProbly } from "@/components/state/mock-probly-provider";
import { formatProbability } from "@/lib/community-probability";
import type { FutureEvent, MockPrediction } from "@/lib/types";

function PredictionRow({ event, prediction }: { event: FutureEvent; prediction: MockPrediction }) {
  const verified = event.status === "resolved" && event.verifiedOutcome;
  const invalid = event.status === "invalid";
  const matched = verified && event.verifiedOutcome === prediction.choice;
  const Icon = invalid ? CircleX : verified ? (matched ? CheckCircle2 : CircleX) : Clock3;
  const statusText = invalid
    ? "事件无效"
    : verified
    ? matched
      ? "预期被验证"
      : "预期被违背"
    : event.status === "closed"
      ? "等待验证"
      : "进行中";

  return (
    <Link className="my-prediction-row" href={`/events/${event.id}`}>
      <span className={matched ? "prediction-result-mark prediction-result-verified" : invalid ? "prediction-result-mark prediction-result-invalid" : "prediction-result-mark"}>
        <Icon size={18} />
      </span>
      <div>
        <strong>{event.title}</strong>
        <span>{event.categoryLabel} · {statusText}</span>
      </div>
      <div className="my-prediction-snapshot">
        <span>提交时 Yes {formatProbability(prediction.communityProbabilityAtSubmission)}%</span>
        <strong>{prediction.choice === "yes" ? "Yes" : "No"} · {prediction.confidence} 信心点数</strong>
      </div>
      <ArrowRight size={16} />
    </Link>
  );
}

export function MyPredictions() {
  const { events, predictions } = useMockProbly();
  const predictionEvents = predictions.flatMap((prediction) => {
    const event = events.find((item) => item.id === prediction.eventId);
    return event ? [{ event, prediction }] : [];
  });
  const active = predictionEvents.filter(({ event }) => event.status === "active");
  const waiting = predictionEvents.filter(({ event }) => event.status === "closed");
  const resolved = predictionEvents.filter(({ event }) => event.status === "resolved");
  const invalid = predictionEvents.filter(({ event }) => event.status === "invalid");

  const groups = [
    { title: "进行中的预测", detail: "仍可观察社区预期变化", items: active },
    { title: "等待验证", detail: "事件已截止，等待结算来源确认", items: waiting },
    { title: "已验证结果", detail: "查看事实如何回应当时的判断", items: resolved },
    { title: "无效事件", detail: "不判定预期是否命中", items: invalid }
  ];

  return (
    <div className="my-predictions-page">
      <section className="page-heading my-predictions-heading">
        <div>
          <p className="eyebrow">我的预测</p>
          <h1>等待事实回应你的判断。</h1>
          <p>提交时社区概率会被保留，用来回看群体预期如何变化。</p>
        </div>
      </section>
      <div className="my-prediction-groups">
        {groups.map((group) => (
          <section className="my-prediction-group surface-card" key={group.title}>
            <div className="card-section-heading">
              <div>
                <p className="section-kicker">{group.detail}</p>
                <h2>{group.title}</h2>
              </div>
              <span className="count-badge">{group.items.length}</span>
            </div>
            <div className="my-prediction-list">
              {group.items.map(({ event, prediction }) => (
                <PredictionRow event={event} key={prediction.id} prediction={prediction} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
