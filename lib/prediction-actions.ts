"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { CURRENT_USER_ID } from "@/lib/current-user";
import { calculateCommunityProbability } from "@/lib/community-probability";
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
  const confidence = Math.max(1, Math.min(100, Math.round(input.confidence)));
  const choice = input.choice === "no" ? "no" : "yes";
  const reason = input.reason.trim();

  const existingPrediction = await prisma.prediction.findUnique({
    where: {
      userId_eventId: {
        userId: CURRENT_USER_ID,
        eventId: input.eventId
      }
    }
  });

  if (existingPrediction) {
    return { ok: false as const, reason: "already_submitted" as const };
  }

  const event = await prisma.futureEvent.findUnique({
    where: { id: input.eventId }
  });

  if (!event || event.status !== "active") {
    return { ok: false as const, reason: "event_not_active" as const };
  }

  const summary = calculateCommunityProbability({
    yesConfidencePoints: event.yesConfidencePoints,
    noConfidencePoints: event.noConfidencePoints,
    choice,
    confidence
  });
  const nextParticipantCount = event.participantCount + 1;
  const predictionId = `prediction-${CURRENT_USER_ID}-${input.eventId}`;
  const submittedAt = new Date();

  try {
    await prisma.$transaction(async (tx) => {
      await tx.prediction.create({
        data: {
          id: predictionId,
          userId: CURRENT_USER_ID,
          eventId: input.eventId,
          choice,
          confidencePoints: confidence,
          reason,
          communityProbabilityAtSubmission: summary.before,
          submittedAt
        }
      });

      await tx.futureEvent.update({
        where: { id: input.eventId },
        data: {
          yesConfidencePoints: summary.yesConfidencePoints,
          noConfidencePoints: summary.noConfidencePoints,
          participantCount: nextParticipantCount,
          trendJson: JSON.stringify([...parseTrend(event.trendJson).slice(-7), summary.after])
        }
      });

      await tx.eventProbabilitySnapshot.create({
        data: {
          eventId: input.eventId,
          yesProbability: summary.after,
          noProbability: 100 - summary.after,
          yesConfidencePoints: summary.yesConfidencePoints,
          noConfidencePoints: summary.noConfidencePoints,
          participantCount: nextParticipantCount
        }
      });

      await tx.confidencePointRecord.create({
        data: {
          userId: CURRENT_USER_ID,
          eventId: input.eventId,
          predictionId,
          amount: -confidence,
          reason: "prediction_submission"
        }
      });
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { ok: false as const, reason: "already_submitted" as const };
    }
    throw error;
  }

  revalidatePath("/");
  revalidatePath("/events");
  revalidatePath(`/events/${input.eventId}`);
  revalidatePath("/me/predictions");

  return {
    ok: true as const,
    prediction: {
      id: predictionId,
      userId: CURRENT_USER_ID,
      eventId: input.eventId,
      choice,
      confidence,
      reason,
      communityProbabilityAtSubmission: summary.before,
      submittedAt: dateFormatter.format(submittedAt)
    },
    summary,
    participantCount: nextParticipantCount
  };
}