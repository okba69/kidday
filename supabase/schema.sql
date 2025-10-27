-- KidDay Web Database Schema
-- PostgreSQL + Supabase RLS
-- EU Region deployment

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==============================================
-- TABLES
-- ==============================================

-- Users table (extends Supabase auth.users)
CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Children profiles
CREATE TABLE public.children (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  date_of_birth DATE,
  photo_url TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Role enum
CREATE TYPE membership_role AS ENUM ('ADMIN', 'CONTRIBUTOR', 'READER');

-- Memberships (access control)
CREATE TABLE public.memberships (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  child_id UUID REFERENCES public.children(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  role membership_role NOT NULL DEFAULT 'READER',
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(child_id, user_id)
);

-- Event types enum
CREATE TYPE event_type AS ENUM (
  'FEEDING',
  'SLEEP',
  'DIAPER',
  'MEDICATION',
  'MOOD',
  'ACTIVITY',
  'HEALTH'
);

-- Events table
CREATE TABLE public.events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  child_id UUID REFERENCES public.children(id) ON DELETE CASCADE NOT NULL,
  author_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  type event_type NOT NULL,
  start_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  end_at TIMESTAMPTZ,
  payload JSONB DEFAULT '{}'::jsonb,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  CHECK (end_at IS NULL OR end_at >= start_at),
  CHECK (start_at >= NOW() - INTERVAL '30 days')
);

-- Comments on events
CREATE TABLE public.comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID REFERENCES public.events(id) ON DELETE CASCADE NOT NULL,
  author_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  text TEXT NOT NULL,
  emoji TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Sharing links
CREATE TABLE public.shares (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  child_id UUID REFERENCES public.children(id) ON DELETE CASCADE NOT NULL,
  role membership_role NOT NULL,
  token TEXT UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(32), 'base64'),
  expires_at TIMESTAMPTZ NOT NULL,
  created_by UUID REFERENCES public.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  CHECK (expires_at > created_at)
);

-- Email job types enum
CREATE TYPE email_job_type AS ENUM ('DAILY_SUMMARY', 'MEDICATION_REMINDER');

-- Email jobs queue
CREATE TABLE public.email_jobs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type email_job_type NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  scheduled_for TIMESTAMPTZ NOT NULL,
  sent_at TIMESTAMPTZ,
  error TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- ==============================================
-- INDEXES
-- ==============================================

CREATE INDEX idx_children_owner ON public.children(owner_id);
CREATE INDEX idx_memberships_child ON public.memberships(child_id);
CREATE INDEX idx_memberships_user ON public.memberships(user_id);
CREATE INDEX idx_events_child ON public.events(child_id);
CREATE INDEX idx_events_start_at ON public.events(start_at DESC);
CREATE INDEX idx_events_type ON public.events(type);
CREATE INDEX idx_comments_event ON public.comments(event_id);
CREATE INDEX idx_shares_token ON public.shares(token);
CREATE INDEX idx_email_jobs_scheduled ON public.email_jobs(scheduled_for) WHERE sent_at IS NULL;

-- ==============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================

-- Enable RLS on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.children ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shares ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_jobs ENABLE ROW LEVEL SECURITY;

-- ===== USERS POLICIES =====
-- Users can read and update their own profile
CREATE POLICY users_select_own ON public.users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY users_update_own ON public.users
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY users_insert_own ON public.users
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Users can see profiles of other members in shared children
CREATE POLICY users_select_shared ON public.users
  FOR SELECT USING (
    id IN (
      SELECT m.user_id FROM public.memberships m
      WHERE m.child_id IN (
        SELECT child_id FROM public.memberships
        WHERE user_id = auth.uid()
      )
    )
  );

-- ===== CHILDREN POLICIES =====
-- Users can read children they own or have membership to
CREATE POLICY children_select ON public.children
  FOR SELECT USING (user_has_child_access(id));

-- Only owners can create children
CREATE POLICY children_insert ON public.children
  FOR INSERT WITH CHECK (owner_id = auth.uid());

-- Only owners can update children
CREATE POLICY children_update ON public.children
  FOR UPDATE USING (owner_id = auth.uid());

