# KidDay Web - Developer Brief

**TL;DR**: Build a child daycare tracking web app. Parents/nannies log daily activities (feeding, sleep, diaper, meds, etc.). Multi-user sharing, GDPR-compliant, 2-3 weeks.

---

## What We're Building

A web app where parents and caregivers track a child's day together:
- Log events: meals, sleep, diaper changes, medication, mood, activities, health
- View timeline of the day
- Share access with temporary links
- Get daily email summaries
- Export data (GDPR)

---

## Tech Stack (Already Set Up)

- **Frontend**: Next.js 14 + TypeScript + Tailwind + Shadcn/UI ✅
- **Backend**: Supabase (PostgreSQL + Auth + Edge Functions) ✅
- **Email**: Resend
- **Deploy**: Vercel + Supabase (EU region)

---

## What's Already Done

1. **Project setup** ✅
   - Next.js 14 configured
   - Tailwind + Shadcn/UI installed
   - TypeScript strict mode

2. **Database schema** ✅
   - Complete SQL in `supabase/schema.sql`
   - 7 tables with RLS policies
   - Triggers and helper functions

3. **Types & validation** ✅
   - `src/lib/types.ts` - TypeScript types
   - `src/lib/validations.ts` - Zod schemas
   - `src/lib/supabase/database.types.ts` - Supabase types

4. **Authentication** ✅
   - Magic link sign-in (passwordless)
   - `/signin` page
   - Auth callback handler
   - Session middleware

5. **UI foundation** ✅
   - Homepage
   - Sign-in page
   - 14 Shadcn components ready
   - Toaster for notifications

6. **Documentation** ✅
   - README.md (comprehensive)
   - DEPLOYMENT.md (step-by-step)
   - PROJECT_STATUS.md (detailed status)

---

## What You Need to Build

### Week 1: Core Features

**Day 1-2: Children Management**
- [ ] Dashboard (`/app`) - list children, add button
- [ ] Create child form (name, DOB, photo)
- [ ] Edit/delete child
- [ ] Child selector component

**Day 3-5: Timeline & Events**
- [ ] Child timeline page (`/child/[id]`)
- [ ] Display events in chronological order
- [ ] Filters: date range, type, author
- [ ] "+ Add Event" floating button
- [ ] Event forms (7 types):
  - Feeding (method, qty, side)
  - Sleep (quality, awakenings, duration)
  - Diaper (pee, poop, texture)
  - Medication (name, dose, reason, time)
  - Mood (scale, emoji)
  - Activity (name, duration)
  - Health (temperature, symptoms)
- [ ] Edit/delete events
- [ ] Real-time updates (optional but nice)

### Week 2: Sharing & Features

**Day 6-7: Sharing System**
- [ ] Create share link (24h expiration)
- [ ] Share link page (`/share/[token]`)
- [ ] Role-based access (ADMIN/CONTRIBUTOR/READER)
- [ ] Member management (invite by email, change role, remove)

**Day 8-9: Comments & Export**
- [ ] Comments under events
- [ ] Add/delete comment
- [ ] Emoji picker
- [ ] CSV export (date range, event types)

**Day 10: Settings**
- [ ] Settings page (`/settings`)
- [ ] Profile (name, avatar)
- [ ] Notification preferences
- [ ] Account deletion (GDPR)

### Week 3: Email & Polish

**Day 11-12: Email Notifications**
- [ ] Resend integration
- [ ] Daily summary Edge Function (8:30 PM)
- [ ] Medication reminder Edge Function (10 min before)
- [ ] Email templates

**Day 13-14: Legal & Testing**
- [ ] Privacy policy page
- [ ] Terms of service page
- [ ] Seed data for demo
- [ ] Manual testing (see checklist below)
- [ ] Bug fixes

**Day 15: Deploy & QA**
- [ ] Deploy to production
- [ ] Test on mobile
- [ ] Performance audit (Lighthouse)
- [ ] Final tweaks

---

## Key Implementation Notes

### 1. Row Level Security (RLS)

**CRITICAL**: All data access is controlled by RLS policies. Never bypass them.

```typescript
// Good: Uses RLS
const { data } = await supabase
  .from('children')
  .select('*')
  .eq('id', childId)

// Bad: Bypassing RLS with service role in client
// NEVER DO THIS
```

Test RLS with 3 users:
- Owner (ADMIN)
- Nanny (CONTRIBUTOR)
- Grandparent (READER)

### 2. Event Payloads

Each event type has different fields. Use Zod validation:

```typescript
import { validateEventPayload } from '@/lib/validations';

// Validate before saving
const payload = validateEventPayload('FEEDING', {
  method: 'bottle',
  qty_ml: 150
});
```

### 3. Share Links

```typescript
// Create share link
const expiresAt = new Date();
expiresAt.setHours(expiresAt.getHours() + 24); // 24h

const { data } = await supabase
  .from('shares')
  .insert({
    child_id: childId,
    role: 'CONTRIBUTOR',
    expires_at: expiresAt.toISOString()
  })
  .select()
  .single();

// Share URL: https://app.kidday.com/share/{data.token}
```

### 4. Real-time Updates (Optional)

```typescript
// Subscribe to new events
const subscription = supabase
  .channel('events')
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'events',
    filter: `child_id=eq.${childId}`
  }, (payload) => {
    // Refresh timeline
  })
  .subscribe();
```

