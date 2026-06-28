import { prisma } from "@/lib/prisma";
import { CURRENT_USER_ID } from "@/lib/current-user";
import type { FutureEvent, MockPrediction, PredictionSnapshot } from "@/lib/types";

const dateTimeFormatter = new Intl.DateTimeFormat("zh-CN", {
  timeZone: "Asia/Hong_Kong",
  year: "numeric",
  month: "long",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false
});

const dateFormatter = new Intl.DateTimeFormat("zh-CN", {
  timeZone: "Asia/Hong_Kong",
  year: "numeric",
  month: "long",
  day: "numeric"
});

const publicEventWhere = {
  status: { not: "draft" }
};

function formatDateTime(value: Date) {
  return dateTimeFormatter.format(value).replace(" ", " ");
}

function formatDate(value: Date) {
  return dateFormatter.format(value);
}

function parseJsonArray(value: string) {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

function toSnapshot(prediction: {
  choice: string;
  confidencePoints: number;
  communityProbabilityAtSubmission: number;
  submittedAt: Date;
}): PredictionSnapshot {
  return {
    choice: prediction.choice === "no" ? "no" : "yes",
    confidence: prediction.confidencePoints,
    communityProbabilityAtSubmission: prediction.communityProbabilityAtSubmission,
    submittedAt: formatDate(prediction.submittedAt)
  };
}

export function toFutureEvent(event: Awaited<ReturnType<typeof prisma.futureEvent.findMany>>[number] & {
  predictions?: Array<{
    choice: string;
    confidencePoints: number;
    communityProbabilityAtSubmission: number;
    submittedAt: Date;
  }>;
}): FutureEvent {
  const samplePrediction = event.predictions?.[0] ? toSnapshot(event.predictions[0]) : undefined;
  const trend = parseJsonArray(event.trendJson).map(Number).filter(Number.isFinite);

  return {
    id: event.id,
    title: event.title,
    category: event.categoryKey as FutureEvent["category"],
    categoryLabel: event.categoryLabel,
    description: event.description,
    startTime: formatDateTime(event.startsAt),
    closeTime: formatDateTime(event.closesAt),
    resolutionTime: formatDateTime(event.expectedResolutionAt),
    resolutionRule: event.resolutionRule,
    resolutionSource: event.resolutionSource,
    yesConfidencePoints: event.yesConfidencePoints,
    noConfidencePoints: event.noConfidencePoints,
    closeSortOrder: Number(event.closesAt.toISOString().slice(0, 10).replaceAll("-", "")),
    participantCount: event.participantCount,
    trend: trend.length > 0 ? trend : [0],
    imageUrl: event.imageUrl,
    imageAlt: event.imageAlt,
    status: event.status as FutureEvent["status"],
    verifiedOutcome: event.verifiedOutcome === "yes" || event.verifiedOutcome === "no" ? event.verifiedOutcome : undefined,
    outcomeSummary: event.outcomeSummary ?? undefined,
    invalidReason: event.invalidReason ?? undefined,
    samplePrediction,
    reasonsYes: parseJsonArray(event.reasonsYesJson),
    reasonsNo: parseJsonArray(event.reasonsNoJson)
  };
}

function toMockPrediction(prediction: Awaited<ReturnType<typeof prisma.prediction.findMany>>[number]): MockPrediction {
  return {
    id: prediction.id,
    userId: prediction.userId,
    eventId: prediction.eventId,
    choice: prediction.choice === "no" ? "no" : "yes",
    confidence: prediction.confidencePoints,
    communityProbabilityAtSubmission: prediction.communityProbabilityAtSubmission,
    submittedAt: formatDate(prediction.submittedAt),
    reason: prediction.reason
  };
}

export async function getInitialProblyState() {
  const [events, predictions] = await Promise.all([
    prisma.futureEvent.findMany({
      where: publicEventWhere,
      orderBy: [{ status: "asc" }, { participantCount: "desc" }],
      include: {
        predictions: {
          where: { userId: CURRENT_USER_ID },
          take: 1,
          orderBy: { submittedAt: "desc" }
        }
      }
    }),
    prisma.prediction.findMany({
      where: { userId: CURRENT_USER_ID },
      orderBy: { submittedAt: "desc" }
    })
  ]);

  return {
    currentUserId: CURRENT_USER_ID,
    events: events.map(toFutureEvent),
    predictions: predictions.map(toMockPrediction)
  };
}

export async function getAllEvents() {
  const events = await prisma.futureEvent.findMany({
    where: publicEventWhere,
    orderBy: [{ participantCount: "desc" }],
    include: {
      predictions: {
        where: { userId: CURRENT_USER_ID },
        take: 1,
        orderBy: { submittedAt: "desc" }
      }
    }
  });

  return events.map(toFutureEvent);
}

export async function getEventById(eventId: string) {
  const event = await prisma.futureEvent.findFirst({
    where: {
      id: eventId,
      ...publicEventWhere
    },
    include: {
      predictions: {
        where: { userId: CURRENT_USER_ID },
        take: 1,
        orderBy: { submittedAt: "desc" }
      }
    }
  });

  return event ? toFutureEvent(event) : null;
}

export async function getCurrentUserPredictions() {
  const predictions = await prisma.prediction.findMany({
    where: { userId: CURRENT_USER_ID },
    orderBy: { submittedAt: "desc" }
  });

  return predictions.map(toMockPrediction);
}