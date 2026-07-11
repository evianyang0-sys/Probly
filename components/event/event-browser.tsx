"use client";

import { useMemo, useState } from "react";
import { EventCard } from "@/components/event/event-card";
import { CategoryChips } from "@/components/event/category-chips";
import { useProblyState } from "@/components/state/probly-state-provider";
import type { CategoryKey, EventStatus } from "@/lib/types";

const statusOptions: Array<{ value: "all" | EventStatus; label: string }> = [
  { value: "all", label: "全部状态" },
  { value: "active", label: "进行中" },
  { value: "closed", label: "等待验证" },
  { value: "resolved", label: "已验证" },
  { value: "invalid", label: "无效" }
];

const sortOptions: Array<{ value: "hot" | "deadline"; label: string }> = [
  { value: "hot", label: "热度优先" },
  { value: "deadline", label: "临近截止" }
];

export function EventBrowser({ compact }: { compact: boolean }) {
  const { events: allEvents } = useProblyState();
  const [selectedCategory, setSelectedCategory] = useState<"all" | CategoryKey>("all");
  const [selectedStatus, setSelectedStatus] = useState<"all" | EventStatus>("all");
  const [sortKey, setSortKey] = useState<"hot" | "deadline">("hot");
  const visibleEvents = useMemo(
    () => {
      const filteredEvents = allEvents.filter((event) => {
        const categoryMatched = selectedCategory === "all" || event.category === selectedCategory;
        const statusMatched = selectedStatus === "all" || event.status === selectedStatus;
        return categoryMatched && statusMatched;
      });

      return [...filteredEvents].sort((first, second) =>
        sortKey === "deadline"
          ? first.closeSortOrder - second.closeSortOrder
          : second.participantCount - first.participantCount
      );
    },
    [allEvents, selectedCategory, selectedStatus, sortKey]
  );
  const events = compact ? visibleEvents.slice(0, 3) : visibleEvents;

  return (
    <section className={compact ? "event-browser event-browser-compact" : "event-browser"}>
      <div className="browser-heading">
        <div>
          <p className="section-kicker">探索分类</p>
          <h2>{compact ? "热门未来事件" : "正在形成的群体预期"}</h2>
        </div>
        <span className="result-count">{visibleEvents.length} 个事件</span>
      </div>
      <CategoryChips selected={selectedCategory} onChange={setSelectedCategory} />
      {!compact ? (
        <div className="event-browser-controls">
          <div className="segment-row" aria-label="事件状态筛选">
            {statusOptions.map((option) => (
              <button
                className={selectedStatus === option.value ? "segment-button segment-active" : "segment-button"}
                key={option.value}
                onClick={() => setSelectedStatus(option.value)}
                type="button"
              >
                {option.label}
              </button>
            ))}
          </div>
          <div className="segment-row" aria-label="事件排序">
            {sortOptions.map((option) => (
              <button
                className={sortKey === option.value ? "segment-button segment-active" : "segment-button"}
                key={option.value}
                onClick={() => setSortKey(option.value)}
                type="button"
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      ) : null}
      {events.length > 0 ? (
        <div className={compact ? "event-grid event-grid-compact" : "event-grid"}>
          {events.map((event) => (
            <EventCard event={event} key={event.id} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <span>目前没有符合收录规则的事件</span>
          <p>我们会优先收录截止时间与可验证结果都清晰的未来事件。</p>
        </div>
      )}
    </section>
  );
}
