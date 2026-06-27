"use client";

import Link from "next/link";
import { ArrowRight, CircleHelp, TimerReset, UsersRound } from "lucide-react";
import { useMemo, useState } from "react";
import { CategoryChips } from "@/components/event/category-chips";
import { EventCard } from "@/components/event/event-card";
import { useMockProbly } from "@/components/state/mock-probly-provider";
import { ProbabilityRing } from "@/components/ui/probability-visuals";
import { getCommunityProbability } from "@/lib/community-probability";
import { categoryOptions } from "@/lib/mock-data";
import type { CategoryKey } from "@/lib/types";

export function HomeExperience() {
  const { events, sessionPredictionCount } = useMockProbly();
  const [selectedCategory, setSelectedCategory] = useState<"all" | CategoryKey>("all");
  const visibleEvents = useMemo(
    () =>
      events.filter(
        (event) =>
          event.status === "active" &&
          (selectedCategory === "all" || event.category === selectedCategory)
      ),
    [events, selectedCategory]
  );
  const waitingEvents = useMemo(
    () =>
      events.filter(
        (event) =>
          event.status === "closed" &&
          (selectedCategory === "all" || event.category === selectedCategory)
      ),
    [events, selectedCategory]
  );
  const leadEvent = visibleEvents[0] ?? null;
  const selectedLabel =
    selectedCategory === "all"
      ? "全部领域"
      : categoryOptions.find((item) => item.key === selectedCategory)?.label;
  const selectedCategoryEvents = events.filter((event) =>
    selectedCategory === "all" ? true : event.category === selectedCategory
  );

  return (
    <div className="home-dashboard-page">
      <section className="home-dashboard-title">
        <div>
          <p className="eyebrow">群体洞察，更聪明的明天</p>
          <h1>今日值得判断</h1>
        </div>
        <p>优先查看结果可验证、正在形成群体预期的未来事件。</p>
      </section>

      <section className="home-dashboard">
        <div className="today-events">
          <div className="today-events-heading">
            <div>
              <span className="section-kicker">筛选领域</span>
              <strong>{selectedLabel} · {visibleEvents.length} 个进行中事件</strong>
            </div>
            <Link className="text-link" href="/events">
              探索全部
              <ArrowRight size={16} />
            </Link>
          </div>
          <CategoryChips selected={selectedCategory} onChange={setSelectedCategory} />
          {visibleEvents.length > 0 ? (
            <div className="home-event-list">
              {visibleEvents.slice(0, 5).map((event) => (
                <EventCard dense event={event} key={event.id} />
              ))}
            </div>
          ) : (
            <div className="empty-state home-empty-state">
              <span>目前没有符合收录规则的事件</span>
              <p>我们会优先收录截止时间与可验证结果都清晰的未来事件。</p>
            </div>
          )}
          {waitingEvents.length > 0 ? (
            <section className="waiting-events">
              <div className="waiting-events-heading">
                <span className="section-kicker">等待验证</span>
                <strong>{waitingEvents.length} 个已截止事件</strong>
              </div>
              <div className="waiting-event-list">
                {waitingEvents.slice(0, 2).map((event) => (
                  <EventCard dense event={event} key={event.id} />
                ))}
              </div>
            </section>
          ) : null}
        </div>

        <aside className="today-summary surface-card">
          <div className="signal-card-heading">
            <div>
              <span className="section-kicker">今日群体预期</span>
              <h2>{leadEvent ? `${leadEvent.categoryLabel}事件更受关注` : "暂无可汇总事件"}</h2>
            </div>
            <CircleHelp size={17} aria-label="社区概率说明" />
          </div>
          {leadEvent ? (
            <>
              <div className="signal-card-body">
                <ProbabilityRing yesProbability={getCommunityProbability(leadEvent)} />
                <div>
                  <span>当前最受关注</span>
                  <strong>{leadEvent.title}</strong>
                  <p>{leadEvent.participantCount.toLocaleString()} 人参与判断</p>
                </div>
              </div>
              <div className="signal-stat-row">
                <div>
                  <span>本次会话提交</span>
                  <strong>{sessionPredictionCount}</strong>
                </div>
                <div>
                  <span>等待验证</span>
                  <strong>{waitingEvents.length}</strong>
                </div>
              </div>
              <div className="summary-footer">
                <span><UsersRound size={14} /> {selectedCategoryEvents.reduce((total, event) => total + event.participantCount, 0).toLocaleString()} 位参与者</span>
                <span><TimerReset size={14} /> 结果持续验证中</span>
              </div>
            </>
          ) : (
            <div className="summary-empty">
              <span>这个分类暂时没有进行中的未来事件。</span>
              <p>可以切换到其他领域，或在事件列表查看已验证与等待验证的事件。</p>
            </div>
          )}
        </aside>
      </section>
    </div>
  );
}

