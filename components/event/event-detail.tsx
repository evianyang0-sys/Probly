"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, CalendarClock, CircleCheckBig, CircleX, FileSearch, TriangleAlert, UsersRound } from "lucide-react";
import { PredictionPanel } from "@/components/event/prediction-panel";
import { useProblyState } from "@/components/state/probly-state-provider";
import { ProbabilityBar, ProbabilityRing, TrendLine } from "@/components/ui/probability-visuals";
import { formatProbability, getCommunityProbability } from "@/lib/community-probability";
import { getEventStatusLabel } from "@/lib/event-status";
import type { FutureEvent } from "@/lib/types";

function ReasonList({ title, reasons, tone }: { title: string; reasons: string[]; tone: "yes" | "no" }) {
  return (
    <section className="reason-card surface-card">
      <div className="reason-card-heading">
        <span className={tone === "yes" ? "reason-dot reason-dot-yes" : "reason-dot reason-dot-no"} />
        <h3>{title}</h3>
      </div>
      <ul>
        {reasons.map((reason) => (
          <li key={reason}>{reason}</li>
        ))}
      </ul>
    </section>
  );
}


function getDetailEyebrow(event: FutureEvent) {
  if (event.status === "active") {
    return "正在形成的群体预期";
  }
  if (event.status === "closed") {
    return "等待事实验证";
  }
  if (event.status === "resolved") {
    return "事实已验证";
  }
  if (event.status === "invalid") {
    return "事件已标记无效";
  }
  return "草稿事件";
}

function StatusInsightCard({ event }: { event: FutureEvent }) {
  const statusLabel = getEventStatusLabel(event.status);

  if (event.status === "invalid") {
    return (
      <div className="quality-card status-insight-card surface-card">
        <div>
          <p className="section-kicker">状态提示</p>
          <h2>不进入能力判断</h2>
          <p>该事件不会判定预测是否命中，也不会更新预测能力数据。</p>
        </div>
        <div className="status-insight-note">{event.invalidReason ?? "事件条件无法可靠验证。"}</div>
      </div>
    );
  }

  if (event.status === "resolved") {
    return (
      <div className="quality-card status-insight-card surface-card">
        <div>
          <p className="section-kicker">事实验证</p>
          <h2>可验证结果已确认</h2>
          <p>最终结果：{event.verifiedOutcome === "yes" ? "Yes" : "No"}</p>
        </div>
        <div className="status-insight-note">{event.outcomeSummary ?? "结算来源已确认该事件结果。"}</div>
      </div>
    );
  }

  return (
    <div className="quality-card status-insight-card surface-card">
      <div>
        <p className="section-kicker">事件状态</p>
        <h2>{statusLabel}</h2>
        <p>{event.status === "closed" ? "预测已截止，正在等待结算来源确认事实结果。" : "该事件尚未进入公开预测阶段。"}</p>
      </div>
      <div className="status-insight-note">预计验证时间：{event.resolutionTime}</div>
    </div>
  );
}
function EventLifecyclePanel({ event }: { event: FutureEvent }) {
  if (event.status === "invalid") {
    return (
      <aside className="result-panel result-invalid surface-card">
        <span className="section-kicker">事件无效</span>
        <div className="result-heading">
          <TriangleAlert size={22} />
          <div>
            <h2>不判定预期是否命中</h2>
            <p>该事件不会进入预测能力与命中数据。</p>
          </div>
        </div>
        <p className="result-summary">{event.invalidReason ?? "该事件因结算条件无法被可靠验证，已由管理员标记为无效。"}</p>
        <div className="result-grid">
          <div><span>状态</span><strong>无效</strong></div>
          <div><span>最终结果</span><strong>不适用</strong></div>
          <div><span>能力数据</span><strong>不更新</strong></div>
        </div>
        <p className="result-source">结算来源：{event.resolutionSource}</p>
      </aside>
    );
  }

  if (event.status === "resolved" && event.verifiedOutcome && event.samplePrediction) {
    const isMatched = event.verifiedOutcome === event.samplePrediction.choice;
    const ResultIcon = isMatched ? CircleCheckBig : CircleX;

    return (
      <aside className={isMatched ? "result-panel result-verified surface-card" : "result-panel result-violated surface-card"}>
        <span className="section-kicker">事实验证</span>
        <div className="result-heading">
          <ResultIcon size={22} />
          <div>
            <h2>{isMatched ? "你的预期被验证" : "你的预期被违背"}</h2>
            <p>最终结果：<strong>{event.verifiedOutcome === "yes" ? "Yes" : "No"}</strong></p>
          </div>
        </div>
        <p className="result-summary">{event.outcomeSummary}</p>
        <div className="result-grid">
          <div><span>你的预测</span><strong>{event.samplePrediction.choice === "yes" ? "Yes" : "No"}</strong></div>
          <div><span>信心点数</span><strong>{event.samplePrediction.confidence}</strong></div>
          <div><span>提交时 Yes 概率</span><strong>{formatProbability(event.samplePrediction.communityProbabilityAtSubmission)}%</strong></div>
        </div>
        <p className="result-source">结算来源：{event.resolutionSource}</p>
      </aside>
    );
  }

  return (
    <aside className="result-panel result-pending surface-card">
      <span className="section-kicker">事件状态</span>
      <h2>{getEventStatusLabel(event.status)}</h2>
      <p>预测已截止，正在等待结算来源确认可验证结果。</p>
      <div><span>预计验证时间</span><strong>{event.resolutionTime}</strong></div>
      <p className="result-source">结算来源：{event.resolutionSource}</p>
    </aside>
  );
}

