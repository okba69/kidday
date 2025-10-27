import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { createClient } from "@/lib/supabase/server";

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
    <div className="min-h-screen bg-[var(--color-background)]">
      <header className="border-b border-[var(--color-border)] bg-white">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
          <Link
            href="/app"
            className="text-2xl font-semibold tracking-tight text-slate-900"
          >
            KidDay
          </Link>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium text-slate-900">{displayName}</p>
              {secondaryLine ? (
                <p className="text-xs text-slate-500">{secondaryLine}</p>
              ) : null}
            </div>
            <Avatar className="size-10 border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
              {profile?.avatar_url ? (
                <AvatarImage
                  src={profile.avatar_url}
                  alt={profile?.name ?? "Account avatar"}
                />
              ) : null}
              <AvatarFallback className="bg-[var(--color-secondary)] text-slate-700">
                {initials}
              </AvatarFallback>
            </Avatar>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-6 py-10">{children}</main>
    </div>
  );
}