### 5. CSV Export

```typescript
// Server action or API route
import { json2csv } from 'json-2-csv';

const events = await supabase
  .from('events')
  .select('*')
  .gte('start_at', startDate)
  .lte('start_at', endDate);

const csv = json2csv(events.data);
// Return as download
```

---

## Database Schema Quick Reference

### Tables

```
users (id, email, name, avatar_url)
├── children (id, owner_id, name, dob, photo_url)
│   ├── memberships (id, child_id, user_id, role)
│   ├── events (id, child_id, author_id, type, payload, start_at, end_at)
│   │   └── comments (id, event_id, author_id, text, emoji)
│   └── shares (id, child_id, role, token, expires_at)
└── email_jobs (id, type, payload, scheduled_for)
```

### Roles

- `ADMIN`: full access, can invite others
- `CONTRIBUTOR`: create/edit own events
- `READER`: read-only, can comment

### Event Types

```typescript
'FEEDING' | 'SLEEP' | 'DIAPER' | 'MEDICATION' | 'MOOD' | 'ACTIVITY' | 'HEALTH'
```

---

## Acceptance Criteria

### Must Have (MVP)

- [ ] Sign in with email (magic link) in <30 sec
- [ ] Create child profile
- [ ] Add event in <1 second (fast!)
- [ ] View timeline (today, yesterday, 7 days)
- [ ] Filter events by type/author
- [ ] Share link works immediately, expires in 24h
- [ ] Export CSV
- [ ] Delete account (GDPR)
- [ ] Mobile responsive
- [ ] No RLS security leaks

### Nice to Have

- [ ] Real-time updates
- [ ] Optimistic UI updates
- [ ] Photo upload for child
- [ ] Push notifications (browser)
- [ ] Dark mode

---

## Testing Checklist

### Functional

- [ ] Sign in flow (magic link)
- [ ] Create/edit/delete child
- [ ] Add all 7 event types
- [ ] Edit/delete own events
- [ ] Cannot edit others' events (if not admin)
- [ ] Filters work (date, type, author)
- [ ] Comments add/delete
- [ ] Share link creation
- [ ] Share link access (contributor)
- [ ] Share link access (reader)
- [ ] Share link expiration
- [ ] Member invite by email
- [ ] Change member role
- [ ] Remove member
- [ ] CSV export (all events, filtered)
- [ ] Email notifications (daily, medication)
- [ ] Account deletion

### Security (RLS)

- [ ] User A cannot see User B's children
- [ ] Reader cannot create events
- [ ] Contributor can only edit own events
- [ ] Expired share links return 403
- [ ] Non-member cannot access child

### Performance

- [ ] Event creation <1s
- [ ] Page load <2s
- [ ] Lighthouse score >90
- [ ] Mobile performance good

### Browsers

- [ ] Chrome/Edge
- [ ] Safari (iOS)
- [ ] Firefox
- [ ] Mobile Safari
- [ ] Mobile Chrome

---

## Common Pitfalls

1. **Forgetting to check RLS**: Always test with multiple users
2. **Not validating event payloads**: Each type has different fields
3. **Hardcoding dates**: Use user's timezone (date-fns)
4. **Not handling loading states**: Show spinners
5. **Not handling errors**: Show user-friendly messages
6. **Forgetting mobile**: Test on real devices
7. **Not checking share expiration**: Validate in middleware
8. **Service role in client**: NEVER expose service role key

---

## File Structure Quick Reference

```
src/
├── app/
│   ├── page.tsx              # Homepage
│   ├── signin/               # Auth
│   ├── app/                  # Dashboard (TODO)
│   ├── child/[id]/           # Timeline (TODO)
│   ├── settings/             # Settings (TODO)
│   └── share/[token]/        # Share access (TODO)
├── components/
│   ├── ui/                   # Shadcn components
│   ├── children/             # Child components (TODO)
│   ├── events/               # Event forms (TODO)
│   └── timeline/             # Timeline components (TODO)
├── lib/
│   ├── supabase/             # Supabase clients
│   ├── types.ts              # TypeScript types
│   ├── validations.ts        # Zod schemas
│   └── utils.ts              # Helpers
└── middleware.ts             # Auth middleware

supabase/
├── schema.sql                # Database (complete)
├── functions/                # Edge Functions (TODO)
│   ├── daily-summary/
│   └── medication-reminder/
└── seed.sql                  # Demo data (TODO)
```

---

## Resources

- **Docs**: See README.md for full documentation
- **Deployment**: See DEPLOYMENT.md for step-by-step guide
- **Status**: See PROJECT_STATUS.md for detailed checklist
- **Supabase Docs**: https://supabase.com/docs
- **Next.js Docs**: https://nextjs.org/docs
- **Shadcn/UI**: https://ui.shadcn.com

---

## Questions?

1. Check README.md first
2. Look at `supabase/schema.sql` for database structure
3. Check `src/lib/types.ts` for type definitions
4. Refer to PROJECT_STATUS.md for implementation status

---

## Success Metrics

- **Time**: Ship MVP in 2-3 weeks
- **Quality**: No RLS leaks, <1s event creation, >90 Lighthouse
- **User Experience**: Mobile-friendly, accessible, intuitive
- **Security**: GDPR-compliant, secure auth, encrypted data

---

**You've got a solid foundation. Now build the features and ship it!** 🚀
