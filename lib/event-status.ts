import type { EventStatus } from "@/lib/types";

const statusLabels: Record<EventStatus, string> = {
  draft: "草稿",
  active: "进行中",
  closed: "已截止",
  resolved: "已验证",
  invalid: "无效"
};

export function getEventStatusLabel(status: EventStatus) {
  return statusLabels[status];
}
