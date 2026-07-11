"use client";

import Link from "next/link";
import { Check, CircleHelp, Clock3, LockKeyhole, LogIn, Sparkles, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { useProblyState, type SubmissionFailureReason } from "@/components/state/probly-state-provider";
import { ProbabilityBar } from "@/components/ui/probability-visuals";
import { calculateCommunityProbability, formatProbability, getCommunityProbability } from "@/lib/community-probability";
import { maxPredictionReasonLength } from "@/lib/prediction-rules";
import type { FutureEvent, PredictionChoice } from "@/lib/types";

const choices: Array<{ value: PredictionChoice; label: string; helper: string }> = [
  { value: "yes", label: "Yes", helper: "我认为会发生" },
  { value: "no", label: "No", helper: "我认为不会发生" }
];

const submissionErrorText: Record<SubmissionFailureReason, string> = {
  invalid_submission: "提交内容不符合要求，请检查选择、信心点数和理由长度。",
  already_submitted: "你已经提交过这个事件的预测，请刷新页面查看最新记录。",
  event_not_active: "这个事件当前不允许提交新预测。",
  insufficient_confidence_points: "今天可用信心点数不足，请降低本次信心点数或明天再试。",
  unauthenticated: "请先登录后再提交预测。",
  user_not_found: "没有找到当前本地用户，请先初始化示例数据。",
  pending: "预测正在提交，请稍后再试。",
  unknown: "提交失败，请稍后重试。"
};

export function PredictionPanel({ event }: { event: FutureEvent }) {
  const {
    currentUserId,
    dailyConfidencePoints,
    isAuthenticated,
    predictions,
    remainingConfidencePoints,
    submitPrediction
  } = useProblyState();
  const existingPrediction = predictions.find(
    (prediction) => prediction.userId === currentUserId && prediction.eventId === event.id
  );
  const availableConfidenceMaximum = Math.max(1, Math.min(100, remainingConfidencePoints));
  const [choice, setChoice] = useState<PredictionChoice>(existingPrediction?.choice ?? "yes");
  const [confidence, setConfidence] = useState(
    existingPrediction?.confidence ?? Math.min(76, availableConfidenceMaximum)
  );
  const [reason, setReason] = useState(existingPrediction?.reason ?? "");
  const [submittedSummary, setSubmittedSummary] = useState<ReturnType<typeof calculateCommunityProbability> | null>(null);
  const [submissionError, setSubmissionError] = useState<SubmissionFailureReason | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSubmitted = Boolean(existingPrediction) || Boolean(submittedSummary);
  const hasNoConfidencePoints = isAuthenticated && !isSubmitted && remainingConfidencePoints <= 0;
  const isLocked = isSubmitted || isSubmitting || !isAuthenticated || hasNoConfidencePoints;
  const sliderMaximum = isSubmitted ? 100 : availableConfidenceMaximum;
  const previewConfidence = hasNoConfidencePoints ? 0 : confidence;
  const preview = calculateCommunityProbability({
    yesConfidencePoints: event.yesConfidencePoints,
    noConfidencePoints: event.noConfidencePoints,
    choice,
    confidence: previewConfidence
  });
  const summary = submittedSummary ?? preview;
  const currentProbability = getCommunityProbability(event);
  const displayProbability = isSubmitted ? currentProbability : summary.after;
  const totalConfidencePoints = event.yesConfidencePoints + event.noConfidencePoints;
  const recordedChoice = existingPrediction?.choice ?? choice;
  const recordedConfidence = existingPrediction?.confidence ?? confidence;
  const recordedSnapshot = existingPrediction?.communityProbabilityAtSubmission ?? submittedSummary?.before;
  let submitLabel = "提交预测";
  if (isSubmitted) {
    submitLabel = "已提交预测";
  } else if (hasNoConfidencePoints) {
    submitLabel = "今日点数已用完";
  } else if (isSubmitting) {
    submitLabel = "提交中";
  }

  async function handleSubmit() {
    if (isLocked) {
      return;
    }

    setSubmissionError(null);
    setIsSubmitting(true);
    const result = await submitPrediction({
      eventId: event.id,
      choice,
      confidence,
      reason
    });
    setIsSubmitting(false);

    if (result.ok) {
      setSubmittedSummary(result.summary);
      return;
    }

    setSubmissionError(result.reason);
  }

  return (
    <aside className="prediction-panel surface-card">
      <div className="prediction-heading">
        <div>
          <span className="section-kicker">预测输入</span>
          <h2>Yes / No 判断</h2>
        </div>
        <Sparkles size={19} />
      </div>

      <div className="prediction-context">
        <div>
          <span>当前社区概率</span>
          <strong>Yes {formatProbability(currentProbability)}%</strong>
        </div>
        <div>
          <span>事件截止</span>
          <strong>{event.closeTime}</strong>
        </div>
      </div>

      {isSubmitted ? (
        <div className="submission-state">
          <span className="submission-icon">
            <Check size={20} />
          </span>
          <div>
            <strong>你的判断已记录</strong>
            <p>
              已提交 {recordedChoice === "yes" ? "Yes" : "No"}，使用 {recordedConfidence} 信心点数；提交时社区概率 Yes {recordedSnapshot === undefined ? "--" : formatProbability(recordedSnapshot)}%。当前预测已锁定，后续版本将支持修改预测。
            </p>
          </div>
        </div>
      ) : null}

      {!isAuthenticated ? (
        <div className="submission-state submission-auth-required">
          <span className="submission-icon">
            <LockKeyhole size={18} />
          </span>
          <div>
            <strong>登录后提交预测</strong>
            <p>登录状态会保存你的判断、信心点数和预测理由。</p>
          </div>
        </div>
      ) : null}

      {hasNoConfidencePoints ? (
        <div className="submission-state submission-limit-reached">
          <span className="submission-icon">
            <Clock3 size={18} />
          </span>
          <div>
            <strong>今日信心点数已用完</strong>
            <p>每日额度会在次日自动恢复。</p>
          </div>
        </div>
      ) : null}

      <div className="choice-grid choice-grid-binary" aria-label="选择预测结果">
        {choices.map((item) => (
          <button
            className={choice === item.value ? "choice-button choice-selected" : "choice-button"}
            disabled={isLocked}
            key={item.value}
            onClick={() => {
              setChoice(item.value);
              setSubmittedSummary(null);
              setSubmissionError(null);
            }}
            type="button"
          >
            <strong>{item.label}</strong>
            <span>{item.helper}</span>
          </button>
        ))}
      </div>

      {submissionError ? (
        <div className="submission-state submission-error" role="alert">
          <span className="submission-icon">
            <TriangleAlert size={18} />
          </span>
          <div>
            <strong>预测未提交</strong>
            <p>{submissionErrorText[submissionError]}</p>
          </div>
        </div>
      ) : null}

      <label className="confidence-label" htmlFor="confidence-points">
        <span>
          设置你的信心
          <CircleHelp size={14} />
        </span>
        <span className="confidence-value">
          <strong>{hasNoConfidencePoints ? 0 : confidence} <em>信心点数</em></strong>
          {isAuthenticated ? (
            <small aria-live="polite">
              今日可用 {remainingConfidencePoints} / {dailyConfidencePoints}
            </small>
          ) : null}
        </span>
      </label>
      <input
        className="confidence-slider"
        disabled={isLocked}
        id="confidence-points"
        max={sliderMaximum}
        min="1"
        onChange={(event) => {
          setConfidence(Number(event.target.value));
          setSubmittedSummary(null);
          setSubmissionError(null);
        }}
        type="range"
        value={confidence}
      />
      <div className="slider-labels">
        <span>1</span>
        <span>{sliderMaximum}</span>
      </div>

      <label className="reason-label" htmlFor="prediction-reason">
        你的理由是什么？<span>可选</span>
      </label>
      <textarea
        disabled={isLocked}
        id="prediction-reason"
        maxLength={maxPredictionReasonLength}
        onChange={(event) => {
          setReason(event.target.value);
          setSubmittedSummary(null);
          setSubmissionError(null);
        }}
        placeholder="写下促成这次判断的信号或依据"
        value={reason}
      />
      {isAuthenticated ? (
        <button
          className="primary-action prediction-submit"
          disabled={isLocked}
          onClick={handleSubmit}
          type="button"
        >
          {submitLabel}
        </button>
      ) : (
        <Link className="primary-action prediction-submit" href={`/login?next=/events/${event.id}`}>
          <LogIn size={17} />
          登录后提交预测
        </Link>
      )}

      <div className="prediction-preview">
        <div>
          <span>{isSubmitted ? "当前社区概率" : "按信心点数计算的预览"}</span>
          <strong>Yes {formatProbability(displayProbability)}%</strong>
        </div>
        <ProbabilityBar yesProbability={displayProbability} />
      </div>
      <p className="confidence-note">社区概率按 Yes 与 No 的有效信心点数总和计算。当前示例基数为 {totalConfidencePoints.toLocaleString()} 点。</p>
    </aside>
  );
}
