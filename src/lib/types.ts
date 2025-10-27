// TypeScript types for KidDay Web
// Generated from Supabase schema

export type MembershipRole = 'ADMIN' | 'CONTRIBUTOR' | 'READER';

export type EventType =
  | 'FEEDING'
  | 'SLEEP'
  | 'DIAPER'
  | 'MEDICATION'
  | 'MOOD'
  | 'ACTIVITY'
  | 'HEALTH';

export type EmailJobType = 'DAILY_SUMMARY' | 'MEDICATION_REMINDER';

// Database Tables
export interface User {
  id: string;
  email: string;
  name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Child {
  id: string;
  owner_id: string;
  name: string;
  date_of_birth: string | null;
  photo_url: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Membership {
  id: string;
  child_id: string;
  user_id: string;
  role: MembershipRole;
  created_at: string;
}

export interface Event {
  id: string;
  child_id: string;
  author_id: string | null;
  type: EventType;
  start_at: string;
  end_at: string | null;
  payload: EventPayload;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Comment {
  id: string;
  event_id: string;
  author_id: string | null;
  text: string;
  emoji: string | null;
  created_at: string;
}

export interface Share {
  id: string;
  child_id: string;
  role: MembershipRole;
  token: string;
  expires_at: string;
  created_by: string | null;
  created_at: string;
}

export interface EmailJob {
  id: string;
  type: EmailJobType;
  payload: Record<string, unknown>;
  scheduled_for: string;
  sent_at: string | null;
  error: string | null;
  created_at: string;
}

// Event Payload Types
export interface FeedingPayload {
  method: 'bottle' | 'breast' | 'solid';
  qty_ml?: number;
  side?: 'L' | 'R';
}

export interface SleepPayload {
  quality?: number; // 1-5
  awakenings?: number;
}

export interface DiaperPayload {
  pee: boolean;
  poop: boolean;
  texture?: 'soft' | 'normal' | 'hard';
}

export interface MedicationPayload {
  name: string;
  dose: string;
  reason?: string;
  scheduled_at?: string;
}

export interface MoodPayload {
  scale: number; // 1-5
  emoji: string;
}

export interface ActivityPayload {
  name: string;
  duration_min?: number;
}

export interface HealthPayload {
  temperature_c?: number;
  symptoms?: string[];
}

export type EventPayload =
  | FeedingPayload
  | SleepPayload
  | DiaperPayload
  | MedicationPayload
  | MoodPayload
  | ActivityPayload
  | HealthPayload;

// Extended types with relations
export interface EventWithAuthor extends Event {
  author?: User | null;
  comments?: Comment[];
}

export interface ChildWithMembers extends Child {
  owner?: User;
  memberships?: (Membership & { user?: User })[];
}

// Filter types
export interface TimelineFilters {
  type?: EventType[];
  author?: string[];
  dateRange?: {
    start: Date;
    end: Date;
  };
}

// Form types
export interface CreateChildInput {
  name: string;
  date_of_birth?: string;
  photo_url?: string;
  notes?: string;
}

export interface CreateEventInput {
  child_id: string;
  type: EventType;
  start_at?: string;
  end_at?: string;
  payload: EventPayload;
  notes?: string;
}

export interface CreateShareInput {
  child_id: string;
  role: MembershipRole;
  expires_in_hours?: number; // default 24
}

export interface CreateCommentInput {
  event_id: string;
  text: string;
  emoji?: string;
}
