import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { AdminEventForm } from "@/components/admin/admin-event-form";
import { getEventStatusLabel } from "@/lib/event-status";
import { getAdminEventPageData } from "@/lib/admin-events";

type AdminEventsPageProps = {
  searchParams: Promise<{
    event?: string;
    saved?: string;
    error?: string;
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

export default async function AdminEventsPage({ searchParams }: AdminEventsPageProps) {
  const [{ event: selectedEventId, saved, error }, { events, categories }] = await Promise.all([
    searchParams,
    getAdminEventPageData()
  ]);
  const selectedEvent = events.find((event) => event.id === selectedEventId);
  const notice = getNotice(saved, error);

  return (
    <AppShell>
      <section className="page-heading admin-heading">
        <div>
          <p className="eyebrow">内容管理</p>
          <h1>维护清晰、可验证的未来事件。</h1>
          <p>每一条事件都需要明确的截止时间、结算规则与结算来源。</p>
        </div>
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
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>事件</th>
                  <th>分类</th>
                  <th>截止时间</th>
                  <th>状态</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                {events.map((event) => (
                  <tr key={event.id}>
                    <td>
                      <strong>{event.title}</strong>
                      <span>{event.participantCount.toLocaleString()} 人参与</span>
                    </td>
                    <td>{event.categoryLabel}</td>
                    <td>{event.closeTime}</td>
                    <td>
                      <span className={`status-chip status-${event.status}`}>{getEventStatusLabel(event.status)}</span>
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