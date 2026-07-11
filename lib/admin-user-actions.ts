"use server";

import { randomUUID } from "node:crypto";
import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdminUser } from "@/lib/user-auth";
import { hashUserPassword } from "@/lib/user-auth-token";
import { defaultNewUserAvatarUrl, validateUserInvitation } from "@/lib/user-invitation-rules";

function redirectToUsers(params: { created?: string; error?: string }): never {
  const searchParams = new URLSearchParams();
  if (params.created) {
    searchParams.set("created", params.created);
  }
  if (params.error) {
    searchParams.set("error", params.error);
  }
  redirect(`/admin/users${searchParams.size ? `?${searchParams}` : ""}`);
}

export async function inviteUserAction(formData: FormData) {
  await requireAdminUser("/admin/users");

  const validation = validateUserInvitation({
    name: formData.get("name"),
    handle: formData.get("handle"),
    password: formData.get("password")
  });
  if (!validation.ok) {
    redirectToUsers({ error: "请检查姓名、用户名和密码格式" });
  }

  const { name, handle, password } = validation.value;
  const passwordHash = await hashUserPassword(password);

  try {
    await prisma.user.create({
      data: {
        id: `user-${randomUUID()}`,
        name,
        handle,
        role: "user",
        avatarUrl: defaultNewUserAvatarUrl,
        credential: {
          create: { passwordHash }
        }
      }
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      redirectToUsers({ error: "这个用户名已经存在" });
    }
    throw error;
  }

  revalidatePath("/admin/users");
  revalidatePath("/leaderboard");
  redirectToUsers({ created: handle });
}
