import { prisma } from "@/lib/prisma";
import type { CategoryKey, EventStatus, VerifiedOutcome } from "@/lib/types";

const dateTimeFormatter = new Intl.DateTimeFormat("zh-CN", {
  timeZone: "Asia/Hong_Kong",
  year: "numeric",
  month: "long",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false
});

export type AdminCategoryOption = {
  key: CategoryKey;
  label: string;
  detail: string;
};

export type AdminEventRecord = {
  id: string;
  title: string;
  description: string;
  categoryKey: CategoryKey;
  categoryLabel: string;
  status: EventStatus;
  startDate: string;
  closeDate: string;
  resolutionDate: string;
  closeTime: string;
  resolutionRule: string;
  resolutionSource: string;
  verifiedOutcome?: VerifiedOutcome;
  outcomeSummary: string;
  invalidReason: string;
  participantCount: number;
};

function toDateInput(value: Date) {
  return value.toISOString().slice(0, 10);
}

function toAdminEventRecord(event: Awaited<ReturnType<typeof prisma.futureEvent.findMany>>[number]): AdminEventRecord {
  return {
    id: event.id,
    title: event.title,
    description: event.description,
    categoryKey: event.categoryKey as CategoryKey,
    categoryLabel: event.categoryLabel,
    status: event.status as EventStatus,
    startDate: toDateInput(event.startsAt),
    closeDate: toDateInput(event.closesAt),
    resolutionDate: toDateInput(event.expectedResolutionAt),
    closeTime: dateTimeFormatter.format(event.closesAt),
    resolutionRule: event.resolutionRule,
    resolutionSource: event.resolutionSource,
    verifiedOutcome: event.verifiedOutcome === "yes" || event.verifiedOutcome === "no" ? event.verifiedOutcome : undefined,
    outcomeSummary: event.outcomeSummary ?? "",
    invalidReason: event.invalidReason ?? "",
    participantCount: event.participantCount
  };
}

export async function getAdminEventPageData() {
  const [events, categories] = await Promise.all([
    prisma.futureEvent.findMany({
      orderBy: [{ updatedAt: "desc" }, { closesAt: "asc" }]
    }),
    prisma.category.findMany({
      orderBy: { key: "asc" }
    })
  ]);

  return {
    events: events.map(toAdminEventRecord),
    categories: categories.map((category) => ({
      key: category.key as CategoryKey,
      label: category.label,
      detail: category.detail
    }))
  };
}