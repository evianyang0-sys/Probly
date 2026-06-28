"use client";

import { Check, CircleHelp, Sparkles } from "lucide-react";
import { useState } from "react";
import { useMockProbly } from "@/components/state/mock-probly-provider";
import { ProbabilityBar } from "@/components/ui/probability-visuals";
import { calculateCommunityProbability, formatProbability, getCommunityProbability } from "@/lib/community-probability";
import type { FutureEvent, PredictionChoice } from "@/lib/types";

const choices: Array<{ value: PredictionChoice; label: string; helper: string }> = [
  { value: "yes", label: "Yes", helper: "我认为会发生" },
  { value: "no", label: "No", helper: "我认为不会发生" }
];

export function PredictionPanel({ event }: { event: FutureEvent }) {
  const { currentUserId, predictions, submitPrediction } = useMockProbly();
  const existingPrediction = predictions.find(
    (prediction) => prediction.userId === currentUserId && prediction.eventId === event.id
  );
  const [choice, setChoice] = useState<PredictionChoice>(existingPrediction?.choice ?? "yes");
  const [confidence, setConfidence] = useState(existingPrediction?.confidence ?? 76);
  const [reason, setReason] = useState(existingPrediction?.reason ?? "");
  const [submittedSummary, setSubmittedSummary] = useState<ReturnType<typeof calculateCommunityProbability> | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSubmitted = Boolean(existingPrediction) || Boolean(submittedSummary);
  const isLocked = isSubmitted || isSubmitting;
  const preview = calculateCommunityProbability({
    yesConfidencePoints: event.yesConfidencePoints,
    noConfidencePoints: event.noConfidencePoints,
    choice,
    confidence
  });
  const summary = submittedSummary ?? preview;
  const currentProbability = getCommunityProbability(event);
  const displayProbability = isSubmitted ? currentProbability : summary.after;
  const totalConfidencePoints = event.yesConfidencePoints + event.noConfidencePoints;
  const recordedChoice = existingPrediction?.choice ?? choice;
  const recordedConfidence = existingPrediction?.confidence ?? confidence;
  const recordedSnapshot = existingPrediction?.communityProbabilityAtSubmission ?? submittedSummary?.before;

  async function handleSubmit() {
    if (isLocked) {
      return;
    }

    setIsSubmitting(true);
    const nextSummary = await submitPrediction({
      eventId: event.id,
      choice,
      confidence,
      reason
    });
    if (nextSummary) {
      setSubmittedSummary(nextSummary);
    } else {
      setIsSubmitting(false);
    }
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

      <div className="choice-grid choice-grid-binary" aria-label="选择预测结果">
        {choices.map((item) => (
          <button
            className={choice === item.value ? "choice-button choice-selected" : "choice-button"}
            disabled={isLocked}
            key={item.value}
            onClick={() => {
              setChoice(item.value);
              setSubmittedSummary(null);
            }}
            type="button"
          >
            <strong>{item.label}</strong>
            <span>{item.helper}</span>
          </button>
        ))}
      </div>

      <label className="confidence-label" htmlFor="confidence-points">
        <span>
          设置你的信心
          <CircleHelp size={14} />
        </span>
        <strong>{confidence} <em>信心点数</em></strong>
      </label>
      <input
        className="confidence-slider"
        disabled={isLocked}
        id="confidence-points"
        max="100"
        min="1"
        onChange={(event) => {
          setConfidence(Number(event.target.value));
          setSubmittedSummary(null);
        }}
        type="range"
        value={confidence}
      />
      <div className="slider-labels">
        <span>1</span>
        <span>100</span>
      </div>

      <label className="reason-label" htmlFor="prediction-reason">
        你的理由是什么？<span>可选</span>
      </label>
      <textarea
        disabled={isLocked}
        id="prediction-reason"
        onChange={(event) => {
          setReason(event.target.value);
          setSubmittedSummary(null);
        }}
        placeholder="写下促成这次判断的信号或依据"
        value={reason}
      />
      <button
        className="primary-action prediction-submit"
        disabled={isLocked}
        onClick={handleSubmit}
        type="button"
      >
        {isSubmitted ? "已提交预测" : isSubmitting ? "提交中" : "提交预测"}
      </button>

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
