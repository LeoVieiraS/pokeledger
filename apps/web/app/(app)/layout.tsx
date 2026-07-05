import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { NavBar } from "@/components/app-shell/nav-bar";
import { auth } from "@/lib/auth";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-poke-ink-50 dark:bg-poke-ink-900">
      <NavBar userName={session.user.name ?? session.user.email ?? ""} />
      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
    </div>
  );
}
