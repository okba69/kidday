// Supabase database types
// This file can be auto-generated using: npx supabase gen types typescript

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          name: string | null;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      children: {
        Row: {
          id: string;
          owner_id: string;
          name: string;
          date_of_birth: string | null;
          photo_url: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          name: string;
          date_of_birth?: string | null;
          photo_url?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          name?: string;
          date_of_birth?: string | null;
          photo_url?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      memberships: {
        Row: {
          id: string;
          child_id: string;
          user_id: string;
          role: 'ADMIN' | 'CONTRIBUTOR' | 'READER';
          created_at: string;
        };
        Insert: {
          id?: string;
          child_id: string;
          user_id: string;
          role?: 'ADMIN' | 'CONTRIBUTOR' | 'READER';
          created_at?: string;
        };
        Update: {
          id?: string;
          child_id?: string;
          user_id?: string;
          role?: 'ADMIN' | 'CONTRIBUTOR' | 'READER';
          created_at?: string;
        };
      };
      events: {
        Row: {
          id: string;
          child_id: string;
          author_id: string | null;
          type:
            | 'FEEDING'
            | 'SLEEP'
            | 'DIAPER'
            | 'MEDICATION'
            | 'MOOD'
            | 'ACTIVITY'
            | 'HEALTH';
          start_at: string;
          end_at: string | null;
          payload: Json;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          child_id: string;
          author_id?: string | null;
          type:
            | 'FEEDING'
            | 'SLEEP'
            | 'DIAPER'
            | 'MEDICATION'
            | 'MOOD'
            | 'ACTIVITY'
            | 'HEALTH';
          start_at?: string;
          end_at?: string | null;
          payload?: Json;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          child_id?: string;
          author_id?: string | null;
          type?:
            | 'FEEDING'
            | 'SLEEP'
            | 'DIAPER'
            | 'MEDICATION'
            | 'MOOD'
            | 'ACTIVITY'
            | 'HEALTH';
          start_at?: string;
          end_at?: string | null;
          payload?: Json;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      comments: {
        Row: {
          id: string;
          event_id: string;
          author_id: string | null;
          text: string;
          emoji: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          event_id: string;
          author_id?: string | null;
          text: string;
          emoji?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          event_id?: string;
          author_id?: string | null;
          text?: string;
          emoji?: string | null;
          created_at?: string;
        };
      };
      shares: {
        Row: {
          id: string;
          child_id: string;
          role: 'ADMIN' | 'CONTRIBUTOR' | 'READER';
          token: string;
          expires_at: string;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          child_id: string;
          role: 'ADMIN' | 'CONTRIBUTOR' | 'READER';
          token?: string;
          expires_at: string;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          child_id?: string;
          role?: 'ADMIN' | 'CONTRIBUTOR' | 'READER';
          token?: string;
          expires_at?: string;
          created_by?: string | null;
          created_at?: string;
        };
      };
      email_jobs: {
        Row: {
          id: string;
          type: 'DAILY_SUMMARY' | 'MEDICATION_REMINDER';
          payload: Json;
          scheduled_for: string;
          sent_at: string | null;
          error: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          type: 'DAILY_SUMMARY' | 'MEDICATION_REMINDER';
          payload?: Json;
          scheduled_for: string;
          sent_at?: string | null;
          error?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          type?: 'DAILY_SUMMARY' | 'MEDICATION_REMINDER';
          payload?: Json;
          scheduled_for?: string;
          sent_at?: string | null;
          error?: string | null;
          created_at?: string;
        };
      };
    };
    Views: Record<string, never>;
    Functions: {
      user_has_child_access: {
        Args: { child_uuid: string };
        Returns: boolean;
      };
      get_user_role_for_child: {
        Args: { child_uuid: string };
        Returns: 'ADMIN' | 'CONTRIBUTOR' | 'READER' | null;
      };
      cleanup_expired_shares: {
        Args: Record<string, never>;
        Returns: number;
      };
      delete_user_account: {
        Args: { user_uuid: string };
        Returns: boolean;
      };
    };
    Enums: {
      membership_role: 'ADMIN' | 'CONTRIBUTOR' | 'READER';
      event_type:
        | 'FEEDING'
        | 'SLEEP'
        | 'DIAPER'
        | 'MEDICATION'
        | 'MOOD'
        | 'ACTIVITY'
        | 'HEALTH';
      email_job_type: 'DAILY_SUMMARY' | 'MEDICATION_REMINDER';
    };
  };
}
