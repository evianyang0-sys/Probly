import type { CategoryKey } from "@/lib/types";

export type ForecastScoringPrediction = {
  id: string;
  choice: string;
  confidencePoints: number;
  communityProbabilityAtSubmission: number;
  submittedAt: Date;
  isCorrect: boolean | null;
  event: {
    id: string;
    title: string;
    categoryKey: string;
    categoryLabel: string;
    status: string;
    verifiedOutcome: string | null;
    startsAt: Date;
    closesAt: Date;
    trendJson: string;
  };
};

export type CategoryScoreSummary = {
  key: CategoryKey;
  label: string;
  predictionCount: number;
  resolvedCount: number;
  accuracy: number;
};

export type ForecastScoreSummary = {
  abilityRating: number;
  forecastQualityScore: number;
  reputationScore: number;
  accuracy: number;
  predictionCount: number;
  resolvedPredictionCount: number;
  streak: number;
  representativeCount: number;
  minorityCorrectCount: number;
  difficultCorrectCount: number;
  categoryCount: number;
  averageLeadTimeDays: number;
  specialty: string;
  badges: string[];
  categoryScores: CategoryScoreSummary[];
  topCategoryLabel: string;
  topCategoryAccuracy: number;
  scoreSignals: ScoreSignalSummary[];
  insight: string;
};

export type ScoreSignalSummary = {
  label: string;
  value: string;
  detail: string;
  tone: "mint" | "violet" | "blue" | "slate";
};

const categoryKeys = new Set<CategoryKey>([
  "finance",
  "sports",
  "breaking",
  "esports",
  "culture",
  "technology",
  "weather"
]);

function clamp(value: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

function round(value: number, digits = 1) {
  const scale = 10 ** digits;
  return Math.round(value * scale) / scale;
}

function average(values: number[]) {
  return values.length === 0 ? 0 : values.reduce((sum, value) => sum + value, 0) / values.length;
}

function standardDeviation(values: number[]) {
  if (values.length <= 1) {
    return 0;
  }
  const mean = average(values);
  const variance = average(values.map((value) => (value - mean) ** 2));
  return Math.sqrt(variance);
}

function parseTrend(value: string) {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.map(Number).filter(Number.isFinite) : [];
  } catch {
    return [];
  }
}

function getChoiceProbability(prediction: ForecastScoringPrediction) {
  const probability = prediction.communityProbabilityAtSubmission;
  return prediction.choice === "yes" ? probability : 100 - probability;
}

function getLeadRatio(prediction: ForecastScoringPrediction) {
  const eventDurationMs = prediction.event.closesAt.getTime() - prediction.event.startsAt.getTime();
  const leadMs = prediction.event.closesAt.getTime() - prediction.submittedAt.getTime();

  if (eventDurationMs <= 0) {
    return 0;
  }

  return clamp(leadMs / eventDurationMs);
}

function getLeadDays(prediction: ForecastScoringPrediction) {
  const dayMs = 24 * 60 * 60 * 1000;
  return Math.max(0, (prediction.event.closesAt.getTime() - prediction.submittedAt.getTime()) / dayMs);
}

function getEventVolatility(prediction: ForecastScoringPrediction) {
  const trend = parseTrend(prediction.event.trendJson);
  return clamp(standardDeviation(trend) / 18);
}

function getConfidenceCalibration(prediction: ForecastScoringPrediction) {
  const confidence = clamp(prediction.confidencePoints / 100);

  if (prediction.isCorrect === true) {
    return 0.58 + confidence * 0.42;
  }
  if (prediction.isCorrect === false) {
    return 0.58 - confidence * 0.34;
  }
  return 0.48 + confidence * 0.12;
}

function getPredictionDifficulty(prediction: ForecastScoringPrediction) {
  const choiceProbability = getChoiceProbability(prediction);
  const minorityDifficulty = clamp((50 - choiceProbability) / 40);
  const volatilityDifficulty = getEventVolatility(prediction);
  const leadDifficulty = getLeadRatio(prediction) * 0.45;

  return clamp(0.25 + minorityDifficulty * 0.38 + volatilityDifficulty * 0.22 + leadDifficulty * 0.15);
}

