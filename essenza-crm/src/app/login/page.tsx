import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isDemo, missingProductionDb } from "@/db";
import { DEMO_PASSWORD, DEMO_USERS } from "@/db/seed";
import type { LangMode } from "@/lib/enums";
import { currentUser } from "@/lib/server/session";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "登录 · Accedi" };

export default async function LoginPage() {
  const jar = await cookies();
  const lang = (jar.get("essenza_lang")?.value as LangMode | undefined) ?? "dual";
  if (missingProductionDb()) return <LoginForm initialLang={lang} demo={null} noDatabase />;
  if (await currentUser()) redirect("/");
  const demo = isDemo();
  return <LoginForm initialLang={lang} demo={demo ? { users: DEMO_USERS.map((u) => ({ email: u.email, role: u.role, name: u.name })), password: DEMO_PASSWORD } : null} />;
}
