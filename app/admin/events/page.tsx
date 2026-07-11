import Link from "next/link";
import { UsersRound } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { AdminEventForm } from "@/components/admin/admin-event-form";
import { requireAdminUser } from "@/lib/user-auth";
import { refreshAllUserScoresAction } from "@/lib/admin-score-actions";
import { getEventStatusLabel } from "@/lib/event-status";
import { getAdminEventPageData } from "@/lib/admin-events";

const adminStatusSummary = ["draft", "active", "closed", "resolved", "invalid"] as const;

type AdminEventsPageProps = {
  searchParams: Promise<{
    event?: string;
    saved?: string;
    error?: string;
    scoreRefresh?: string;
  }>;
};

function getNotice(saved?: string, error?: string) {
  if (error) {
    return { tone: "error" as const, text: error };
  }
  if (saved === "created") {
    return { tone: "success" as const, text: "事件已创建并写入本地数据库。" };
  }
  if (saved === "updated") {
    return { tone: "success" as const, text: "事件已更新，相关页面数据会重新读取。" };
  }
  return undefined;
}

function getScoreNotice(scoreRefresh?: string) {
  if (!scoreRefresh) {
    return undefined;
  }

  const count = Number(scoreRefresh);
  if (!Number.isFinite(count)) {
    return "预测能力评分已重算。";
  }

  return `已按当前预测记录重算 ${count.toLocaleString()} 位用户的预测能力评分。`;
}

export default async function AdminEventsPage({ searchParams }: AdminEventsPageProps) {
  await requireAdminUser();

  const [{ event: selectedEventId, saved, error, scoreRefresh }, { events, categories }] = await Promise.all([
    searchParams,
    getAdminEventPageData()
  ]);
  const selectedEvent = events.find((event) => event.id === selectedEventId);
  const notice = getNotice(saved, error);
  const scoreNotice = getScoreNotice(scoreRefresh);
  const statusSummary = adminStatusSummary.map((status) => ({
    status,
    label: getEventStatusLabel(status),
    count: events.filter((event) => event.status === status).length
  }));

  return (
    <AppShell>
      <section className="page-heading admin-heading">
        <div>
          <p className="eyebrow">内容管理</p>
          <h1>维护清晰、可验证的未来事件。</h1>
          <p>每一条事件都需要明确的截止时间、结算规则与结算来源。</p>
        </div>
        <Link className="admin-secondary-action" href="/admin/users">
          <UsersRound size={15} />
          账号管理
        </Link>
      </section>
      <section className="admin-layout">
        <div className="admin-table-card surface-card">
          <div className="card-section-heading">
            <div>
              <p className="section-kicker">事件列表</p>
              <h2>当前收录事件</h2>
            </div>
            <span className="count-badge">{events.length} 条</span>
          </div>
          <div className="admin-status-strip" aria-label="事件状态概览">
            {statusSummary.map((item) => (
              <div key={item.status}>
                <span>{item.label}</span>
                <strong>{item.count}</strong>
              </div>
            ))}
          </div>
          <div className="admin-maintenance-strip">
            <div className="admin-maintenance-copy">
              <span>评分维护</span>
              <strong>按当前预测记录重算用户预测能力</strong>
            </div>
            {scoreNotice ? <div className="admin-message admin-success">{scoreNotice}</div> : null}
            <form action={refreshAllUserScoresAction} className="admin-maintenance-form">
              <button className="admin-secondary-action" type="submit">
                重算全部用户评分
              </button>
            </form>
          </div>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>事件</th>
                  <th>分类与状态</th>
                  <th>时间线</th>
                  <th>参与人数</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                {events.map((event) => (
                  <tr key={event.id}>
                    <td className="admin-event-cell">
                      <strong>{event.title}</strong>
                      <span>{event.description}</span>
                    </td>
                    <td>
                      <div className="admin-taxonomy">
                        <span>{event.categoryLabel}</span>
                        <span className={`status-chip status-${event.status}`}>{getEventStatusLabel(event.status)}</span>
                      </div>
                    </td>
                    <td>
                      <div className="admin-time-stack">
                        <span>开始 {event.startDate}</span>
                        <span>截止 {event.closeTime}</span>
                        <span>验证 {event.resolutionDate}</span>
                      </div>
                    </td>
                    <td>
                      <strong className="admin-participant-count">{event.participantCount.toLocaleString()}</strong>
                    </td>
                    <td>
                      <Link className="admin-inline-link" href={`/admin/events?event=${event.id}`}>
                        编辑
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <AdminEventForm
          categories={categories}
          key={selectedEvent?.id ?? "new-event"}
          notice={notice}
          selectedEvent={selectedEvent}
        />
      </section>
    </AppShell>
  );
}
