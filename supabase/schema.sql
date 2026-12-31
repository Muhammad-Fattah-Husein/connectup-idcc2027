-- ==========================================================================
-- ConnectUp — Universal Community Hub (Civic Noticeboard)
-- Supabase PostgreSQL Schema + Multi-Community Seed Data (IDCC 2027)
-- ==========================================================================

create table if not exists public.communities (
  id text primary key,
  slug text unique not null,
  name text not null,
  category text not null default 'Tech',
  region text not null default 'Global',
  description text not null default '',
  status text not null default 'active' check (status in ('active', 'paused')),
  member_count integer not null default 1,
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id text primary key,
  name text not null,
  email text not null,
  role text not null default 'member' check (role in ('super_admin', 'community_admin', 'member')),
  community_id text references public.communities(id) on delete set null,
  country text not null default 'Indonesia',
  timezone text not null default 'WIB (UTC+7)',
  skills text not null default '',
  bio text not null default '',
  show_email boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.announcements (
  id text primary key,
  community_id text not null references public.communities(id) on delete cascade,
  author_name text not null,
  category text not null default 'Update',
  title text not null,
  body text not null,
  is_pinned boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.events (
  id text primary key,
  community_id text not null references public.communities(id) on delete cascade,
  title text not null,
  description text not null default '',
  event_date text not null,
  timezone text not null default 'UTC',
  location text not null default 'Online',
  rsvp_count integer not null default 0,
  capacity integer not null default 100,
  is_past boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.chat_messages (
  id text primary key,
  community_id text not null references public.communities(id) on delete cascade,
  channel text not null default 'general',
  author_name text not null,
  author_role text not null default 'member',
  body text not null,
  is_pinned boolean not null default false,
  time_label text not null default 'Just now',
  created_at timestamptz not null default now()
);

create table if not exists public.discussions (
  id text primary key,
  community_id text not null references public.communities(id) on delete cascade,
  author_name text not null,
  category text not null default 'Proposal',
  title text not null,
  body text not null,
  upvotes integer not null default 0,
  replies_json jsonb not null default '[]'::jsonb,
  is_solved boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.polls (
  id text primary key,
  community_id text not null references public.communities(id) on delete cascade,
  question text not null,
  options_json jsonb not null default '[]'::jsonb,
  status text not null default 'active' check (status in ('active', 'closed')),
  closes_at text not null default '2027-01-30',
  created_at timestamptz not null default now()
);

create table if not exists public.resources (
  id text primary key,
  community_id text not null references public.communities(id) on delete cascade,
  title text not null,
  description text not null default '',
  category text not null default 'Guides',
  type text not null default 'GUIDE',
  url text not null default '#',
  created_at timestamptz not null default now()
);

-- Enable RLS & grant demo access to anon/authenticated roles
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'communities','profiles','announcements','events',
    'chat_messages','discussions','polls','resources'
  ] loop
    execute format('alter table public.%I enable row level security;', tbl);
    execute format('grant select, insert, update, delete on public.%I to anon, authenticated;', tbl);
    execute format('drop policy if exists "Public demo all" on public.%I;', tbl);
    execute format('create policy "Public demo all" on public.%I for all using (true) with check (true);', tbl);
  end loop;
end $$;

-- Seed Communities
insert into public.communities (id, slug, name, category, region, description, status, member_count) values
('comm-jkt', 'jakarta-tech', 'Jakarta Tech Collective', 'Tech', 'Southeast Asia', 'Developers, designers, and makers sharing open-source workshops, meetups, and career mentorship.', 'active', 184),
('comm-global', 'climate-action', 'Global Youth Climate Hub', 'Volunteer', 'Global', 'Cross-border student volunteers coordinating local cleanups, policy digests, and annual summits.', 'active', 312),
('comm-design', 'design-commons', 'Design Systems Commons', 'Design', 'Europe & APAC', 'A calm space for accessibility advocates, UI writers, and frontend engineers trading practical patterns.', 'active', 129)
on conflict (id) do nothing;

-- Seed Profiles (includes 3 demo quick-login accounts)
insert into public.profiles (id, name, email, role, community_id, country, timezone, skills, bio) values
('usr-super', 'Nadia Kusuma', 'super@connectup.org', 'super_admin', 'comm-jkt', 'Indonesia', 'WIB (UTC+7)', 'Governance, Product, Community Ops', 'Platform steward overseeing all global ConnectUp communities and moderation policies.'),
('usr-admin', 'Raka Pratama', 'admin@connectup.org', 'community_admin', 'comm-jkt', 'Indonesia', 'WIB (UTC+7)', 'Frontend, Event Ops, Mentoring', 'Lead organizer for Jakarta Tech Collective running monthly accessibility & web workshops.'),
('usr-member', 'Alya Rahma', 'member@connectup.org', 'member', 'comm-jkt', 'Indonesia', 'WIB (UTC+7)', 'UI Design, Research, HTML/CSS', 'Product design student exploring inclusive design systems and open-source collaboration.'),
('usr-kenji', 'Kenji Takahashi', 'kenji@connectup.org', 'community_admin', 'comm-global', 'Japan', 'JST (UTC+9)', 'Logistics, Climate Policy, Translation', 'APAC chapter coordinator for Global Youth Climate Hub in Osaka.'),
('usr-lucia', 'Lucia Navarro', 'lucia@connectup.org', 'member', 'comm-design', 'Spain', 'CET (UTC+1)', 'Design Systems, WCAG, Typography', 'Accessibility specialist sharing practical checklists with global product teams.'),
('usr-bima', 'Bima Santoso', 'bima@connectup.org', 'member', 'comm-jkt', 'Indonesia', 'WIB (UTC+7)', 'Backend, PostgreSQL, DevOps', 'Software engineer helping community projects move to clean cloud architectures.')
on conflict (id) do nothing;

-- Seed Announcements
insert into public.announcements (id, community_id, author_name, category, title, body, is_pinned) values
('ann-1', 'comm-jkt', 'Raka Pratama', 'Update', 'Q1 2027 Workshop Schedule & Mentor Signups Open', 'Our first three community workshops are locked in: Vanilla Web Accessibility (Jan 18), Supabase & RLS Basics (Feb 01), and Open-Source Portfolio Clinics (Feb 15). RSVP early to reserve a seat and review the starter checklist in Resources.', true),
('ann-2', 'comm-jkt', 'Nadia Kusuma', 'Policy', 'Updated Community Guidelines: Keep Decisions Out of Chat', 'To stop important details from disappearing inside chat threads, event dates, voting links, and official updates must always be posted to News, Events, or Polls. Admins can promote great chat answers directly in one click.', false),
('ann-3', 'comm-global', 'Kenji Takahashi', 'Opportunity', 'Travel Micro-Grants Open for Regional Climate Summit', 'Student chapters across Asia, Europe, and Latin America can now submit proposals for the 2027 regional meetup fund. Check the Resource Library for the one-page budget template.', true),
('ann-4', 'comm-design', 'Lucia Navarro', 'Event Recap', 'Notes from Our Cross-Timezone Color Contrast Clinic', 'Thank you to the 38 members who joined! We compiled every WCAG contrast fix and keyboard focus checklist into a single downloadable guide inside Resources.', true)
on conflict (id) do nothing;

-- Seed Events
insert into public.events (id, community_id, title, description, event_date, timezone, location, rsvp_count, capacity, is_past) values
('evt-1', 'comm-jkt', 'Jakarta Web & Accessibility Meetup', 'Hands-on session auditing real student portfolios for keyboard navigation, color contrast, and semantic HTML.', '2027-01-18 18:30', 'WIB (UTC+7)', 'Block71 Jakarta & Live Stream', 42, 60, false),
('evt-2', 'comm-jkt', 'Supabase & Zero-Framework Architecture Lab', 'Learn how to ship pure HTML/CSS/JS apps backed by PostgreSQL Row Level Security without heavy bundlers.', '2027-02-01 14:00', 'WIB (UTC+7)', 'Online (Zoom Link in RSVP)', 29, 80, false),
('evt-3', 'comm-global', 'Global Coastal Cleanup Sync', 'Quarterly planning call aligning chapter dates, safety checklists, and local waste-tracking sheets.', '2027-01-25 13:00', 'UTC', 'Online (Multi-Region)', 64, 150, false),
('evt-4', 'comm-design', 'Inclusive Typography Critique', 'Open review session focused on bilingual UI readability across English, Indonesian, and Japanese.', '2027-02-08 16:00', 'CET (UTC+1)', 'Online Studio Room', 19, 40, false),
('evt-5', 'comm-jkt', 'Year-End Open Source Showcase', 'Lightning talks from 12 community members presenting projects built during 2026.', '2026-12-12 19:00', 'WIB (UTC+7)', 'Universitas Indonesia Hall', 74, 75, true)
on conflict (id) do nothing;

-- Seed Structured Chat Messages
insert into public.chat_messages (id, community_id, channel, author_name, author_role, body, is_pinned, time_label) values
('msg-1', 'comm-jkt', 'general', 'Raka Pratama', 'community_admin', 'Welcome everyone! Reminder: official dates and slides are always pinned in News & Events so nothing gets lost here.', true, '09:10'),
('msg-2', 'comm-jkt', 'general', 'Alya Rahma', 'member', 'Morning! Excited for the Jan 18 Accessibility Meetup — is there a starter repo we should clone beforehand?', false, '09:24'),
('msg-3', 'comm-jkt', 'general', 'Bima Santoso', 'member', 'Yes! Check Resources → Starter Checklist. It works with plain HTML/CSS so no build step needed.', false, '09:31'),
('msg-4', 'comm-jkt', 'events', 'Raka Pratama', 'community_admin', 'Venue door opens 30 minutes early on Jan 18. Light coffee and stickers available at registration desk.', false, '10:05'),
('msg-5', 'comm-jkt', 'introductions', 'Alya Rahma', 'member', 'Hi all, I am Alya from Bandung focusing on UI design systems and accessible web interfaces!', false, 'Yesterday'),
('msg-6', 'comm-jkt', 'help-desk', 'Bima Santoso', 'member', 'Tip: if your Supabase REST fetch returns 0 rows, double-check that RLS policies and GRANT SELECT are both enabled.', true, 'Yesterday'),
('msg-7', 'comm-global', 'general', 'Kenji Takahashi', 'community_admin', 'Osaka and Manila chapters confirmed their Jan cleanup routes. Please update headcounts in Events!', true, '11:15')
on conflict (id) do nothing;

-- Seed Discussions
insert into public.discussions (id, community_id, author_name, category, title, body, upvotes, replies_json, is_solved) values
('disc-1', 'comm-jkt', 'Alya Rahma', 'Proposal', 'Should we run beginner HTML/CSS clinics twice a month?', 'Many newcomers feel intimidated jumping straight into advanced database workshops. Running bi-weekly 60-minute clinics could help more students participate.', 18, '[{"author":"Raka Pratama","role":"community_admin","body":"Love this idea. Let us pair one mentor per 6 attendees and put it on the February calendar.","time":"2h ago"},{"author":"Bima Santoso","role":"member","body":"Count me in as a mentor for semantic HTML and CSS Grid basics.","time":"1h ago"}]'::jsonb, false),
('disc-2', 'comm-jkt', 'Bima Santoso', 'Question', 'Best free hosting setup for vanilla JS + Supabase projects?', 'Comparing Vercel, Netlify, and GitHub Pages for static competition submissions where judges only open a link.', 24, '[{"author":"Nadia Kusuma","role":"super_admin","body":"All three work great with zero build step. Vercel and Netlify give instant preview URLs on every git push.","time":"3h ago"}]'::jsonb, true),
('disc-3', 'comm-global', 'Kenji Takahashi', 'Feedback', 'Format feedback for our quarterly impact summary sheet', 'Should chapters report volunteer hours alongside collected waste weight, or keep one simple table?', 11, '[]'::jsonb, false)
on conflict (id) do nothing;

-- Seed Polls
insert into public.polls (id, community_id, question, options_json, status, closes_at) values
('poll-1', 'comm-jkt', 'Which workshop track should we prioritize in February?', '[{"id":"a","label":"Web Accessibility & WCAG Basics","votes":34},{"id":"b","label":"Vanilla JS + Supabase Full-Stack","votes":28},{"id":"c","label":"Open-Source Collaboration & Git","votes":15}]'::jsonb, 'active', '2027-01-24'),
('poll-2', 'comm-jkt', 'Preferred meetup time for monthly community sessions?', '[{"id":"a","label":"Weekday evening (18:30 WIB)","votes":22},{"id":"b","label":"Saturday afternoon (14:00 WIB)","votes":41}]'::jsonb, 'active', '2027-01-30'),
('poll-3', 'comm-global', 'Primary timezone slot for the Q1 Global Sync call?', '[{"id":"a","label":"13:00 UTC (Asia evening / EU noon)","votes":52},{"id":"b","label":"08:00 UTC (Asia afternoon / EU morning)","votes":29}]'::jsonb, 'active', '2027-01-20')
on conflict (id) do nothing;

-- Seed Resources
insert into public.resources (id, community_id, title, description, category, type, url) values
('res-1', 'comm-jkt', 'New Member Onboarding Handbook', 'Everything you need to know about channels, monthly events, and how to propose a workshop.', 'Onboarding', 'GUIDE', 'https://example.org/onboarding'),
('res-2', 'comm-jkt', 'Accessible HTML Starter Checklist', 'Quick 12-point reference covering headings, contrast, focus states, and ARIA landmarks.', 'Guides', 'PDF', 'https://web.dev/learn/accessibility'),
('res-3', 'comm-jkt', 'Workshop Proposal One-Pager', 'Copyable template for pitching a 45-minute community session or lightning talk.', 'Templates', 'LINK', 'https://example.org/proposal-template'),
('res-4', 'comm-global', 'Regional Meetup Budget Template', 'Simple spreadsheet layout for requesting travel micro-grants and venue support.', 'Templates', 'GUIDE', 'https://example.org/budget'),
('res-5', 'comm-design', 'Bilingual UI Readability Guide', 'Practical typography pairing tips for English, Indonesian, Spanish, and Japanese interfaces.', 'Guides', 'GUIDE', 'https://example.org/bilingual-ui')
on conflict (id) do nothing;
