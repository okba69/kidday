import { redirect } from "next/navigation";
import Link from "next/link";
import { Baby, Plus } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import type { MembershipRole } from "@/lib/types";
import { AddChildDialog } from "./AddChildDialog";

type MembershipRow = {
  role: MembershipRole;
  child: {
    id: string;
    name: string;
    date_of_birth: string | null;
    photo_url: string | null;
    notes: string | null;
    owner_id: string;
    created_at: string;
  } | null;
};

const ROLE_LABELS: Record<MembershipRole, string> = {
  ADMIN: "Admin access",
  CONTRIBUTOR: "Contributor access",
  READER: "Reader access",
};

function formatDate(value: string | null) {
  if (!value) return null;

  try {
    return new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(
      new Date(value),
    );
  } catch {
    return null;
  }
}

function childInitials(name: string) {
  if (!name.trim()) return "KC";

  const parts = name.trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-3xl border border-white/60 bg-white/80 py-16 text-center shadow-lg backdrop-blur">
      <Baby className="h-12 w-12 text-indigo-500" aria-hidden />
      <div className="space-y-1">
        <h3 className="text-xl font-semibold text-slate-900">No children yet</h3>
        <p className="text-sm text-slate-500">
          Add a child to start tracking daily activities and collaborating with
          caregivers.
        </p>
      </div>
      <AddChildDialog
        trigger={(
          <Button className="gap-2 rounded-full bg-indigo-600 px-5 py-2 text-base font-semibold shadow-md hover:bg-indigo-500">
            <Plus className="h-4 w-4" aria-hidden />
            Add child
          </Button>
        )}
      />
    </div>
  );
}

export default async function AppPage() {
  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    redirect("/signin");
  }

  const { data: memberships, error } = await supabase
    .from("memberships")
    .select(
      `
        role,
        child:child_id (
          id,
          name,
          date_of_birth,
          photo_url,
          notes,
          owner_id,
          created_at
        )
      `,
    )
    .eq("user_id", session.user.id)
    .order("child(created_at)", { ascending: true });

  if (error) {
    throw new Error(`Unable to load children: ${error.message}`);
  }

  const childrenMap = new Map<
    string,
    NonNullable<MembershipRow["child"]> & { role: MembershipRole }
  >();

  for (const entry of memberships ?? []) {
    if (entry.child) {
      childrenMap.set(entry.child.id, {
        ...entry.child,
        role: entry.role,
      });
    }
  }

  const children = Array.from(childrenMap.values());

  return (
    <div className="space-y-10 pb-16">
      <section className="relative overflow-hidden rounded-[2.5rem] border border-white/70 bg-[var(--color-surface)] p-8 shadow-[var(--shadow-lg)] backdrop-blur md:flex md:items-center md:justify-between md:p-12">
        <div className="pointer-events-none absolute -right-20 top-10 h-56 w-56 rounded-full bg-[radial-gradient(circle_at_center,rgba(79,70,229,0.25),transparent_60%)] blur-3xl" />
        <div className="pointer-events-none absolute -left-16 bottom-4 h-44 w-44 rounded-full bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.2),transparent_60%)] blur-3xl" />
        <div className="space-y-2">
          <span className="inline-flex items-center rounded-full border border-white/60 bg-white/80 px-4 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-indigo-500 shadow-sm">
            Dashboard
          </span>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl md:text-5xl">
            Track every moment together
          </h1>
          <p className="max-w-2xl text-sm text-slate-500 sm:text-base">
            Manage your children, review the timeline, and invite caregivers with a collaborative workspace designed for families and teams.
          </p>
        </div>
        <AddChildDialog
          trigger={(
            <Button className="z-10 w-full gap-2 rounded-full bg-gradient-to-r from-indigo-600 to-sky-500 px-8 py-3 text-base font-semibold text-white shadow-[0_12px_30px_rgba(99,102,241,0.35)] transition hover:brightness-105 sm:w-auto">
              <Plus className="h-4 w-4" aria-hidden />
              Add child
            </Button>
          )}
        />
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-xl font-semibold text-slate-900">Children</h2>
            <p className="max-w-lg text-sm text-slate-500">
              Your shared space to coordinate care, activities, and milestones.
            </p>
          </div>
          <Badge className="rounded-full border border-white/70 bg-white/80 px-3 py-1 text-indigo-500 shadow-sm backdrop-blur" variant="outline">
            {children.length} {children.length === 1 ? "child" : "children"}
          </Badge>
        </div>

        {children.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {children.map((child) => (
              <Card
                key={child.id}
                className="border border-white/60 bg-white/85 shadow-lg transition-transform duration-200 hover:-translate-y-1 hover:shadow-xl"
              >
                <CardHeader className="flex flex-row items-start gap-4">
                  <Avatar className="size-14 border border-white/60 shadow-sm">
                    {child.photo_url ? (
                      <AvatarImage src={child.photo_url} alt={child.name} />
                    ) : null}
                    <AvatarFallback className="bg-indigo-600 text-lg font-semibold text-white">
                      {childInitials(child.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="space-y-1">
                    <CardTitle className="text-lg font-semibold text-slate-900">
                      {child.name}
                    </CardTitle>
                    <CardDescription className="text-sm text-slate-500">
                      {child.owner_id === session.user.id
                        ? "You are the owner"
                        : ROLE_LABELS[child.role]}
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4 text-sm text-slate-500">
                  <p className="flex items-center justify-between">
                    <span className="font-medium text-slate-600">Date of birth</span>
                    <span className="font-semibold text-slate-900">
                      {formatDate(child.date_of_birth) ?? "Not set"}
                    </span>
                  </p>
                  <p className="space-y-1">
                    <span className="font-medium text-slate-600">Notes</span>
                    <span className="block font-semibold text-slate-900">
                      {child.notes?.trim()
                        ? child.notes.length > 140
                          ? `${child.notes.slice(0, 137)}…`
                          : child.notes
                        : "No notes yet"}
                    </span>
                  </p>
                </CardContent>
                <CardFooter className="flex justify-end border-t border-white/60 bg-white/60 px-6 py-4">
                  <Button
                    variant="ghost"
                    className="gap-2 rounded-full text-indigo-600 hover:bg-indigo-100 hover:text-indigo-700"
                    asChild
                  >
                    <Link href={`/app/child/${child.id}`}>
                      View timeline
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
