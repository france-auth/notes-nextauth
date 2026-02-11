// src/lib/getSessionUser.ts
import { authOptions } from "./authOptions";
import { getServerSession } from "next-auth";

export async function getSessionUser() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id as string | undefined;

  if (!session || !userId) {
    return null;
  }

  return { id: userId, email: session.user?.email ?? "" };
}
