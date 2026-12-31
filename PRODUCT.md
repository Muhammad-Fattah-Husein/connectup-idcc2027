# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Pure Vanilla HTML + CSS + JavaScript (no frontend framework, no build step) + Supabase PostgreSQL (REST API + optional Auth/RLS). Designed to deploy directly to Vercel, Netlify, or GitHub Pages.

## Users

- **Super Admin:** Platform operator managing multiple communities globally, creating/approving new communities, viewing cross-community statistics, and moderating flagged items.
- **Community Admin:** Lead of a single community managing official announcements (pinning/creating), scheduling events, creating polls, curating resource library links, and moderating discussions.
- **Community Member:** Participant browsing their community hub, RSVPing to events, voting on polls, starting and upvoting structured discussions, and exploring the member directory and resource library.
- **Evaluation audience (IDCC 2027):** International competition judges reviewing only the live hosting link and GitHub repository link (no live Q&A).

## Product Purpose

Solve "chat chaos" inside modern communities worldwide — where important announcements, event dates, resources, and decisions get buried inside noisy WhatsApp, Telegram, or Discord threads. **ConnectUp** gives any community (campus clubs, volunteer groups, tech chapters, hobby collectives) one structured, calm, anti-chat-chaos portal.

## Positioning

A **Universal Multi-Community Hub** uniting six structured modules in one portal without needing a noisy chat feed:
1. Official Announcements (pinned & filterable)
2. Events & Live RSVP
3. Member Directory (role, skill, country)
4. Structured Discussions (categorized & upvoted)
5. Resource Library (curated guides & links)
6. Community Polls (live voting)

## Operating Context

- Mandatory login gate on entry (`Login` form + **3 one-click Quick Demo Login buttons**: **Super Admin**, **Community Admin**, **Community Member**) so judges can immediately experience every permission level in one second.
- Deployable as a static site backed by live **Supabase PostgreSQL** (with graceful local fallback if offline).

## Capabilities and Constraints

- **Mandatory tech constraint:** Pure Vanilla HTML + CSS + JavaScript (no React/Vite/Tailwind build frameworks).
- **Database:** New dedicated Supabase PostgreSQL project (`connectup-idcc2027`) with Row Level Security and realistic multi-community demo data.
- **Roles:** Strict UI & capability separation between `super_admin`, `community_admin`, and `member`.
- **Languages:** Bilingual UI switcher (`English` & `Bahasa Indonesia`).

## Brand Commitments

- **Product name:** ConnectUp
- **Scope:** Truly international, universal multi-community hub.

## Evidence on Hand

- Greenfield rebuild inside `/home/unorganized/Documents/Competition/IDCC 2027/Website`.
- All sample communities, events, members, discussions, polls, and resources will be authored as realistic synthetic demo records.

## Product Principles

1. **Structured over noisy:** Every important update gets a permanent, filterable home instead of scrolling into chat history.
2. **One hub, three clear roles:** Super Admin, Community Admin, and Member each see the exact actions they need — never cluttered, never ambiguous.
3. **Instant judge exploration:** One-click Quick Login lets anyone verify all three role views within seconds of opening the hosted link.
4. **Global and accessible:** Bilingual EN/ID UI, timezone-clear events, keyboard navigation, and readable contrast.

## Accessibility & Inclusion

- Semantic HTML, visible keyboard focus, WCAG AA contrast, bilingual EN/ID UI toggle, and `prefers-reduced-motion` respect.
