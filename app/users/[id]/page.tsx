import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { UserProfile } from "@/components/user/user-profile";
import { getUserProfileByHandle } from "@/lib/leaderboard-data";

export default async function UserPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = await getUserProfileByHandle(id);

  if (!profile) {
    notFound();
  }

  return (
    <AppShell>
      <UserProfile representativePredictions={profile.representativePredictions} user={profile.user} />
    </AppShell>
  );
}
