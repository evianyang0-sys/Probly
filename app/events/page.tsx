import { AppShell } from "@/components/layout/app-shell";
import { EventBrowser } from "@/components/event/event-browser";

export default function EventsPage() {
  return (
    <AppShell>
      <section className="page-heading">
        <div>
          <p className="eyebrow">探索未来事件</p>
          <h1>每个判断，都在事实出现前留下信号。</h1>
          <p>按关注领域浏览正在形成的群体预期。</p>
        </div>
      </section>
      <EventBrowser compact={false} />
    </AppShell>
  );
}
