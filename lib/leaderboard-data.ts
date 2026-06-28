import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { calculateForecastScore, type ForecastScoringPrediction, type ForecastScoreSummary } from "@/lib/forecast-scoring";
import type { CategoryKey, CategoryLeaderboard, CategoryLeaderboardUser, LeaderboardUser, ProfilePrediction, ProfileUser } from "@/lib/types";

type UserWithPredictions = Prisma.UserGetPayload<{
  include: {
    predictions: {
      include: {
        event: true;
      };
    };
  };
}>;

type ScoredUser = {
  user: UserWithPredictions;
  score: ForecastScoreSummary;
  rank: number;
};

type CategoryLeaderEntry = {
  categoryKey: CategoryKey;
  categoryLabel: string;
  predictionCount: number;
  resolvedPredictionCount: number;
  score: ForecastScoreSummary;
  user: UserWithPredictions;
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

function toScoringPrediction(prediction: UserWithPredictions["predictions"][number]): ForecastScoringPrediction {
  return {
    id: prediction.id,
    choice: prediction.choice,
    confidencePoints: prediction.confidencePoints,
    communityProbabilityAtSubmission: prediction.communityProbabilityAtSubmission,
    submittedAt: prediction.submittedAt,
    isCorrect: prediction.isCorrect,
    event: {
      id: prediction.event.id,
      title: prediction.event.title,
      categoryKey: prediction.event.categoryKey,
      categoryLabel: prediction.event.categoryLabel,
      status: prediction.event.status,
      verifiedOutcome: prediction.event.verifiedOutcome,
      startsAt: prediction.event.startsAt,
      closesAt: prediction.event.closesAt,
      trendJson: prediction.event.trendJson
    }
  };
}

function getReputationLabel(score: ForecastScoreSummary) {
  if (score.abilityRating >= 85) {
    return "高信用观察者";
  }
  if (score.abilityRating >= 72) {
    return "稳定判断者";
  }
  if (score.resolvedPredictionCount > 0) {
    return "持续校准中";
  }
  return "等待更多验证";
}

function toLeaderboardUser(scoredUser: ScoredUser): LeaderboardUser {
  const { user, score, rank } = scoredUser;

  return {
    rank,
    name: user.name,
    handle: user.handle,
    avatar: user.avatarUrl,
    abilityRating: score.abilityRating,
    accuracy: score.accuracy,
    predictionCount: score.predictionCount,
    resolvedPredictionCount: score.resolvedPredictionCount,
    representativeCount: score.representativeCount,
    streak: score.streak,
    specialty: score.specialty,
    badge: score.badges[0] ?? "持续观察"
  };
}

function toCategoryKey(key: string): CategoryKey {
  return categoryKeys.has(key as CategoryKey) ? (key as CategoryKey) : "technology";
}

function getCategoryBadge(score: ForecastScoreSummary) {
  if (score.minorityCorrectCount > 0) {
    return "少数派命中";
  }
  if (score.averageLeadTimeDays >= 30 && score.resolvedPredictionCount > 0) {
    return "提前判断";
  }
  if (score.resolvedPredictionCount > 0) {
    return "稳定校准";
  }
  return "等待验证";
}

function getCategoryLeaderEntries(scoredUsers: ScoredUser[]) {
  const entries: CategoryLeaderEntry[] = [];

  for (const scoredUser of scoredUsers) {
    const byCategory = new Map<string, UserWithPredictions["predictions"]>();

    for (const prediction of scoredUser.user.predictions) {
      const existing = byCategory.get(prediction.event.categoryKey) ?? [];
      existing.push(prediction);
      byCategory.set(prediction.event.categoryKey, existing);
    }

    for (const [categoryKey, predictions] of byCategory.entries()) {
      const categoryScore = calculateForecastScore(predictions.map(toScoringPrediction));

      entries.push({
        categoryKey: toCategoryKey(categoryKey),
        categoryLabel: predictions[0]?.event.categoryLabel ?? "综合",
        predictionCount: predictions.length,
        resolvedPredictionCount: categoryScore.resolvedPredictionCount,
        score: categoryScore,
        user: scoredUser.user
      });
    }
  }

  return entries;
}

function toCategoryLeaderboardUser(entry: CategoryLeaderEntry, rank: number): CategoryLeaderboardUser {
  return {
    rank,
    name: entry.user.name,
    handle: entry.user.handle,
    avatar: entry.user.avatarUrl,
    abilityRating: entry.score.abilityRating,
    accuracy: entry.score.accuracy,
    predictionCount: entry.predictionCount,
    resolvedPredictionCount: entry.resolvedPredictionCount,
    badge: getCategoryBadge(entry.score)
  };
}

function getCategoryLeaderboards(scoredUsers: ScoredUser[]): CategoryLeaderboard[] {
  const entries = getCategoryLeaderEntries(scoredUsers);
  const byCategory = new Map<CategoryKey, CategoryLeaderEntry[]>();

  for (const entry of entries) {
    const existing = byCategory.get(entry.categoryKey) ?? [];
    existing.push(entry);
    byCategory.set(entry.categoryKey, existing);
  }

  return [...byCategory.entries()]
    .map(([key, categoryEntries]) => {
      const sortedEntries = [...categoryEntries].sort(
        (a, b) =>
          b.score.abilityRating - a.score.abilityRating ||
          b.score.forecastQualityScore - a.score.forecastQualityScore ||
          b.resolvedPredictionCount - a.resolvedPredictionCount ||
          b.predictionCount - a.predictionCount
      );

      return {
        key,
        label: sortedEntries[0]?.categoryLabel ?? "综合",
        totalPredictions: categoryEntries.reduce((sum, entry) => sum + entry.predictionCount, 0),
        totalResolvedPredictions: categoryEntries.reduce((sum, entry) => sum + entry.resolvedPredictionCount, 0),
        leaders: sortedEntries.slice(0, 3).map((entry, index) => toCategoryLeaderboardUser(entry, index + 1))
      };
    })
    .filter((category) => category.leaders.length > 0)
    .sort(
      (a, b) =>
        b.totalResolvedPredictions - a.totalResolvedPredictions ||
        b.totalPredictions - a.totalPredictions ||
        a.label.localeCompare(b.label, "zh-CN")
    );
}

function toProfileUser(scoredUser: ScoredUser): ProfileUser {
  const { user, score, rank } = scoredUser;

  return {
    id: user.id,
    name: user.name,
    handle: user.handle,
    avatar: user.avatarUrl,
    abilityRating: score.abilityRating,
    rank,
    accuracy: score.accuracy,
    predictionCount: score.predictionCount,
    resolvedPredictionCount: score.resolvedPredictionCount,
    representativeCount: score.representativeCount,
    streak: score.streak,
    reputation: getReputationLabel(score),
    specialties: score.categoryScores.slice(0, 3).map((category) => category.label),
    badges: score.badges,
    abilitySignals: score.scoreSignals,
    topCategoryLabel: score.topCategoryLabel,
    topCategoryAccuracy: score.topCategoryAccuracy,
    insight: score.insight
  };
}

function getPredictionResult(prediction: UserWithPredictions["predictions"][number]) {
  if (prediction.event.status === "invalid") {
    return "事件无效";
  }
  if (prediction.event.status !== "resolved") {
    return "等待验证";
  }
  return prediction.isCorrect ? "预期被验证" : "预期被违背";
}

function clamp(value: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

function average(values: number[]) {
  return values.length === 0 ? 0 : values.reduce((sum, value) => sum + value, 0) / values.length;
}

function standardDeviation(values: number[]) {
  if (values.length <= 1) {
    return 0;
  }

  const mean = average(values);
  return Math.sqrt(average(values.map((value) => (value - mean) ** 2)));
}

function parseTrend(value: string) {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.map(Number).filter(Number.isFinite) : [];
  } catch {
    return [];
  }
}

function getChoiceProbability(prediction: UserWithPredictions["predictions"][number]) {
  return prediction.choice === "yes"
    ? prediction.communityProbabilityAtSubmission
    : 100 - prediction.communityProbabilityAtSubmission;
}

function getLeadRatio(prediction: UserWithPredictions["predictions"][number]) {
  const eventDurationMs = prediction.event.closesAt.getTime() - prediction.event.startsAt.getTime();
  const leadMs = prediction.event.closesAt.getTime() - prediction.submittedAt.getTime();

  if (eventDurationMs <= 0) {
    return 0;
  }

  return clamp(leadMs / eventDurationMs);
}

function getTrendVolatility(prediction: UserWithPredictions["predictions"][number]) {
  return clamp(standardDeviation(parseTrend(prediction.event.trendJson)) / 18);
}

function getRepresentativeSignal(prediction: UserWithPredictions["predictions"][number]) {
  const isMinority = getChoiceProbability(prediction) < 45;
  const isEarly = getLeadRatio(prediction) >= 0.58;
  const isVolatile = getTrendVolatility(prediction) >= 0.28;

  if (prediction.event.status === "invalid") {
    return {
      label: "无效事件",
      detail: "事件条件无法可靠验证，不计入命中判断。"
    };
  }

  if (prediction.event.status === "resolved") {
    if (prediction.isCorrect) {
      if (isMinority) {
        return {
          label: "少数派命中",
          detail: "提交时并非主流判断，最终被事实验证。"
        };
      }
      if (isEarly) {
        return {
          label: "提前命中",
          detail: "较早表达判断，最终被事实验证。"
        };
      }
      if (isVolatile) {
        return {
          label: "波动事件命中",
          detail: "群体预期变化较大，最终判断被验证。"
        };
      }
      return {
        label: "已验证判断",
        detail: "这条判断已经被公开结果验证。"
      };
    }

    return {
      label: "预期被违背",
      detail: "这条判断没有命中最终结果，可用于后续校准。"
    };
  }

  if (isMinority) {
    return {
      label: "少数派观察",
      detail: "当前判断与多数社区预期存在分歧，等待事实验证。"
    };
  }
  if (isEarly) {
    return {
      label: "提前观察",
      detail: "在事件截止前较早表达判断，等待事实验证。"
    };
  }

  return {
    label: prediction.event.status === "closed" ? "等待验证" : "持续观察",
    detail: prediction.event.status === "closed" ? "事件已截止，正在等待可验证结果。" : "事件仍在形成群体预期。"
  };
}

function getRepresentativeWeight(prediction: UserWithPredictions["predictions"][number]) {
  const isResolved = prediction.event.status === "resolved";
  const isCorrect = prediction.isCorrect === true;
  const isMinority = getChoiceProbability(prediction) < 45;
  const leadRatio = getLeadRatio(prediction);
  const volatility = getTrendVolatility(prediction);
  const confidence = clamp(prediction.confidencePoints / 100);
  const baseWeight = isResolved ? (isCorrect ? 100 : 28) : prediction.event.status === "invalid" ? 12 : 45;

  return (
    baseWeight +
    (isCorrect && isMinority ? 28 : 0) +
    (isCorrect ? volatility * 18 : volatility * 8) +
    leadRatio * 16 +
    confidence * 8
  );
}

function toProfilePrediction(prediction: UserWithPredictions["predictions"][number]): ProfilePrediction {
  const signal = getRepresentativeSignal(prediction);

  return {
    id: prediction.id,
    eventId: prediction.eventId,
    title: prediction.event.title,
    categoryLabel: prediction.event.categoryLabel,
    choice: prediction.choice === "no" ? "no" : "yes",
    confidence: prediction.confidencePoints,
    result: getPredictionResult(prediction),
    signalLabel: signal.label,
    signalDetail: signal.detail
  };
}

function getRepresentativePredictions(predictions: UserWithPredictions["predictions"]) {
  return [...predictions]
    .sort(
      (a, b) =>
        getRepresentativeWeight(b) - getRepresentativeWeight(a) ||
        b.submittedAt.getTime() - a.submittedAt.getTime()
    )
    .slice(0, 5);
}

function getLatestPredictionUpdate(user: UserWithPredictions) {
  return Math.max(0, ...user.predictions.map((prediction) => prediction.updatedAt.getTime()));
}

function getDisplayScore(user: UserWithPredictions) {
  const calculatedScore = calculateForecastScore(user.predictions.map(toScoringPrediction));
  const latestPredictionUpdate = getLatestPredictionUpdate(user);
  const hasFreshPersistedScore = latestPredictionUpdate > 0 && user.updatedAt.getTime() >= latestPredictionUpdate;

  if (!hasFreshPersistedScore) {
    return calculatedScore;
  }

  return {
    ...calculatedScore,
    abilityRating: user.abilityRating,
    forecastQualityScore: user.forecastQualityScore,
    reputationScore: user.reputationScore
  };
}

async function getScoredUsers() {
  const users = await prisma.user.findMany({
    include: {
      predictions: {
        include: {
          event: true
        },
        orderBy: { submittedAt: "desc" }
      }
    }
  });

  return users
    .map((user) => ({
      user,
      score: getDisplayScore(user)
    }))
    .sort((a, b) => b.score.abilityRating - a.score.abilityRating || b.score.forecastQualityScore - a.score.forecastQualityScore)
    .map((scoredUser, index) => ({ ...scoredUser, rank: index + 1 }));
}

export async function getLeaderboardData() {
  const [scoredUsers, totalVerifiedPredictions] = await Promise.all([
    getScoredUsers(),
    prisma.prediction.count({
      where: {
        event: { status: "resolved" },
        isCorrect: { not: null }
      }
    })
  ]);

  return {
    users: scoredUsers.map(toLeaderboardUser),
    categoryLeaderboards: getCategoryLeaderboards(scoredUsers),
    totalVerifiedPredictions
  };
}

export async function getUserProfileByHandle(handle: string) {
  const scoredUsers = await getScoredUsers();
  const scoredUser = scoredUsers.find((item) => item.user.handle === handle || item.user.id === handle);

  if (!scoredUser) {
    return null;
  }

  return {
    user: toProfileUser(scoredUser),
    representativePredictions: getRepresentativePredictions(scoredUser.user.predictions).map(toProfilePrediction)
  };
}
