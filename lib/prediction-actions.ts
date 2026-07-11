"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/user-auth";
import { calculateCommunityProbability } from "@/lib/community-probability";
import {
  canAcceptPrediction,
  getChinaDayBounds,
  getRemainingConfidencePoints,
  validatePredictionInput
} from "@/lib/prediction-rules";
import type { PredictionChoice } from "@/lib/types";

type SubmitPredictionInput = {
  eventId: string;
  choice: PredictionChoice;
  confidence: number;
  reason: string;
};

const dateFormatter = new Intl.DateTimeFormat("zh-CN", {
  timeZone: "Asia/Hong_Kong",
  year: "numeric",
  month: "long",
  day: "numeric"
});

function parseTrend(value: string) {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.map(Number).filter(Number.isFinite) : [];
  } catch {
    return [];
  }
}

export async function submitPredictionAction(input: SubmitPredictionInput) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return { ok: false as const, reason: "unauthenticated" as const };
  }

  const validation = validatePredictionInput(input);
  if (!validation.ok) {
    return { ok: false as const, reason: "invalid_submission" as const };
  }

  const { eventId, choice, confidence, reason } = validation.value;
  const userId = currentUser.id;
  const submittedAt = new Date();
  const dayBounds = getChinaDayBounds(submittedAt);
  const predictionId = `prediction-${userId}-${eventId}`;

  try {
    const result = await prisma.$transaction(async (tx) => {
      const [existingPrediction, event] = await Promise.all([
        tx.prediction.findUnique({
          where: {
            userId_eventId: {
              userId,
              eventId
            }
          }
        }),
        tx.futureEvent.findUnique({ where: { id: eventId } })
      ]);

      if (existingPrediction) {
        return { ok: false as const, reason: "already_submitted" as const };
      }
      if (!event || !canAcceptPrediction(event.status, event.closesAt, submittedAt)) {
        return { ok: false as const, reason: "event_not_active" as const };
      }

      const [databaseUser, confidencePointUsage] = await Promise.all([
        tx.user.findUnique({
          where: { id: userId },
          select: { dailyConfidencePoints: true }
        }),
        tx.confidencePointRecord.aggregate({
          where: {
            userId,
            amount: { lt: 0 },
            createdAt: {
              gte: dayBounds.start,
              lt: dayBounds.end
            }
          },
          _sum: { amount: true }
        })
      ]);

      if (!databaseUser) {
        return { ok: false as const, reason: "user_not_found" as const };
      }

      const remainingConfidencePoints = getRemainingConfidencePoints(
        databaseUser.dailyConfidencePoints,
        confidencePointUsage._sum.amount ?? 0
      );
      if (remainingConfidencePoints < confidence) {
        return {
          ok: false as const,
          reason: "insufficient_confidence_points" as const,
          remainingConfidencePoints
        };
      }

      const summary = calculateCommunityProbability({
        yesConfidencePoints: event.yesConfidencePoints,
        noConfidencePoints: event.noConfidencePoints,
        choice,
        confidence
      });
      const nextParticipantCount = event.participantCount + 1;

      await tx.prediction.create({
        data: {
          id: predictionId,
          userId,
          eventId,
          choice,
          confidencePoints: confidence,
          reason,
          communityProbabilityAtSubmission: summary.before,
          submittedAt
        }
      });

      await tx.futureEvent.update({
        where: { id: eventId },
        data: {
          yesConfidencePoints: summary.yesConfidencePoints,
          noConfidencePoints: summary.noConfidencePoints,
          participantCount: nextParticipantCount,
          trendJson: JSON.stringify([...parseTrend(event.trendJson).slice(-7), summary.after])
        }
      });

      await tx.eventProbabilitySnapshot.create({
        data: {
          eventId,
          yesProbability: summary.after,
          noProbability: 100 - summary.after,
          yesConfidencePoints: summary.yesConfidencePoints,
          noConfidencePoints: summary.noConfidencePoints,
          participantCount: nextParticipantCount
        }
      });

      await tx.confidencePointRecord.create({
        data: {
          userId,
          eventId,
          predictionId,
          amount: -confidence,
          reason: "prediction_submission"
        }
      });

      return {
        ok: true as const,
        summary,
        participantCount: nextParticipantCount,
        remainingConfidencePoints: remainingConfidencePoints - confidence
      };
    });

    if (!result.ok) {
      return result;
    }

    revalidatePath("/");
    revalidatePath("/events");
    revalidatePath(`/events/${eventId}`);
    revalidatePath("/me/predictions");

    return {
      ok: true as const,
      prediction: {
        id: predictionId,
        userId,
        eventId,
        choice,
        confidence,
        reason,
        communityProbabilityAtSubmission: result.summary.before,
        submittedAt: dateFormatter.format(submittedAt)
      },
      summary: result.summary,
      participantCount: result.participantCount,
      remainingConfidencePoints: result.remainingConfidencePoints
    };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { ok: false as const, reason: "already_submitted" as const };
    }
    throw error;
  }
}
