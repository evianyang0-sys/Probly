import type { EventStatus } from "@/lib/types";

const allowedTransitions: Record<EventStatus, readonly EventStatus[]> = {
  draft: ["draft", "active", "invalid"],
  active: ["active", "closed", "invalid"],
  closed: ["closed", "resolved", "invalid"],
  resolved: [],
  invalid: []
};

export function getEventTransitionError(currentStatus: EventStatus | null, nextStatus: EventStatus) {
  if (!currentStatus) {
    return nextStatus === "draft" || nextStatus === "active"
      ? null
      : "新事件只能保存为草稿或进行中";
  }

  if (currentStatus === "resolved" || currentStatus === "invalid") {
    return "已验证或无效事件已经锁定，不能再次修改";
  }

  return allowedTransitions[currentStatus].includes(nextStatus)
    ? null
    : "请按创建、进行中、已截止、已验证的顺序更新事件阶段";
}

export function isEventDefinitionLocked(status: EventStatus) {
  return status === "closed" || status === "resolved" || status === "invalid";
}

export function isTerminalEventStatus(status: EventStatus) {
  return status === "resolved" || status === "invalid";
}

export function getPublicEventStatus(status: EventStatus, closesAt: Date, now = new Date()): EventStatus {
  return status === "active" && closesAt.getTime() <= now.getTime() ? "closed" : status;
}

export function canSelectEventStatus(currentStatus: EventStatus | null, nextStatus: EventStatus) {
  return getEventTransitionError(currentStatus, nextStatus) === null;
}
