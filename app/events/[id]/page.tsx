import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { EventDetail } from "@/components/event/event-detail";
import { futureEvents } from "@/lib/mock-data";

export default async function EventDetailPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const event = futureEvents.find((item) => item.id === id);

  if (!event) {
    notFound();
  }

  return (
    <AppShell>
      <EventDetail eventId={event.id} />
    </AppShell>
  );
}
