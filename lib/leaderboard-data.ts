import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { calculateForecastScore, type ForecastScoringPrediction, type ForecastScoreSummary } from "@/lib/forecast-scoring";
import type { LeaderboardUser, ProfilePrediction, ProfileUser } from "@/lib/types";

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

function toProfilePrediction(prediction: UserWithPredictions["predictions"][number]): ProfilePrediction {
  return {
    id: prediction.id,
    eventId: prediction.eventId,
    title: prediction.event.title,
    categoryLabel: prediction.event.categoryLabel,
    choice: prediction.choice === "no" ? "no" : "yes",
    confidence: prediction.confidencePoints,
    result: getPredictionResult(prediction)
  };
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
    recentPredictions: scoredUser.user.predictions.slice(0, 5).map(toProfilePrediction)
  };
}
