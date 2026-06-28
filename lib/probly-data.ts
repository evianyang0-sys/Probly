import { prisma } from "@/lib/prisma";
import { CURRENT_USER_ID } from "@/lib/current-user";
import { getCommunityProbability } from "@/lib/community-probability";
import type { FutureEvent, MockPrediction, MyPredictionGroup, MyPredictionGroupKey, MyPredictionItem, PredictionSnapshot } from "@/lib/types";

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
    userId: string;
    choice: string;
    confidencePoints: number;
    communityProbabilityAtSubmission: number;
    submittedAt: Date;
    reason: string;
  }>;
}): FutureEvent {
  const samplePredictionRecord = event.predictions?.find((prediction) => prediction.userId === CURRENT_USER_ID);
  const samplePrediction = samplePredictionRecord ? toSnapshot(samplePredictionRecord) : undefined;
  const trend = parseJsonArray(event.trendJson).map(Number).filter(Number.isFinite);
  const storedReasonsYes = parseJsonArray(event.reasonsYesJson);
  const storedReasonsNo = parseJsonArray(event.reasonsNoJson);
  const recentReasons = event.predictions ?? [];
  const recentReasonsYes = recentReasons
    .filter((prediction) => prediction.choice === "yes" && prediction.reason.trim())
    .map((prediction) => prediction.reason.trim());
  const recentReasonsNo = recentReasons
    .filter((prediction) => prediction.choice === "no" && prediction.reason.trim())
    .map((prediction) => prediction.reason.trim());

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
    reasonsYes: recentReasonsYes.length > 0 ? recentReasonsYes.slice(0, 3) : storedReasonsYes,
    reasonsNo: recentReasonsNo.length > 0 ? recentReasonsNo.slice(0, 3) : storedReasonsNo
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

const myPredictionGroupMeta: Array<Omit<MyPredictionGroup, "items">> = [
  {
    key: "active",
    title: "进行中的预测",
    detail: "仍可观察社区预期变化",
    emptyText: "暂无进行中的预测。"
  },
  {
    key: "waiting",
    title: "等待验证",
    detail: "事件已截止，等待结算来源确认",
    emptyText: "暂无等待验证的事件。"
  },
  {
    key: "resolved",
    title: "已验证结果",
    detail: "回看事实如何回应当时的判断",
    emptyText: "暂无已验证的预测。"
  },
  {
    key: "invalid",
    title: "无效事件",
    detail: "条件无法可靠验证，不判定命中",
    emptyText: "暂无无效事件。"
  }
];

async function getCurrentUserPredictionRecords() {
  return prisma.prediction.findMany({
    where: {
      userId: CURRENT_USER_ID,
      event: { is: publicEventWhere }
    },
    include: { event: true },
    orderBy: { submittedAt: "desc" }
  });
}

type CurrentUserPredictionRecord = Awaited<ReturnType<typeof getCurrentUserPredictionRecords>>[number];

function roundProbability(value: number) {
  return Math.round(value * 10) / 10;
}

function getVerifiedOutcome(value: string | null): MyPredictionItem["verifiedOutcome"] {
  return value === "yes" || value === "no" ? value : undefined;
}

function getMyPredictionResult(prediction: CurrentUserPredictionRecord): {
  groupKey: MyPredictionGroupKey;
  resultLabel: string;
  resultTone: MyPredictionItem["resultTone"];
} {
  const { event } = prediction;

  if (event.status === "invalid") {
    return {
      groupKey: "invalid",
      resultLabel: "事件无效",
      resultTone: "invalid"
    };
  }

  if (event.status === "resolved") {
    const verifiedOutcome = getVerifiedOutcome(event.verifiedOutcome);
    if (!verifiedOutcome) {
      return {
        groupKey: "waiting",
        resultLabel: "等待验证",
        resultTone: "waiting"
      };
    }

    const matched = verifiedOutcome === prediction.choice;
    return {
      groupKey: "resolved",
      resultLabel: matched ? "预期被验证" : "预期被违背",
      resultTone: matched ? "verified" : "missed"
    };
  }

  if (event.status === "closed") {
    return {
      groupKey: "waiting",
      resultLabel: "等待验证",
      resultTone: "waiting"
    };
  }

  return {
    groupKey: "active",
    resultLabel: "进行中",
    resultTone: "active"
  };
}

function toMyPredictionItem(prediction: CurrentUserPredictionRecord): {
  groupKey: MyPredictionGroupKey;
  item: MyPredictionItem;
} {
  const { event } = prediction;
  const currentCommunityProbability = roundProbability(
    getCommunityProbability({
      yesConfidencePoints: event.yesConfidencePoints,
      noConfidencePoints: event.noConfidencePoints
    })
  );
  const result = getMyPredictionResult(prediction);

  return {
    groupKey: result.groupKey,
    item: {
      id: prediction.id,
      eventId: prediction.eventId,
      title: event.title,
      categoryLabel: event.categoryLabel,
      status: event.status as MyPredictionItem["status"],
      choice: prediction.choice === "no" ? "no" : "yes",
      confidence: prediction.confidencePoints,
      reason: prediction.reason,
      submittedAt: formatDate(prediction.submittedAt),
      closeTime: formatDateTime(event.closesAt),
      resolutionTime: formatDateTime(event.expectedResolutionAt),
      communityProbabilityAtSubmission: prediction.communityProbabilityAtSubmission,
      currentCommunityProbability,
      probabilityChange: roundProbability(currentCommunityProbability - prediction.communityProbabilityAtSubmission),
      resultLabel: result.resultLabel,
      resultTone: result.resultTone,
      verifiedOutcome: getVerifiedOutcome(event.verifiedOutcome),
      outcomeSummary: event.outcomeSummary ?? undefined,
      invalidReason: event.invalidReason ?? undefined
    }
  };
}

export async function getCurrentUserPredictionGroups(): Promise<MyPredictionGroup[]> {
  const predictions = await getCurrentUserPredictionRecords();
  const groupedItems = new Map<MyPredictionGroupKey, MyPredictionItem[]>(
    myPredictionGroupMeta.map((group) => [group.key, []])
  );

  for (const prediction of predictions) {
    const { groupKey, item } = toMyPredictionItem(prediction);
    groupedItems.get(groupKey)?.push(item);
  }

  return myPredictionGroupMeta.map((group) => ({
    ...group,
    items: groupedItems.get(group.key) ?? []
  }));
}

export async function getInitialProblyState() {
  const [events, predictions] = await Promise.all([
    prisma.futureEvent.findMany({
      where: publicEventWhere,
      orderBy: [{ status: "asc" }, { participantCount: "desc" }],
      include: {
        predictions: {
          take: 10,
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
        take: 10,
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
        take: 10,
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
