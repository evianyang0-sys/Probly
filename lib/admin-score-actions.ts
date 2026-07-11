"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdminUser } from "@/lib/user-auth";
import { recalculateAllUserScores } from "@/lib/forecast-score-persistence";

export async function refreshAllUserScoresAction() {
  await requireAdminUser();

  const updatedUsers = await recalculateAllUserScores();

  revalidatePath("/leaderboard");
  revalidatePath("/admin/events");
  for (const user of updatedUsers) {
    revalidatePath(`/users/${user.handle}`);
  }

  redirect(`/admin/events?scoreRefresh=${updatedUsers.length}`);
}
