/* ==========================================================================
   ConnectUp — Unified Supabase PostgreSQL + localStorage Fallback Data Client
   ========================================================================== */

(function () {
  const SESSION_KEY = 'connectup_session_v1';
  const LOCAL_KEY = 'connectup_db_v1';
  const PREFS_KEY = 'connectup_prefs_v1';

  const FALLBACK_DB = {
    communities: [
      { id: 'comm-jkt', slug: 'jakarta-tech', name: 'Jakarta Tech Collective', category: 'Tech', region: 'Southeast Asia', description: 'Developers, designers, and makers sharing open-source workshops, meetups, and career mentorship.', status: 'active', member_count: 184 },
      { id: 'comm-global', 'slug': 'climate-action', name: 'Global Youth Climate Hub', category: 'Volunteer', region: 'Global', description: 'Cross-border student volunteers coordinating local cleanups, policy digests, and annual summits.', status: 'active', member_count: 312 },
      { id: 'comm-design', slug: 'design-commons', name: 'Design Systems Commons', category: 'Design', region: 'Europe & APAC', description: 'A calm space for accessibility advocates, UI writers, and frontend engineers trading practical patterns.', status: 'active', member_count: 129 }
    ],
    profiles: [
      { id: 'usr-super', name: 'Nadia Kusuma', email: 'super@connectup.org', role: 'super_admin', community_id: 'comm-jkt', country: 'Indonesia', timezone: 'WIB (UTC+7)', skills: 'Governance, Product, Community Ops', bio: 'Platform steward overseeing all global ConnectUp communities and moderation policies.', show_email: true },
      { id: 'usr-admin', name: 'Raka Pratama', email: 'admin@connectup.org', role: 'community_admin', community_id: 'comm-jkt', country: 'Indonesia', timezone: 'WIB (UTC+7)', skills: 'Frontend, Event Ops, Mentoring', bio: 'Lead organizer for Jakarta Tech Collective running monthly accessibility & web workshops.', show_email: true },
      { id: 'usr-member', name: 'Alya Rahma', email: 'member@connectup.org', role: 'member', community_id: 'comm-jkt', country: 'Indonesia', timezone: 'WIB (UTC+7)', skills: 'UI Design, Research, HTML/CSS', bio: 'Product design student exploring inclusive design systems and open-source collaboration.', show_email: true },
      { id: 'usr-kenji', name: 'Kenji Takahashi', email: 'kenji@connectup.org', role: 'community_admin', community_id: 'comm-global', country: 'Japan', timezone: 'JST (UTC+9)', skills: 'Logistics, Climate Policy, Translation', bio: 'APAC chapter coordinator for Global Youth Climate Hub in Osaka.', show_email: true },
      { id: 'usr-lucia', name: 'Lucia Navarro', email: 'lucia@connectup.org', role: 'member', community_id: 'comm-design', country: 'Spain', timezone: 'CET (UTC+1)', skills: 'Design Systems, WCAG, Typography', bio: 'Accessibility specialist sharing practical checklists with global product teams.', show_email: true },
      { id: 'usr-bima', name: 'Bima Santoso', email: 'bima@connectup.org', role: 'member', community_id: 'comm-jkt', country: 'Indonesia', timezone: 'WIB (UTC+7)', skills: 'Backend, PostgreSQL, DevOps', bio: 'Software engineer helping community projects move to clean cloud architectures.', show_email: true }
    ],
    announcements: [
      { id: 'ann-1', community_id: 'comm-jkt', author_name: 'Raka Pratama', category: 'Update', title: 'Q1 2027 Workshop Schedule & Mentor Signups Open', body: 'Our first three community workshops are locked in: Vanilla Web Accessibility (Jan 18), Supabase & RLS Basics (Feb 01), and Open-Source Portfolio Clinics (Feb 15). RSVP early to reserve a seat and review the starter checklist in Resources.', is_pinned: true },
      { id: 'ann-2', community_id: 'comm-jkt', author_name: 'Nadia Kusuma', category: 'Policy', title: 'Updated Community Guidelines: Keep Decisions Out of Chat', body: 'To stop important details from disappearing inside chat threads, event dates, voting links, and official updates must always be posted to News, Events, or Polls. Admins can promote great chat answers directly in one click.', is_pinned: false },
      { id: 'ann-3', community_id: 'comm-global', author_name: 'Kenji Takahashi', category: 'Opportunity', title: 'Travel Micro-Grants Open for Regional Climate Summit', body: 'Student chapters across Asia, Europe, and Latin America can now submit proposals for the 2027 regional meetup fund. Check the Resource Library for the one-page budget template.', is_pinned: true },
      { id: 'ann-4', community_id: 'comm-design', author_name: 'Lucia Navarro', category: 'Event Recap', title: 'Notes from Our Cross-Timezone Color Contrast Clinic', body: 'Thank you to the 38 members who joined! We compiled every WCAG contrast fix and keyboard focus checklist into a single downloadable guide inside Resources.', is_pinned: true }
    ],
    events: [
      { id: 'evt-1', community_id: 'comm-jkt', title: 'Jakarta Web & Accessibility Meetup', description: 'Hands-on session auditing real student portfolios for keyboard navigation, color contrast, and semantic HTML.', event_date: '2027-01-18 18:30', timezone: 'WIB (UTC+7)', location: 'Block71 Jakarta & Live Stream', rsvp_count: 42, capacity: 60, is_past: false },
      { id: 'evt-2', community_id: 'comm-jkt', title: 'Supabase & Zero-Framework Architecture Lab', description: 'Learn how to ship pure HTML/CSS/JS apps backed by PostgreSQL Row Level Security without heavy bundlers.', event_date: '2027-02-01 14:00', timezone: 'WIB (UTC+7)', location: 'Online (Zoom Link in RSVP)', rsvp_count: 29, capacity: 80, is_past: false },
      { id: 'evt-3', community_id: 'comm-global', title: 'Global Coastal Cleanup Sync', description: 'Quarterly planning call aligning chapter dates, safety checklists, and local waste-tracking sheets.', event_date: '2027-01-25 13:00', timezone: 'UTC', location: 'Online (Multi-Region)', rsvp_count: 64, capacity: 150, is_past: false },
      { id: 'evt-4', community_id: 'comm-design', title: 'Inclusive Typography Critique', description: 'Open review session focused on bilingual UI readability across English, Indonesian, and Japanese.', event_date: '2027-02-08 16:00', timezone: 'CET (UTC+1)', location: 'Online Studio Room', rsvp_count: 19, capacity: 40, is_past: false },
      { id: 'evt-5', community_id: 'comm-jkt', title: 'Year-End Open Source Showcase', description: 'Lightning talks from 12 community members presenting projects built during 2026.', event_date: '2026-12-12 19:00', timezone: 'WIB (UTC+7)', location: 'Universitas Indonesia Hall', rsvp_count: 74, capacity: 75, is_past: true }
    ],
    chat_messages: [
      { id: 'msg-1', community_id: 'comm-jkt', channel: 'general', author_name: 'Raka Pratama', author_role: 'community_admin', body: 'Welcome everyone! Reminder: official dates and slides are always pinned in News & Events so nothing gets lost here.', is_pinned: true, time_label: '09:10' },
      { id: 'msg-2', community_id: 'comm-jkt', channel: 'general', author_name: 'Alya Rahma', author_role: 'member', body: 'Morning! Excited for the Jan 18 Accessibility Meetup — is there a starter repo we should clone beforehand?', is_pinned: false, time_label: '09:24' },
      { id: 'msg-3', community_id: 'comm-jkt', channel: 'general', author_name: 'Bima Santoso', author_role: 'member', body: 'Yes! Check Resources → Starter Checklist. It works with plain HTML/CSS so no build step needed.', is_pinned: false, time_label: '09:31' },
      { id: 'msg-4', community_id: 'comm-jkt', channel: 'events', author_name: 'Raka Pratama', author_role: 'community_admin', body: 'Venue door opens 30 minutes early on Jan 18. Light coffee and stickers available at registration desk.', is_pinned: false, time_label: '10:05' },
      { id: 'msg-5', community_id: 'comm-jkt', channel: 'introductions', author_name: 'Alya Rahma', author_role: 'member', body: 'Hi all, I am Alya from Bandung focusing on UI design systems and accessible web interfaces!', is_pinned: false, time_label: 'Yesterday' },
      { id: 'msg-6', community_id: 'comm-jkt', channel: 'help-desk', author_name: 'Bima Santoso', author_role: 'member', body: 'Tip: if your Supabase REST fetch returns 0 rows, double-check that RLS policies and GRANT SELECT are both enabled.', is_pinned: true, time_label: 'Yesterday' }
    ],
    discussions: [
      { id: 'disc-1', community_id: 'comm-jkt', author_name: 'Alya Rahma', category: 'Proposal', title: 'Should we run beginner HTML/CSS clinics twice a month?', body: 'Many newcomers feel intimidated jumping straight into advanced database workshops. Running bi-weekly 60-minute clinics could help more students participate.', upvotes: 18, replies_json: [{ author: 'Raka Pratama', role: 'community_admin', body: 'Love this idea. Let us pair one mentor per 6 attendees and put it on the February calendar.', time: '2h ago' }], is_solved: false },
      { id: 'disc-2', community_id: 'comm-jkt', author_name: 'Bima Santoso', category: 'Question', title: 'Best free hosting setup for vanilla JS + Supabase projects?', body: 'Comparing Vercel, Netlify, and GitHub Pages for static competition submissions where judges only open a link.', upvotes: 24, replies_json: [{ author: 'Nadia Kusuma', role: 'super_admin', body: 'All three work great with zero build step. Vercel and Netlify give instant preview URLs on every git push.', time: '3h ago' }], is_solved: true },
      { id: 'disc-3', community_id: 'comm-global', author_name: 'Kenji Takahashi', category: 'Feedback', title: 'Format feedback for our quarterly impact summary sheet', body: 'Should chapters report volunteer hours alongside collected waste weight, or keep one simple table?', upvotes: 11, replies_json: [], is_solved: false }
    ],
    polls: [
      { id: 'poll-1', community_id: 'comm-jkt', question: 'Which workshop track should we prioritize in February?', options_json: [{ id: 'a', label: 'Web Accessibility & WCAG Basics', votes: 34 }, { id: 'b', label: 'Vanilla JS + Supabase Full-Stack', votes: 28 }, { id: 'c', label: 'Open-Source Collaboration & Git', votes: 15 }], status: 'active', closes_at: '2027-01-24' },
      { id: 'poll-2', community_id: 'comm-jkt', question: 'Preferred meetup time for monthly community sessions?', options_json: [{ id: 'a', label: 'Weekday evening (18:30 WIB)', votes: 22 }, { id: 'b', label: 'Saturday afternoon (14:00 WIB)', votes: 41 }], status: 'active', closes_at: '2027-01-30' },
      { id: 'poll-3', community_id: 'comm-global', question: 'Primary timezone slot for the Q1 Global Sync call?', options_json: [{ id: 'a', label: '13:00 UTC (Asia evening / EU noon)', votes: 52 }, { id: 'b', label: '08:00 UTC (Asia afternoon / EU morning)', votes: 29 }], status: 'active', closes_at: '2027-01-20' }
    ],
    resources: [
      { id: 'res-1', community_id: 'comm-jkt', title: 'New Member Onboarding Handbook', description: 'Everything you need to know about channels, monthly events, and how to propose a workshop.', category: 'Onboarding', type: 'GUIDE', url: 'https://example.org/onboarding' },
      { id: 'res-2', community_id: 'comm-jkt', title: 'Accessible HTML Starter Checklist', description: 'Quick 12-point reference covering headings, contrast, focus states, and ARIA landmarks.', category: 'Guides', type: 'PDF', url: 'https://web.dev/learn/accessibility' },
      { id: 'res-3', community_id: 'comm-jkt', title: 'Workshop Proposal One-Pager', description: 'Copyable template for pitching a 45-minute community session or lightning talk.', category: 'Templates', type: 'LINK', url: 'https://example.org/proposal-template' },
      { id: 'res-4', community_id: 'comm-global', title: 'Regional Meetup Budget Template', description: 'Simple spreadsheet layout for requesting travel micro-grants and venue support.', category: 'Templates', type: 'GUIDE', url: 'https://example.org/budget' }
    ]
  };

  function cfg() {
    const c = window.CONNECTUP_CONFIG || {};
    const url = String(c.SUPABASE_URL || '').trim().replace(/\/+$/, '');
    const key = String(c.SUPABASE_KEY || '').trim();
    return { url, key, enabled: Boolean(url && key) };
  }

  function sbHeaders(extra = {}) {
    const { key } = cfg();
    const h = { apikey: key, 'Content-Type': 'application/json', ...extra };
    if (!key.startsWith('sb_publishable_')) h.Authorization = `Bearer ${key}`;
    return h;
  }

  function readLocal() {
    try {
      const raw = localStorage.getItem(LOCAL_KEY);
      if (raw) return JSON.parse(raw);
    } catch { /* ignore */ }
    localStorage.setItem(LOCAL_KEY, JSON.stringify(FALLBACK_DB));
    return JSON.parse(JSON.stringify(FALLBACK_DB));
  }

  function writeLocal(db) {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(db));
  }

  window.ConnectUpDB = {
    mode: cfg().enabled ? 'supabase' : 'local',

    async list(table) {
      const { url, enabled } = cfg();
      if (enabled) {
        try {
          const res = await fetch(`${url}/rest/v1/${table}?select=*&order=created_at.desc`, { headers: sbHeaders() });
          if (res.ok) {
            this.mode = 'supabase';
            return await res.json();
          }
        } catch { /* fallback below */ }
      }
      this.mode = 'local';
      return readLocal()[table] || [];
    },

    async insert(table, row) {
      const { url, enabled } = cfg();
      if (enabled) {
        try {
          const res = await fetch(`${url}/rest/v1/${table}`, {
            method: 'POST',
            headers: sbHeaders({ Prefer: 'return=representation' }),
            body: JSON.stringify(row)
          });
          if (res.ok) {
            const rows = await res.json();
            return rows[0] || row;
          }
        } catch { /* fallback below */ }
      }
      const db = readLocal();
      db[table] = [row, ...(db[table] || [])];
      writeLocal(db);
      return row;
    },

    async update(table, id, patch) {
      const { url, enabled } = cfg();
      if (enabled) {
        try {
          const res = await fetch(`${url}/rest/v1/${table}?id=eq.${encodeURIComponent(id)}`, {
            method: 'PATCH',
            headers: sbHeaders({ Prefer: 'return=representation' }),
            body: JSON.stringify(patch)
          });
          if (res.ok) {
            const rows = await res.json();
            return rows[0] || patch;
          }
        } catch { /* fallback below */ }
      }
      const db = readLocal();
      const idx = (db[table] || []).findIndex((r) => r.id === id);
      if (idx !== -1) {
        db[table][idx] = { ...db[table][idx], ...patch };
        writeLocal(db);
        return db[table][idx];
      }
      return null;
    },

    async remove(table, id) {
      const { url, enabled } = cfg();
      if (enabled) {
        try {
          const res = await fetch(`${url}/rest/v1/${table}?id=eq.${encodeURIComponent(id)}`, {
            method: 'DELETE',
            headers: sbHeaders()
          });
          if (res.ok) return true;
        } catch { /* fallback below */ }
      }
      const db = readLocal();
      db[table] = (db[table] || []).filter((r) => r.id !== id);
      writeLocal(db);
      return true;
    },

    getSession() {
      try {
        return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
      } catch {
        return null;
      }
    },

    setSession(user) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    },

    clearSession() {
      localStorage.removeItem(SESSION_KEY);
    },

    getPrefs() {
      try {
        return {
          lang: 'en',
          defaultView: 'auto',
          notifyNews: true,
          notifyEvents: true,
          notifyPolls: true,
          notifyChat: false,
          rsvps: [],
          bookmarks: [],
          votedPolls: {},
          upvotedDisc: [],
          joinedComms: ['comm-jkt', 'comm-global'],
          ...JSON.parse(localStorage.getItem(PREFS_KEY) || '{}')
        };
      } catch {
        return { lang: 'en', defaultView: 'auto', notifyNews: true, notifyEvents: true, notifyPolls: true, notifyChat: false, rsvps: [], bookmarks: [], votedPolls: {}, upvotedDisc: [], joinedComms: ['comm-jkt', 'comm-global'] };
      }
    },

    setPrefs(prefs) {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    },

    uid(prefix) {
      return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    }
  };
})();
