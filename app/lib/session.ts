import { cookies } from "next/headers";
import { randomBytes } from "crypto";

type Session = { user: string; password: string };

// les sessions disparaissent si on redémarre le serveur
const sessions = new Map<string, Session>();

export async function getSession(): Promise<Session | null> {
  const id = (await cookies()).get("tictax")?.value;
  if (!id) return null;
  return sessions.get(id) ?? null;
}

export async function setSession(user: string, password: string) {
  const id = randomBytes(16).toString("hex");
  sessions.set(id, { user: user.toUpperCase(), password });
  (await cookies()).set("tictax", id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  });
}

export async function clearSession() {
  const jar = await cookies();
  const id = jar.get("tictax")?.value;
  if (id) sessions.delete(id);
  jar.delete("tictax");
}
