import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { calculateForecastScore, type ForecastScoringPrediction } from "@/lib/forecast-scoring";

type PredictionWithEvent = Prisma.PredictionGetPayload<{
  include: {
    event: true;
  };
}>;

type UserWithPredictions = Prisma.UserGetPayload<{
  include: {
    predictions: {
      include: {
        event: true;
      };
    };
  };
}>;

function toScoringPrediction(prediction: PredictionWithEvent): ForecastScoringPrediction {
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

function getUpdatedUserScore(user: UserWithPredictions) {
  const score = calculateForecastScore(user.predictions.map(toScoringPrediction));

  return {
    abilityRating: score.abilityRating,
    forecastQualityScore: score.forecastQualityScore,
    reputationScore: score.reputationScore
  };
}

export async function recalculateUserScores(userIds: string[]) {
  const uniqueUserIds = [...new Set(userIds)].filter(Boolean);

  if (uniqueUserIds.length === 0) {
    return [];
  }

  const users = await prisma.user.findMany({
    where: {
      id: { in: uniqueUserIds }
    },
    include: {
      predictions: {
        include: {
          event: true
        },
        orderBy: { submittedAt: "desc" }
      }
    }
  });

  if (users.length === 0) {
    return [];
  }

  await prisma.$transaction(
    users.map((user) =>
      prisma.user.update({
        where: { id: user.id },
        data: getUpdatedUserScore(user)
      })
    )
  );

  return users.map((user) => ({
    handle: user.handle,
    id: user.id
  }));
}

export async function recalculateUserScoresForEvent(eventId: string) {
  const predictions = await prisma.prediction.findMany({
    where: { eventId },
    select: { userId: true }
  });

  return recalculateUserScores(predictions.map((prediction) => prediction.userId));
}

export async function recalculateAllUserScores() {
  const users = await prisma.user.findMany({
    select: { id: true }
  });

  return recalculateUserScores(users.map((user) => user.id));
}