function getResolvedPredictions(predictions: ForecastScoringPrediction[]) {
  return predictions.filter(
    (prediction) =>
      prediction.event.status === "resolved" &&
      (prediction.event.verifiedOutcome === "yes" || prediction.event.verifiedOutcome === "no") &&
      prediction.isCorrect !== null
  );
}

function getStreak(resolvedPredictions: ForecastScoringPrediction[]) {
  const latestFirst = [...resolvedPredictions].sort((a, b) => b.submittedAt.getTime() - a.submittedAt.getTime());
  let streak = 0;

  for (const prediction of latestFirst) {
    if (!prediction.isCorrect) {
      break;
    }
    streak += 1;
  }

  return streak;
}

function getCategoryScores(predictions: ForecastScoringPrediction[]) {
  const byCategory = new Map<string, ForecastScoringPrediction[]>();

  for (const prediction of predictions) {
    const existing = byCategory.get(prediction.event.categoryKey) ?? [];
    existing.push(prediction);
    byCategory.set(prediction.event.categoryKey, existing);
  }

  return [...byCategory.entries()]
    .map(([key, categoryPredictions]) => {
      const resolved = getResolvedPredictions(categoryPredictions);
      const correct = resolved.filter((prediction) => prediction.isCorrect).length;

      return {
        key: categoryKeys.has(key as CategoryKey) ? (key as CategoryKey) : "technology",
        label: categoryPredictions[0]?.event.categoryLabel ?? "综合",
        predictionCount: categoryPredictions.length,
        resolvedCount: resolved.length,
        accuracy: resolved.length === 0 ? 0 : Math.round((correct / resolved.length) * 100)
      };
    })
    .sort((a, b) => b.resolvedCount - a.resolvedCount || b.predictionCount - a.predictionCount || b.accuracy - a.accuracy);
}

function getBadges({
  minorityCorrectCount,
  categoryDiversityScore,
  leadTimeScore,
  calibrationScore,
  resolvedPredictionCount
}: {
  minorityCorrectCount: number;
  categoryDiversityScore: number;
  leadTimeScore: number;
  calibrationScore: number;
  resolvedPredictionCount: number;
}) {
  const badges: string[] = [];

  if (minorityCorrectCount > 0) {
    badges.push("少数派命中");
  }
  if (leadTimeScore >= 0.62) {
    badges.push("提前判断");
  }
  if (categoryDiversityScore >= 0.5) {
    badges.push("跨域观察");
  }
  if (calibrationScore >= 0.68 && resolvedPredictionCount > 0) {
    badges.push("信心稳定");
  }

  return badges.length > 0 ? badges.slice(0, 3) : ["持续观察"];
}

function getLeadSignal(averageLeadTimeDays: number, leadTimeScore: number): ScoreSignalSummary {
  if (averageLeadTimeDays <= 0) {
    return {
      label: "提前量",
      value: "等待样本",
      detail: "有更多已验证记录后，会显示判断距离截止时间的整体特征。",
      tone: "slate"
    };
  }

  return {
    label: "提前量",
    value: `${Math.round(averageLeadTimeDays)} 天`,
    detail: leadTimeScore >= 0.62 ? "常在事件进入尾声前表达判断。" : "多在信息更充分后表达判断。",
    tone: leadTimeScore >= 0.62 ? "mint" : "blue"
  };
}

function getMinoritySignal(minorityCorrectCount: number): ScoreSignalSummary {
  return {
    label: "少数派命中",
    value: `${minorityCorrectCount} 次`,
    detail: minorityCorrectCount > 0 ? "曾在社区预期较分散时给出正确判断。" : "暂未形成少数派命中样本。",
    tone: minorityCorrectCount > 0 ? "violet" : "slate"
  };
}

function getDiversitySignal(categoryCount: number): ScoreSignalSummary {
  return {
    label: "领域覆盖",
    value: `${categoryCount} 类`,
    detail: categoryCount >= 3 ? "预测记录覆盖多个未来事件领域。" : "当前主要集中在少数领域。",
    tone: categoryCount >= 3 ? "blue" : "slate"
  };
}

