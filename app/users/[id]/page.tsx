import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { UserProfile } from "@/components/user/user-profile";
import { profileUsers } from "@/lib/mock-data";

export default async function UserPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const profileUser = profileUsers.find((user) => user.id === id);

  if (!profileUser) {
    notFound();
  }

  return (
    <AppShell>
      <UserProfile user={profileUser} />
    </AppShell>
  );
}
