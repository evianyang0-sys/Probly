"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdminUser } from "@/lib/user-auth";
import { getEventTransitionError, isEventDefinitionLocked } from "@/lib/event-lifecycle";
import { prisma } from "@/lib/prisma";
import { recalculateUserScoresForEvent } from "@/lib/forecast-score-persistence";
import type { CategoryKey, EventStatus, VerifiedOutcome } from "@/lib/types";

const defaultImages: Record<CategoryKey, { imageUrl: string; imageAlt: string }> = {
  finance: {
    imageUrl: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=320&q=80",
    imageAlt: "公共经济数据图表"
  },
  sports: {
    imageUrl: "https://images.unsplash.com/photo-1538805060514-97d9cc17730c?auto=format&fit=crop&w=320&q=80",
    imageAlt: "运动场上的选手"
  },
  breaking: {
    imageUrl: "https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=320&q=80",
    imageAlt: "公共档案资料"
  },
  esports: {
    imageUrl: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=320&q=80",
    imageAlt: "电竞比赛现场"
  },
  culture: {
    imageUrl: "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=320&q=80",
    imageAlt: "电影放映设备"
  },
  technology: {
    imageUrl: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=320&q=80",
    imageAlt: "科技产品设备"
  },
  weather: {
    imageUrl: "https://images.unsplash.com/photo-1519692933481-e162a57d6721?auto=format&fit=crop&w=320&q=80",
    imageAlt: "雨天城市街道"
  }
};

const validStatuses = new Set<EventStatus>(["draft", "active", "closed", "resolved", "invalid"]);
const validOutcomes = new Set<VerifiedOutcome>(["yes", "no"]);

function getString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function redirectToAdmin({
  eventId,
  saved,
  error
}: {
  eventId?: string;
  saved?: "created" | "updated";
  error?: string;
}): never {
  const params = new URLSearchParams();
  if (eventId) {
    params.set("event", eventId);
  }
  if (saved) {
    params.set("saved", saved);
  }
  if (error) {
    params.set("error", error);
  }

  redirect(`/admin/events${params.size ? `?${params.toString()}` : ""}`);
}

function requireString(formData: FormData, key: string, label: string, eventId?: string) {
  const value = getString(formData, key);
  if (!value) {
    redirectToAdmin({ eventId, error: `${label}不能为空` });
  }
  return value;
}

function parseEventDate(formData: FormData, key: string, label: string, time: string, eventId?: string) {
  const value = requireString(formData, key, label, eventId);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    redirectToAdmin({ eventId, error: `${label}格式不正确` });
  }

  return new Date(`${value}T${time}:00+08:00`);
}

function getStatus(formData: FormData, eventId?: string): EventStatus {
  const status = getString(formData, "status") as EventStatus;
  if (!validStatuses.has(status)) {
    redirectToAdmin({ eventId, error: "事件阶段不正确" });
  }
  return status;
}

function getVerifiedOutcome(formData: FormData, eventId?: string): VerifiedOutcome {
  const outcome = getString(formData, "verifiedOutcome") as VerifiedOutcome;
  if (!validOutcomes.has(outcome)) {
    redirectToAdmin({ eventId, error: "最终结果不正确" });
  }
  return outcome;
}

function createEventId(title: string) {
  const slug = title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);

  return `${slug || "event"}-${Date.now().toString(36)}`;
}

function revalidateEventPaths(eventId: string) {
  revalidatePath("/");
  revalidatePath("/events");
  revalidatePath(`/events/${eventId}`);
  revalidatePath("/me/predictions");
  revalidatePath("/leaderboard");
  revalidatePath("/admin/events");
}