-- Only owners can delete children
CREATE POLICY children_delete ON public.children
  FOR DELETE USING (owner_id = auth.uid());

-- ===== MEMBERSHIPS POLICIES =====
-- Users can see memberships for children they have access to
CREATE POLICY memberships_select ON public.memberships
  FOR SELECT USING (user_has_child_access(child_id));

-- Only admins can create memberships
CREATE POLICY memberships_insert ON public.memberships
  FOR INSERT WITH CHECK (
    child_id IN (
      SELECT id FROM public.children WHERE owner_id = auth.uid()
    ) OR
    child_id IN (
      SELECT child_id FROM public.memberships
      WHERE user_id = auth.uid() AND role = 'ADMIN'
    )
  );

-- Only admins can delete memberships
CREATE POLICY memberships_delete ON public.memberships
  FOR DELETE USING (
    child_id IN (
      SELECT id FROM public.children WHERE owner_id = auth.uid()
    ) OR
    child_id IN (
      SELECT child_id FROM public.memberships
      WHERE user_id = auth.uid() AND role = 'ADMIN'
    )
  );

-- ===== EVENTS POLICIES =====
-- Helper function to check user access to child
CREATE OR REPLACE FUNCTION user_has_child_access(child_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.children WHERE id = child_uuid AND owner_id = auth.uid()
  ) OR EXISTS (
    SELECT 1 FROM public.memberships
    WHERE child_id = child_uuid AND user_id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Users can read events for children they have access to
CREATE POLICY events_select ON public.events
  FOR SELECT USING (user_has_child_access(child_id));

-- Contributors and admins can create events
CREATE POLICY events_insert ON public.events
  FOR INSERT WITH CHECK (
    user_has_child_access(child_id) AND
    (
      child_id IN (SELECT id FROM public.children WHERE owner_id = auth.uid()) OR
      child_id IN (
        SELECT child_id FROM public.memberships
        WHERE user_id = auth.uid() AND role IN ('ADMIN', 'CONTRIBUTOR')
      )
    )
  );

-- Users can update their own events if they're contributors/admins
CREATE POLICY events_update ON public.events
  FOR UPDATE USING (
    author_id = auth.uid() AND
    user_has_child_access(child_id) AND
    (
      child_id IN (SELECT id FROM public.children WHERE owner_id = auth.uid()) OR
      child_id IN (
        SELECT child_id FROM public.memberships
        WHERE user_id = auth.uid() AND role IN ('ADMIN', 'CONTRIBUTOR')
      )
    )
  );

-- Users can delete their own events if they're contributors/admins
CREATE POLICY events_delete ON public.events
  FOR DELETE USING (
    author_id = auth.uid() AND
    user_has_child_access(child_id) AND
    (
      child_id IN (SELECT id FROM public.children WHERE owner_id = auth.uid()) OR
      child_id IN (
        SELECT child_id FROM public.memberships
        WHERE user_id = auth.uid() AND role IN ('ADMIN', 'CONTRIBUTOR')
      )
    )
  );

-- ===== COMMENTS POLICIES =====
-- Users can read comments on events they have access to
CREATE POLICY comments_select ON public.comments
  FOR SELECT USING (
    event_id IN (
      SELECT id FROM public.events WHERE user_has_child_access(child_id)
    )
  );

-- Users can create comments on events they have access to
CREATE POLICY comments_insert ON public.comments
  FOR INSERT WITH CHECK (
    event_id IN (
      SELECT id FROM public.events WHERE user_has_child_access(child_id)
    )
  );

-- Users can delete their own comments
CREATE POLICY comments_delete ON public.comments
  FOR DELETE USING (author_id = auth.uid());

-- ===== SHARES POLICIES =====
-- Only admins/owners can view shares for their children
CREATE POLICY shares_select ON public.shares
  FOR SELECT USING (
    child_id IN (
      SELECT id FROM public.children WHERE owner_id = auth.uid()
    ) OR
    child_id IN (
      SELECT child_id FROM public.memberships
      WHERE user_id = auth.uid() AND role = 'ADMIN'
    )
  );

-- Only admins/owners can create shares
CREATE POLICY shares_insert ON public.shares
  FOR INSERT WITH CHECK (
    child_id IN (
      SELECT id FROM public.children WHERE owner_id = auth.uid()
    ) OR
    child_id IN (
      SELECT child_id FROM public.memberships
      WHERE user_id = auth.uid() AND role = 'ADMIN'
    )
  );

-- Only creators can delete shares
CREATE POLICY shares_delete ON public.shares
  FOR DELETE USING (created_by = auth.uid());

-- ===== EMAIL JOBS POLICIES =====
-- Service role only (no user policies needed)
-- These will be managed by Edge Functions with service role key

-- ==============================================
-- TRIGGERS
-- ==============================================

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_children_updated_at BEFORE UPDATE ON public.children
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_events_updated_at BEFORE UPDATE ON public.events
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Auto-create user profile on auth signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Auto-create admin membership when child is created
CREATE OR REPLACE FUNCTION public.handle_new_child()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.memberships (child_id, user_id, role)
  VALUES (NEW.id, NEW.owner_id, 'ADMIN');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_child_created
  AFTER INSERT ON public.children
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_child();

-- ==============================================
-- FUNCTIONS FOR APP LOGIC
-- ==============================================

-- Get user role for a child
CREATE OR REPLACE FUNCTION get_user_role_for_child(child_uuid UUID)
RETURNS membership_role AS $$
DECLARE
  user_role membership_role;
BEGIN
  -- Check if owner
  IF EXISTS (SELECT 1 FROM public.children WHERE id = child_uuid AND owner_id = auth.uid()) THEN
    RETURN 'ADMIN';
  END IF;

  -- Check membership
  SELECT role INTO user_role
  FROM public.memberships
  WHERE child_id = child_uuid AND user_id = auth.uid();

  RETURN user_role;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Cleanup expired shares (to be called by cron)
CREATE OR REPLACE FUNCTION cleanup_expired_shares()
RETURNS INTEGER AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  DELETE FROM public.shares WHERE expires_at < NOW();
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Delete user account and all data (GDPR compliance)
CREATE OR REPLACE FUNCTION delete_user_account(user_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
  -- Only allow users to delete their own account
  IF user_uuid != auth.uid() THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  -- Delete children owned by user (cascades to events, comments, etc.)
  DELETE FROM public.children WHERE owner_id = user_uuid;

  -- Delete memberships
  DELETE FROM public.memberships WHERE user_id = user_uuid;

  -- Delete user profile
  DELETE FROM public.users WHERE id = user_uuid;

  -- Delete auth user (must be done by service role)
  -- This should be called from an Edge Function

  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==============================================
-- GRANT PERMISSIONS
-- ==============================================

-- Grant authenticated users access to tables
GRANT SELECT, INSERT, UPDATE, DELETE ON public.users TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.children TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.memberships TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.events TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.comments TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.shares TO authenticated;

-- Grant service role full access
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO service_role;

-- ==============================================
-- COMMENTS (Documentation)
-- ==============================================

COMMENT ON TABLE public.users IS 'User profiles (extends auth.users)';
COMMENT ON TABLE public.children IS 'Child profiles managed by parents';
COMMENT ON TABLE public.memberships IS 'Access control for children (ADMIN, CONTRIBUTOR, READER)';
COMMENT ON TABLE public.events IS 'Daily events (feeding, sleep, diaper, medication, mood, activity, health)';
COMMENT ON TABLE public.comments IS 'Comments on events with optional emoji';
COMMENT ON TABLE public.shares IS 'Temporary access links (24h default, renewable)';
COMMENT ON TABLE public.email_jobs IS 'Email queue for daily summaries and medication reminders';

COMMENT ON COLUMN public.events.payload IS 'JSONB payload specific to event type (see schema docs)';
COMMENT ON COLUMN public.events.start_at IS 'Event start time (default: now, max 30 days retroactive)';
COMMENT ON COLUMN public.events.end_at IS 'Optional end time (for duration-based events like sleep)';
