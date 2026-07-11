import { AppShell } from "@/components/layout/app-shell";
import { MyPredictions } from "@/components/user/my-predictions";
import { getCurrentUserPredictionGroups } from "@/lib/probly-data";
import { requireUserSession } from "@/lib/user-auth";

export const dynamic = "force-dynamic";

export default async function MyPredictionsPage() {
  const currentUser = await requireUserSession("/me/predictions");
  const groups = await getCurrentUserPredictionGroups(currentUser.id);

  return (
    <AppShell>
      <MyPredictions groups={groups} />
    </AppShell>
  );
}
