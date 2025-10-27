# KidDay Web - MVP

A simple, secure web application for tracking children's daily activities, shared between multiple caregivers (parents, nannies, daycare).

## Features (v0.1 MVP)

- **Authentication**: Passwordless magic link sign-in
- **Multi-child support**: Track multiple children in one account
- **Daily timeline**: Chronological view of all activities
- **Event types**: Feeding, Sleep, Diaper changes, Medication, Mood, Activities, Health
- **Sharing**: Temporary access links (24h, renewable) for Contributors or Readers
- **Comments**: Light messaging under each event
- **Export**: CSV export for any date range
- **Email notifications**: Daily summary at 8:30 PM + medication reminders
- **GDPR compliant**: EU-hosted, data deletion, privacy controls

## Tech Stack

- **Framework**: Next.js 14 (App Router) + TypeScript
- **Styling**: Tailwind CSS + Shadcn/UI
- **Backend**: Supabase (PostgreSQL + Auth + Storage + Edge Functions)
- **Email**: Resend (EU-friendly)
- **Deployment**: Vercel (frontend) + Supabase (EU region)

## Project Structure

```
kidday-web/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── page.tsx           # Homepage
│   │   ├── signin/            # Authentication
│   │   ├── app/               # Main dashboard (TODO)
│   │   ├── child/[id]/        # Child timeline (TODO)
│   │   ├── settings/          # User settings (TODO)
│   │   ├── privacy/           # Privacy policy (TODO)
│   │   └── terms/             # Terms of service (TODO)
│   ├── components/            # React components
│   │   ├── ui/               # Shadcn components
│   │   └── auth/             # Auth forms
│   ├── lib/                  # Utilities
│   │   ├── supabase/         # Supabase clients
│   │   ├── types.ts          # TypeScript types
│   │   ├── validations.ts    # Zod schemas
│   │   └── utils.ts          # Helpers
│   └── middleware.ts         # Auth middleware
├── supabase/
│   ├── schema.sql            # Database schema + RLS
│   ├── functions/            # Edge Functions (TODO)
│   └── seed.sql              # Demo data (TODO)
└── public/                   # Static assets
```

## Prerequisites

- Node.js 18+ and npm
- Supabase account (free tier works)
- Resend account for emails (optional for MVP testing)

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Set up Supabase

1. Create a new Supabase project in **EU region** (for GDPR compliance)
2. Go to SQL Editor and run `supabase/schema.sql`
3. Copy your project credentials:
   - Project URL
   - Anon (public) key
   - Service role key

### 3. Configure Environment

Copy `.env.example` to `.env.local` and fill in your credentials:

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
RESEND_API_KEY=your-resend-key
EMAIL_FROM=noreply@yourdomain.com
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Database Schema

### Tables

- `users` - User profiles (extends auth.users)
- `children` - Child profiles
- `memberships` - Access control (ADMIN, CONTRIBUTOR, READER)
- `events` - Daily activities with type-specific payloads
- `comments` - Event comments
- `shares` - Temporary access tokens
- `email_jobs` - Email queue

### Row Level Security (RLS)

All tables have RLS enabled. Key policies:

- Users can only access children they own or have membership to
- Only ADMIN/CONTRIBUTOR can create/edit events
- READER role has read-only access
- Share tokens grant temporary access based on role

### Event Payload Examples

```typescript
// FEEDING
{
  "method": "bottle",
  "qty_ml": 150,
  "side": "L"
}

// SLEEP
{
  "quality": 4,
  "awakenings": 1
}

// MEDICATION
{
  "name": "Doliprane",
  "dose": "2.5 ml",
  "reason": "fever",
  "scheduled_at": "2025-01-15T10:30:00Z"
}
```

See `src/lib/types.ts` for all payload types.

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Import the project in Vercel
3. Add environment variables from `.env.local`
4. Deploy

```bash
# Or use Vercel CLI
npm i -g vercel
vercel --prod
```

### Supabase Configuration

1. Update Supabase Auth settings:
   - Site URL: `https://your-app.vercel.app`
   - Redirect URLs: `https://your-app.vercel.app/auth/callback`
   - Enable Email auth
   - Configure email templates (magic link)

2. Set up Edge Functions (for emails):

```bash
# Install Supabase CLI
npm install -g supabase

# Deploy functions
supabase functions deploy daily-summary
supabase functions deploy medication-reminder
```

## Email Setup

### Resend

1. Sign up at [resend.com](https://resend.com)
2. Verify your domain
3. Get API key
4. Add to `.env.local`

### Email Templates

Located in `supabase/functions/` (TODO):

- `daily-summary` - Sent at 8:30 PM with day recap
- `medication-reminder` - 10 minutes before scheduled medication

## Development Workflow

### Type Safety

The project uses TypeScript with strict mode. Database types are defined in:

- `src/lib/types.ts` - Application types
- `src/lib/supabase/database.types.ts` - Supabase types
- `src/lib/validations.ts` - Zod validation schemas

### Adding a New Event Type

1. Update `event_type` enum in `supabase/schema.sql`
2. Add payload interface in `src/lib/types.ts`
3. Add Zod schema in `src/lib/validations.ts`
4. Create form component in `src/components/events/`
5. Update `validateEventPayload()` function

## Testing

### Manual Testing Checklist

- [ ] Sign in with magic link
- [ ] Create a child profile
- [ ] Add an event (under 1 second)
- [ ] Create a 24h share link
- [ ] Verify share link works
- [ ] Verify share link expires after 24h
- [ ] Test RLS (non-member cannot access child)
- [ ] Export CSV
- [ ] Delete account (GDPR)

### Seed Data

```bash
# Run seed script (TODO)
psql $DATABASE_URL < supabase/seed.sql
```

## Security & Privacy

### GDPR Compliance

- Data hosted in EU (Supabase EU region)
- Data export (CSV)
- Account deletion (cascades all data)
- Minimal data collection
- No third-party analytics/tracking
- Encryption in transit (TLS)
- Encryption at rest (provider-managed)

### Security Features

- Row Level Security on all tables
- Magic link authentication (no passwords)
- Temporary share tokens (24h expiration)
- Automatic session refresh via middleware
- CSRF protection (Supabase)

## Roadmap (Post-MVP)

- [ ] PWA support (offline, install as app)
- [ ] Push notifications (browser)
- [ ] Advanced stats (charts, trends)
- [ ] Photo uploads for events
- [ ] Multi-language support
- [ ] Dark mode
- [ ] Import from CSV
- [ ] SSO for daycare centers

## Troubleshooting

### Magic link not received

- Check spam folder
- Verify Supabase email settings
- Check Supabase logs for errors

### RLS errors

- Ensure user is authenticated
- Check membership exists for child
- Verify policies in Supabase dashboard

### Build errors

```bash
# Clear Next.js cache
rm -rf .next
npm run dev
```

## License

MIT

## Support

For issues, please create a GitHub issue or contact support@kidday.app

---

**Built with care for parents and caregivers**