function getStabilitySignal(calibrationScore: number, leadConsistencyScore: number): ScoreSignalSummary {
  const stabilityScore = (calibrationScore + leadConsistencyScore) / 2;

  if (stabilityScore >= 0.68) {
    return {
      label: "稳定性",
      value: "较稳定",
      detail: "信心强度与历史结果、提交节奏整体更一致。",
      tone: "mint"
    };
  }
  if (stabilityScore >= 0.52) {
    return {
      label: "稳定性",
      value: "校准中",
      detail: "已有可观察轨迹，仍需要更多验证样本。",
      tone: "blue"
    };
  }
  return {
    label: "稳定性",
    value: "样本少",
    detail: "当前样本还不足以判断长期稳定性。",
    tone: "slate"
  };
}

export function calculateForecastScore(predictions: ForecastScoringPrediction[]): ForecastScoreSummary {
  const resolvedPredictions = getResolvedPredictions(predictions);
  const correctPredictions = resolvedPredictions.filter((prediction) => prediction.isCorrect);
  const resolvedPredictionCount = resolvedPredictions.length;
  const predictionCount = predictions.length;
  const categoryScores = getCategoryScores(predictions);
  const correctCount = correctPredictions.length;
  const accuracyScore = resolvedPredictionCount === 0 ? 0.5 : (correctCount + 1.2) / (resolvedPredictionCount + 2.4);
  const leadRatios = predictions.map(getLeadRatio);
  const leadTimeScore = average(leadRatios.map((ratio) => Math.sqrt(clamp(ratio))));
  const leadConsistencyScore = 1 - clamp(standardDeviation(leadRatios) / 0.42);
  const calibrationScore = average(resolvedPredictions.map(getConfidenceCalibration)) || 0.5;
  const difficultyScore = average(correctPredictions.map(getPredictionDifficulty)) || 0.35;
  const minorityCorrectCount = correctPredictions.filter((prediction) => getChoiceProbability(prediction) < 45).length;
  const difficultCorrectCount = correctPredictions.filter((prediction) => getPredictionDifficulty(prediction) > 0.55).length;
  const categoryDiversityScore = clamp(categoryScores.length / 5);
  const categoryCount = categoryScores.length;
  const activityScore = clamp(Math.log1p(predictionCount) / Math.log(18));
  const sampleConfidence = 1 - Math.exp(-resolvedPredictionCount / 3.2);
  const leadReferencePredictions = resolvedPredictions.length > 0 ? resolvedPredictions : predictions;
  const averageLeadTimeDays = round(average(leadReferencePredictions.map(getLeadDays)), 0);
  const rawScore =
    100 *
    (accuracyScore * 0.36 +
      calibrationScore * 0.16 +
      leadTimeScore * 0.14 +
      leadConsistencyScore * 0.1 +
      difficultyScore * 0.1 +
      categoryDiversityScore * 0.08 +
      activityScore * 0.06);
  const abilityRating = round(50 + (rawScore - 50) * sampleConfidence + minorityCorrectCount * 1.8, 1);
  const forecastQualityScore = round(rawScore, 1);
  const reputationScore = round(
    45 + accuracyScore * 24 + calibrationScore * 13 + categoryDiversityScore * 8 + activityScore * 6 + Math.min(minorityCorrectCount, 3) * 2,
    1
  );
  const accuracy = resolvedPredictionCount === 0 ? 0 : Math.round((correctCount / resolvedPredictionCount) * 100);
  const topCategory = categoryScores[0];
  const badges = getBadges({
    minorityCorrectCount,
    categoryDiversityScore,
    leadTimeScore,
    calibrationScore,
    resolvedPredictionCount
  });

  return {
    abilityRating,
    forecastQualityScore,
    reputationScore,
    accuracy,
    predictionCount,
    resolvedPredictionCount,
    streak: getStreak(resolvedPredictions),
    representativeCount: minorityCorrectCount + difficultCorrectCount,
    specialty: topCategory ? `${topCategory.label} · ${badges[0]}` : "综合观察",
    badges,
    categoryScores,
    topCategoryLabel: topCategory?.label ?? "综合",
    topCategoryAccuracy: topCategory?.accuracy ?? 0,
    minorityCorrectCount,
    difficultCorrectCount,
    categoryCount,
    averageLeadTimeDays,
    scoreSignals: [
      getLeadSignal(averageLeadTimeDays, leadTimeScore),
      getMinoritySignal(minorityCorrectCount),
      getDiversitySignal(categoryCount),
      getStabilitySignal(calibrationScore, leadConsistencyScore)
    ],
    insight: `综合已验证表现、提前量、信心强度、事件波动、少数派判断和领域覆盖评估。`
  };
}
