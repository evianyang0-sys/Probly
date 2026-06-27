import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { EventDetail } from "@/components/event/event-detail";
import { getEventById } from "@/lib/probly-data";

export default async function EventDetailPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const event = await getEventById(id);

  if (!event) {
    notFound();
  }

  return (
    <AppShell>
      <EventDetail eventId={event.id} />
    </AppShell>
  );
}