export async function saveAdminEventAction(formData: FormData) {
  const adminUser = await requireAdminUser();

  const requestedEventId = getString(formData, "eventId");
  const eventId = requestedEventId || undefined;
  const status = getStatus(formData, eventId);
  const title = requireString(formData, "title", "事件标题", eventId);
  const description = requireString(formData, "description", "事件说明", eventId);
  const categoryKey = requireString(formData, "categoryKey", "事件分类", eventId) as CategoryKey;
  const startsAt = parseEventDate(formData, "startDate", "开始日期", "09:00", eventId);
  const closesAt = parseEventDate(formData, "closeDate", "截止日期", "23:59", eventId);
  const expectedResolutionAt = parseEventDate(formData, "resolutionDate", "预计验证日期", "18:00", eventId);
  const resolutionRule = requireString(formData, "resolutionRule", "结算规则", eventId);
  const resolutionSource = requireString(formData, "resolutionSource", "结算来源", eventId);
  const outcomeSummary = getString(formData, "outcomeSummary");
  const invalidReason = getString(formData, "invalidReason");

  if (startsAt >= closesAt) {
    redirectToAdmin({ eventId, error: "截止日期必须晚于开始日期" });
  }
  if (closesAt > expectedResolutionAt) {
    redirectToAdmin({ eventId, error: "预计验证日期不能早于截止日期" });
  }
  if (status === "resolved" && !outcomeSummary) {
    redirectToAdmin({ eventId, error: "已验证事件需要填写结果说明" });
  }
  if (status === "invalid" && !invalidReason) {
    redirectToAdmin({ eventId, error: "无效事件需要填写无效原因" });
  }

  const existingEvent = eventId ? await prisma.futureEvent.findUnique({ where: { id: eventId } }) : null;
  if (eventId && !existingEvent) {
    redirectToAdmin({ error: "没有找到要编辑的事件" });
  }

  const currentStatus = existingEvent?.status;
  if (currentStatus && !validStatuses.has(currentStatus as EventStatus)) {
    redirectToAdmin({ eventId, error: "当前事件阶段不正确" });
  }

  const transitionError = getEventTransitionError((currentStatus as EventStatus | undefined) ?? null, status);
  if (transitionError) {
    redirectToAdmin({ eventId, error: transitionError });
  }

  const definitionLocked = existingEvent
    ? isEventDefinitionLocked(existingEvent.status as EventStatus)
    : false;
  const nextCategoryKey = definitionLocked ? existingEvent!.categoryKey as CategoryKey : categoryKey;
  const nextClosesAt = definitionLocked ? existingEvent!.closesAt : closesAt;
  const category = await prisma.category.findUnique({ where: { key: nextCategoryKey } });

  if (!category) {
    redirectToAdmin({ eventId, error: "事件分类不存在" });
  }
  if (status === "resolved" && nextClosesAt > new Date()) {
    redirectToAdmin({ eventId, error: "事件截止后才能录入验证结果" });
  }

  const nextEventId = eventId ?? createEventId(title);
  const verifiedOutcome = status === "resolved" ? getVerifiedOutcome(formData, eventId) : null;
  const image = defaultImages[nextCategoryKey];

  await prisma.$transaction(async (tx) => {
    if (existingEvent) {
      await tx.futureEvent.update({
        where: { id: nextEventId },
        data: {
          title: definitionLocked ? existingEvent.title : title,
          description: definitionLocked ? existingEvent.description : description,
          categoryKey: nextCategoryKey,
          categoryLabel: category.label,
          status,
          startsAt: definitionLocked ? existingEvent.startsAt : startsAt,
          closesAt: nextClosesAt,
          expectedResolutionAt: definitionLocked ? existingEvent.expectedResolutionAt : expectedResolutionAt,
          resolutionRule: definitionLocked ? existingEvent.resolutionRule : resolutionRule,
          resolutionSource: definitionLocked ? existingEvent.resolutionSource : resolutionSource,
          verifiedOutcome,
          outcomeSummary: status === "resolved" ? outcomeSummary : null,
          invalidReason: status === "invalid" ? invalidReason : null,
          resolvedAt: status === "resolved" || status === "invalid" ? existingEvent.resolvedAt ?? new Date() : null,
          imageUrl: definitionLocked ? existingEvent.imageUrl : image.imageUrl,
          imageAlt: definitionLocked ? existingEvent.imageAlt : image.imageAlt
        }
      });
    } else {
      await tx.futureEvent.create({
        data: {
          id: nextEventId,
          title,
          description,
          categoryKey: nextCategoryKey,
          categoryLabel: category.label,
          status,
          startsAt,
          closesAt,
          expectedResolutionAt,
          resolutionRule,
          resolutionSource,
          verifiedOutcome,
          outcomeSummary: status === "resolved" ? outcomeSummary : null,
          invalidReason: status === "invalid" ? invalidReason : null,
          resolvedAt: status === "resolved" || status === "invalid" ? new Date() : null,
          yesConfidencePoints: 0,
          noConfidencePoints: 0,
          participantCount: 0,
          trendJson: JSON.stringify([]),
          imageUrl: image.imageUrl,
          imageAlt: image.imageAlt,
          reasonsYesJson: JSON.stringify([]),
          reasonsNoJson: JSON.stringify([]),
          createdByUserId: adminUser.id
        }
      });
    }

    if (status === "resolved" && verifiedOutcome) {
      await Promise.all([
        tx.prediction.updateMany({
          where: { eventId: nextEventId, choice: "yes" },
          data: { isCorrect: verifiedOutcome === "yes" }
        }),
        tx.prediction.updateMany({
          where: { eventId: nextEventId, choice: "no" },
          data: { isCorrect: verifiedOutcome === "no" }
        })
      ]);
    } else {
      await tx.prediction.updateMany({
        where: { eventId: nextEventId },
        data: { isCorrect: null }
      });
    }
  });

  const updatedUsers = await recalculateUserScoresForEvent(nextEventId);

  revalidateEventPaths(nextEventId);
  for (const user of updatedUsers) {
    revalidatePath(`/users/${user.handle}`);
  }
  redirectToAdmin({ eventId: nextEventId, saved: existingEvent ? "updated" : "created" });
}
