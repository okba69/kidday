import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  CalendarIcon,
  Clock,
  NotebookPen,
  Plus,
  Users2,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { createClient } from "@/lib/supabase/server";
import type { EventType, MembershipRole } from "@/lib/types";

type PageProps = {
  params: {
    childId: string;
  };
};

type MembershipRow = {
  id: string;
  role: MembershipRole;
  user: {
    id: string;
    name: string | null;
    email: string;
  } | null;
};

type EventRow = {
  id: string;
  type: EventType;
  start_at: string;
  notes: string | null;
  author: {
    id: string;
    name: string | null;
    email: string;
  } | null;
};

const ROLE_LABELS: Record<MembershipRole, string> = {
  ADMIN: "Admin",
  CONTRIBUTOR: "Contributor",
  READER: "Reader",
};

const EVENT_LABELS: Record<EventType, string> = {
  FEEDING: "Feeding",
  SLEEP: "Sleep",
  DIAPER: "Diaper",
  MEDICATION: "Medication",
  MOOD: "Mood",
  ACTIVITY: "Activity",
  HEALTH: "Health",
};

function formatDate(value: string | null | undefined, options?: Intl.DateTimeFormatOptions) {
  if (!value) return null;
  try {
    return new Intl.DateTimeFormat("en", options ?? { dateStyle: "medium" }).format(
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

export default async function ChildDetailPage({ params }: PageProps) {
  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    redirect("/signin");
  }

  const { data: child, error } = await supabase
    .from("children")
    .select(
      `
        id,
        name,
        date_of_birth,
        notes,
        photo_url,
        owner_id,
        created_at,
        memberships:memberships (
          id,
          role,
          user:user_id (
            id,
            name,
            email
          )
        )
      `,
    )
    .eq("id", params.childId)
    .maybeSingle();

  if (error) {
    throw new Error(`Unable to load child: ${error.message}`);
  }

  if (!child) {
    notFound();
  }

  const { data: events, error: eventsError } = await supabase
    .from("events")
    .select(
      `
        id,
        type,
        start_at,
        notes,
        author:author_id (
          id,
          name,
          email
        )
      `,
    )
    .eq("child_id", child.id)
    .order("start_at", { ascending: false })
    .limit(20);

  if (eventsError) {
    throw new Error(`Unable to load events: ${eventsError.message}`);
  }

  const childMembers = (child.memberships ?? []) as unknown as MembershipRow[];
  const childEvents = (events ?? []) as unknown as EventRow[];
  const ownerMembership = childMembers.find((membership) => membership.user?.id === child.owner_id);

  return (
    <div className="space-y-10 pb-16">
      <section className="relative overflow-hidden rounded-[2.25rem] border border-white/70 bg-[var(--color-surface)] p-6 shadow-[var(--shadow-lg)] backdrop-blur md:p-10">
        <div className="pointer-events-none absolute -left-24 top-10 h-56 w-56 rounded-full bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.25),transparent_60%)] blur-3xl" />
        <div className="pointer-events-none absolute -right-32 bottom-8 h-72 w-72 rounded-full bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.2),transparent_65%)] blur-3xl" />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button
            variant="ghost"
            asChild
            className="gap-2 rounded-full border border-white/70 bg-white/80 px-4 py-2 text-sm font-medium text-indigo-600 shadow-sm hover:bg-indigo-100 hover:text-indigo-700"
          >
            <Link href="/app">
              <ArrowLeft className="h-4 w-4" aria-hidden />
              Back to overview
            </Link>
          </Button>
          <span className="text-sm text-slate-500">
            Created on {formatDate(child.created_at) ?? "unknown"}
          </span>
        </div>

        <Card className="mt-6 border border-white/70 bg-white/85 shadow-md">
          <CardHeader className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-5">
              <Avatar className="size-20 border border-white/70 shadow-lg">
                {child.photo_url ? (
                  <AvatarImage src={child.photo_url} alt={child.name} />
                ) : null}
                <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-sky-500 text-lg font-semibold text-white">
                  {childInitials(child.name)}
                </AvatarFallback>
              </Avatar>
              <div className="space-y-3">
                <CardTitle className="text-3xl font-bold text-slate-900">{child.name}</CardTitle>
                <CardDescription className="flex flex-wrap items-center gap-4 text-sm text-slate-500">
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/80 px-3 py-1">
                    <CalendarIcon className="h-4 w-4 text-indigo-500" aria-hidden />
                    <span className="font-medium text-slate-600">
                      {formatDate(child.date_of_birth) ?? "Date not set"}
                    </span>
                  </span>
                  <Separator orientation="vertical" className="hidden h-5 border-white/50 sm:block" />
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/80 px-3 py-1">
                    <Users2 className="h-4 w-4 text-indigo-500" aria-hidden />
                    <span className="font-medium text-slate-600">
                      {childMembers.length} {childMembers.length === 1 ? "member" : "members"}
                    </span>
                  </span>
                </CardDescription>
              </div>
            </div>
            <div className="flex flex-col items-stretch gap-2 sm:flex-row">
              <Button disabled className="gap-2 rounded-full bg-indigo-600 px-5 py-2 font-semibold text-white shadow-sm">
                <PlusIcon aria-hidden />
                Add event (coming soon)
              </Button>
              <Button variant="outline" disabled className="rounded-full border-indigo-200 bg-indigo-50 text-indigo-600">
                Manage members (soon)
              </Button>
            </div>
          </CardHeader>
          {child.notes?.trim() ? (
            <CardContent className="bg-white/70">
              <div className="flex items-start gap-3 rounded-2xl border border-white/60 bg-white/90 p-4 text-sm text-slate-600 shadow-sm">
                <NotebookPen className="mt-1 h-4 w-4 shrink-0 text-indigo-500" aria-hidden />
                <p>{child.notes}</p>
              </div>
            </CardContent>
          ) : null}
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <Card className="border border-white/70 bg-white/85 shadow-md">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg font-semibold text-slate-900">Recent activity</CardTitle>
              <CardDescription className="text-slate-500">
                Timeline entries will appear here.
              </CardDescription>
            </div>
            <Badge className="rounded-full border-none bg-indigo-50 px-3 py-1 text-indigo-600" variant="outline">
              {childEvents.length} events
            </Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            {childEvents.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-indigo-200/70 bg-indigo-50/40 py-10 text-center text-sm text-indigo-600">
                <Clock className="h-6 w-6 text-indigo-500" aria-hidden />
                <p>No events yet. Start by adding your first activity.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {childEvents.map((event) => (
                  <div
                    key={event.id}
                    className="flex flex-col gap-2 rounded-2xl border border-white/60 bg-white/70 p-4 text-sm shadow-sm"
                  >
                    <div className="flex flex-wrap items-center gap-3">
                      <Badge className="rounded-full bg-indigo-100 px-3 py-1 text-indigo-600">
                        {EVENT_LABELS[event.type]}
                      </Badge>
                      <span className="text-slate-500">
                        {formatDate(event.start_at, {
                          dateStyle: "medium",
                          timeStyle: "short",
                        }) ?? "Unknown time"}
                      </span>
                      {event.author ? (
                        <span className="text-slate-400">
                          • {event.author.name ?? event.author.email}
                        </span>
                      ) : null}
                    </div>
                    {event.notes?.trim() ? (
                      <p className="text-slate-500">{event.notes}</p>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border border-white/70 bg-white/85 shadow-md">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-900">Caregivers</CardTitle>
            <CardDescription className="text-slate-500">
              People who can view and contribute.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {childMembers.length === 0 ? (
              <p className="text-sm text-slate-500">
                No caregivers yet. Invite collaborators to share updates.
              </p>
            ) : (
              <div className="space-y-3">
                {childMembers.map((membership) => (
                  <div
                    key={membership.id}
                    className="flex items-center justify-between rounded-2xl border border-white/60 bg-white/70 p-3 shadow-sm"
                  >
                    <div className="flex flex-col">
                      <span className="font-semibold text-slate-800">
                        {membership.user?.name ?? membership.user?.email ?? "Unknown member"}
                      </span>
                      <span className="text-xs text-slate-500">
                        {membership.user?.email}
                      </span>
                    </div>
                    <Badge
                      className={
                        membership.role === "ADMIN"
                          ? "rounded-full bg-indigo-600 text-white"
                          : "rounded-full bg-slate-100 text-slate-700"
                      }
                    >
                      {ROLE_LABELS[membership.role]}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
            {!ownerMembership ? (
              <p className="text-xs text-slate-400">
                Owner membership is hidden if not found. Please verify the membership trigger.
              </p>
            ) : null}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

function PlusIcon(props: React.SVGProps<SVGSVGElement>) {
  return <Plus className="h-4 w-4" aria-hidden {...props} />;
}
