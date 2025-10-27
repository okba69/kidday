# KidDay Web - Deployment Guide

Quick guide to deploy KidDay Web MVP to production.

## Prerequisites

- GitHub account
- Supabase account
- Vercel account
- Resend account (for emails)
- Domain name (optional)

## Step 1: Supabase Setup

### 1.1 Create Project

1. Go to [supabase.com](https://supabase.com)
2. Click "New Project"
3. **Important**: Select **EU Central (Frankfurt)** region for GDPR compliance
4. Choose organization and database password
5. Wait for project creation (~2 minutes)

### 1.2 Run Database Schema

1. Go to SQL Editor in your Supabase dashboard
2. Click "New Query"
3. Copy entire contents of `supabase/schema.sql`
4. Paste and click "Run"
5. Verify success (should see "Success. No rows returned")

### 1.3 Configure Authentication

1. Go to Authentication > Providers
2. Enable "Email" provider
3. Disable "Confirm email" (we're using magic links)
4. Go to Authentication > URL Configuration:
   - Site URL: `https://your-app.vercel.app` (or your domain)
   - Redirect URLs: Add `https://your-app.vercel.app/auth/callback`

### 1.4 Customize Email Templates

1. Go to Authentication > Email Templates
2. Select "Magic Link"
3. Customize template (optional):

```html
<h2>Sign in to KidDay</h2>
<p>Click the link below to sign in:</p>
<p><a href="{{ .ConfirmationURL }}">Sign In</a></p>
<p>This link expires in 1 hour.</p>
<p>If you didn't request this, you can safely ignore this email.</p>
```

### 1.5 Get Credentials

1. Go to Settings > API
2. Copy:
   - Project URL (looks like `https://xxxxx.supabase.co`)
   - `anon` `public` key
   - `service_role` `secret` key (keep this secure!)

## Step 2: Resend Setup (Email Service)

### 2.1 Create Account

1. Go to [resend.com](https://resend.com)
2. Sign up (free tier: 3,000 emails/month)

### 2.2 Verify Domain (Production)

1. Go to Domains > Add Domain
2. Add your domain (e.g., `kidday.app`)
3. Add DNS records (TXT, MX, CNAME) to your domain provider
4. Wait for verification

**For testing**: Use Resend's test domain (no verification needed)

### 2.3 Get API Key

1. Go to API Keys
2. Create new API key
3. Copy and save securely

## Step 3: GitHub Setup

### 3.1 Create Repository

```bash
cd kidday-web
git init
git add .
git commit -m "Initial commit: KidDay Web MVP foundation"
git branch -M main
git remote add origin https://github.com/yourusername/kidday-web.git
git push -u origin main
```

### 3.2 Add .gitignore

Verify `.gitignore` includes:

```
.env.local
.env
.next
node_modules
```

## Step 4: Vercel Deployment

### 4.1 Import Project

1. Go to [vercel.com](https://vercel.com)
2. Click "Add New" > "Project"
3. Import your GitHub repository
4. Vercel will auto-detect Next.js settings

### 4.2 Configure Environment Variables

In Vercel project settings, add these environment variables:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhb...
SUPABASE_SERVICE_ROLE_KEY=eyJhb...
RESEND_API_KEY=re_...
EMAIL_FROM=noreply@kidday.app
NEXT_PUBLIC_APP_URL=https://your-app.vercel.app
NODE_ENV=production
```

**Important**:
- Double-check each value
- Mark `SUPABASE_SERVICE_ROLE_KEY` and `RESEND_API_KEY` as sensitive

### 4.3 Deploy

1. Click "Deploy"
2. Wait ~2 minutes
3. Visit your deployed app
4. Test sign-in flow

## Step 5: Supabase Edge Functions (Email Jobs)

**Note**: This is required for email notifications (daily summary & medication reminders)

### 5.1 Install Supabase CLI

```bash
npm install -g supabase
```

### 5.2 Login to Supabase

```bash
supabase login
```

### 5.3 Link Project

```bash
cd kidday-web
supabase link --project-ref your-project-ref
```

Find your project ref in Supabase Dashboard > Settings > General

### 5.4 Create Edge Functions

**TODO**: These functions need to be created. For now, skip this step.

When ready:

```bash
# Create functions
supabase functions new daily-summary
supabase functions new medication-reminder

# Deploy
supabase functions deploy daily-summary
supabase functions deploy medication-reminder
```

### 5.5 Set Up Cron Jobs

In Supabase Dashboard > Database > Cron Jobs:

1. Daily Summary (8:30 PM):
```sql
SELECT cron.schedule(
  'daily-summary',
  '30 20 * * *',
  $$
  SELECT net.http_post(
    url := 'https://your-project.supabase.co/functions/v1/daily-summary',
    headers := '{"Authorization": "Bearer YOUR_SERVICE_ROLE_KEY"}'::jsonb
  );
  $$
);
```

2. Medication Reminders (every 5 minutes):
```sql
SELECT cron.schedule(
  'medication-reminder',
  '*/5 * * * *',
  $$
  SELECT net.http_post(
    url := 'https://your-project.supabase.co/functions/v1/medication-reminder',
    headers := '{"Authorization": "Bearer YOUR_SERVICE_ROLE_KEY"}'::jsonb
  );
  $$
);
```

## Step 6: Post-Deployment Checks

### 6.1 Test Authentication

1. Go to your deployed app
2. Click "Sign In"
3. Enter your email
4. Check email for magic link
5. Click link and verify redirect to `/app`

### 6.2 Test Database Access

1. Open browser console
2. Check for any RLS errors
3. Verify no data leaks

### 6.3 Test Mobile

1. Open on mobile device
2. Test responsive layout
3. Test forms (input, buttons)

### 6.4 Performance Check

1. Run Lighthouse audit
2. Target scores:
   - Performance: >90
   - Accessibility: >90
   - Best Practices: >90
   - SEO: >90

## Step 7: Custom Domain (Optional)

### 7.1 Add Domain in Vercel

1. Go to Project Settings > Domains
2. Add your domain (e.g., `app.kidday.com`)
3. Configure DNS:

```
Type: CNAME
Name: app (or @)
Value: cname.vercel-dns.com
```

### 7.2 Update Supabase URLs

1. Go to Supabase > Authentication > URL Configuration
2. Update:
   - Site URL: `https://app.kidday.com`
   - Redirect URLs: `https://app.kidday.com/auth/callback`

### 7.3 Update Environment Variables

In Vercel:
```env
NEXT_PUBLIC_APP_URL=https://app.kidday.com
EMAIL_FROM=noreply@kidday.com
```

Redeploy.

## Monitoring & Maintenance

### Vercel Monitoring

- Go to Project > Analytics
- Monitor:
  - Page views
  - Error rates
  - Performance

### Supabase Monitoring

- Go to Dashboard > Reports
- Monitor:
  - Database size
  - API requests
  - Auth usage

### Email Monitoring

- Go to Resend Dashboard
- Monitor:
  - Emails sent
  - Bounce rate
  - Spam reports

## Troubleshooting

### Magic Link Not Working

1. Check Supabase > Authentication > Logs
2. Verify redirect URL is correct
3. Check email spam folder
4. Verify Supabase auth settings

### 500 Errors

1. Check Vercel > Logs
2. Look for environment variable issues
3. Verify Supabase connection
4. Check RLS policies

### RLS Errors

1. Go to Supabase SQL Editor
2. Check policies:
```sql
SELECT * FROM pg_policies WHERE schemaname = 'public';
```
3. Verify user authentication
4. Test with different roles

### Email Not Sending

1. Check Resend > Logs
2. Verify API key
3. Check domain verification
4. Test with Resend's test endpoint

## Rollback Plan

If deployment fails:

1. Revert in Vercel:
   - Go to Deployments
   - Find last working version
   - Click "Promote to Production"

2. Revert database (if needed):
   - Go to Supabase > Database > Backups
   - Restore previous backup
   - Re-run migrations if needed

## Security Checklist

- [ ] Service role key is secure (not in client code)
- [ ] RLS enabled on all tables
- [ ] HTTPS only (no HTTP)
- [ ] CORS configured correctly
- [ ] Rate limiting enabled (Supabase auto)
- [ ] Email domain verified (production)
- [ ] Environment variables are not committed
- [ ] API keys rotated regularly

## Cost Estimates (Free Tiers)

- **Supabase**: Free (500 MB database, 50 MB storage)
- **Vercel**: Free (100 GB bandwidth)
- **Resend**: Free (3,000 emails/month)

**Total**: $0/month for small usage

Upgrade when:
- Database > 500 MB
- Bandwidth > 100 GB/month
- Emails > 3,000/month

## Support

- **Vercel**: [vercel.com/support](https://vercel.com/support)
- **Supabase**: [supabase.com/support](https://supabase.com/support)
- **Resend**: [resend.com/support](https://resend.com/support)

---

**Deployment time**: ~30 minutes
**Last updated**: 2025-01-15
