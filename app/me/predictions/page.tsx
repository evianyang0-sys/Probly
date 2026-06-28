import { AppShell } from "@/components/layout/app-shell";
import { MyPredictions } from "@/components/user/my-predictions";
import { getCurrentUserPredictionGroups } from "@/lib/probly-data";

export const dynamic = "force-dynamic";

export default async function MyPredictionsPage() {
  const groups = await getCurrentUserPredictionGroups();

  return (
    <AppShell>
      <MyPredictions groups={groups} />
    </AppShell>
  );
}
