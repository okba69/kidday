import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Dashboard - KidDay",
  description:
    "Overview of your children, caregivers, and daily activity timeline.",
};

function getInitials(name: string | null, fallback?: string) {
  if (name && name.trim().length > 0) {
    const parts = name.trim().split(/\s+/);
    return parts
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || fallback?.slice(0, 2).toUpperCase() || "U";
  }

  if (fallback) {
    return fallback.slice(0, 2).toUpperCase();
  }

  return "U";
}

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    redirect("/signin");
  }

  const { data: profile } = await supabase
    .from("users")
    .select("name, email, avatar_url")
    .eq("id", session.user.id)
    .single();

  const displayName = profile?.name?.trim() || session.user.email || "You";
  const secondaryLine =
    profile?.name && session.user.email ? session.user.email : null;
  const initials = getInitials(profile?.name ?? null, session.user.email ?? undefined);

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-tr from-[var(--bg-gradient-start)] via-[var(--bg-gradient-mid)] to-[var(--bg-gradient-end)]" />
        <div className="absolute inset-0 opacity-70" style={{ backgroundImage: "var(--grid-bg)" }} />
        <div className="absolute -top-48 -left-40 h-96 w-96 rounded-full bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.35),transparent)] blur-3xl" />
        <div className="absolute top-1/3 right-[-20%] h-96 w-[55%] rounded-full bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.25),transparent_60%)] blur-3xl" />
      </div>

      <header className="sticky top-0 z-30 border-b border-white/40 bg-[var(--color-surface)]/80 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-6 py-3">
          <Link
            href="/app"
            className="group relative flex items-center gap-3 rounded-full border border-white/80 bg-white/90 px-4 py-2 shadow-md transition-transform hover:-translate-y-0.5"
          >
            <span className="rounded-full bg-gradient-to-br from-indigo-500 to-sky-500 px-3 py-1 text-sm font-semibold text-white shadow-inner">
              KidDay
            </span>
            <span className="hidden text-sm font-medium text-slate-600 sm:inline">
              Care Dashboard
            </span>
          </Link>

          <div className="flex items-center gap-3 rounded-full border border-white/70 bg-white/80 px-3 py-1.5 shadow-sm backdrop-blur">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-900">{displayName}</p>
              {secondaryLine ? (
                <p className="text-xs text-slate-500">{secondaryLine}</p>
              ) : (
                <p className="text-xs text-slate-400">Magic link user</p>
              )}
            </div>
            <Avatar className="size-10 border border-white/70 shadow-sm">
              {profile?.avatar_url ? (
                <AvatarImage
                  src={profile.avatar_url}
                  alt={profile?.name ?? "Account avatar"}
                />
              ) : null}
              <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-sky-500 text-white">
                {initials}
              </AvatarFallback>
            </Avatar>
          </div>
        </div>
      </header>

      <main className={cn("relative z-10 mx-auto w-full px-6 py-10", "max-w-[88rem]")}>
        {children}
      </main>
    </div>
  );
}