export function EventDetail({ eventId }: { eventId: string }) {
  const { events } = useProblyState();
  const event = events.find((item) => item.id === eventId);

  if (!event) {
    return (
      <div className="detail-page">
        <div className="empty-state">
          <span>没有找到这个事件</span>
          <p>请返回事件列表，查看仍在收录范围内的未来事件。</p>
        </div>
      </div>
    );
  }

  const yesProbability = getCommunityProbability(event);
  const noProbability = 100 - yesProbability;

  return (
    <div className="detail-page">
      <Link className="back-link" href="/events">
        <ArrowLeft size={16} />
        返回探索
      </Link>
      <div className="detail-layout">
        <article className="detail-main">
          <header className="detail-header surface-card">
            <div className="detail-header-image">
              <Image alt={event.imageAlt} fill priority sizes="(max-width: 900px) 100vw, 55vw" src={event.imageUrl} unoptimized />
              <span className="event-category">{event.categoryLabel}</span>
            </div>
            <div className="detail-header-copy">
              <p className="eyebrow">{getDetailEyebrow(event)}</p>
              <h1>{event.title}</h1>
              <p>{event.description}</p>
              <div className="detail-meta-row">
                <span>
                  <CalendarClock size={16} />
                  截止 {event.closeTime}
                </span>
                <span>
                  <UsersRound size={16} />
                  {event.participantCount.toLocaleString()} 人参与
                </span>
              </div>
            </div>
          </header>

          <section className="probability-overview">
            <div className="community-card surface-card">
              <div className="card-section-heading">
                <div>
                  <p className="section-kicker">当前判断</p>
                  <h2>社区概率</h2>
                </div>
                <span className="live-label">当前汇总</span>
              </div>
              <div className="community-card-content">
                <ProbabilityRing yesProbability={yesProbability} />
                <div className="probability-detail">
                  <div>
                    <span className="yes-value">Yes</span>
                    <strong>{formatProbability(yesProbability)}%</strong>
                  </div>
                  <div>
                    <span>No</span>
                    <strong>{formatProbability(noProbability)}%</strong>
                  </div>
                  <ProbabilityBar yesProbability={yesProbability} />
                </div>
              </div>
            </div>
            {event.status === "active" ? (
              <div className="quality-card surface-card">
                <div>
                  <p className="section-kicker">高质量用户</p>
                  <h2>更倾向 Yes</h2>
                  <strong className="quality-probability">64%</strong>
                </div>
                <div className="quality-trend">
                  <span>近 7 日判断变化</span>
                  <TrendLine values={[46, 50, 47, 54, 55, 59, 62, 64]} />
                </div>
              </div>
            ) : (
              <StatusInsightCard event={event} />
            )}
          </section>

          <section className="event-information surface-card">
            <div className="card-section-heading">
              <div>
                <p className="section-kicker">如何验证</p>
                <h2>事件信息</h2>
              </div>
            </div>
            <div className="information-grid">
              <div className="information-item">
                <CircleCheckBig size={19} />
                <div>
                  <span>结算规则</span>
                  <p>{event.resolutionRule}</p>
                </div>
              </div>
              <div className="information-item">
                <FileSearch size={19} />
                <div>
                  <span>结算来源</span>
                  <p>{event.resolutionSource}</p>
                </div>
              </div>
              <div className="information-item">
                <CalendarClock size={19} />
                <div>
                  <span>预计验证时间</span>
                  <p>{event.resolutionTime}</p>
                </div>
              </div>
            </div>
          </section>

          <section className="reason-grid">
            <ReasonList reasons={event.reasonsYes} title="判断为 Yes 的理由" tone="yes" />
            <ReasonList reasons={event.reasonsNo} title="判断为 No 的理由" tone="no" />
          </section>
        </article>

        {event.status === "active" ? <PredictionPanel event={event} key={event.id} /> : <EventLifecyclePanel event={event} />}
      </div>
    </div>
  );
}
