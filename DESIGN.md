# ConnectUp — Design System (Civic Noticeboard)

<!-- impeccable:design-schema 1 -->

## Aesthetic Direction

A modern **Civic Noticeboard** — calm mineral stone canvas (`#F4F3EF`), recessed bulletin panel (`#ECEAE3`), crisp white pinned cards (`#FFFFFF`), deep forest-pine ink accents (`#1B6B4A`), and warm amber highlights (`#92400E` on `#FEF3C7`) for live polls and pending items. Designed to feel structured, trustworthy, and permanently organized — the visual opposite of noisy dark chat feeds.

## Color Palette

| Role | Token | Hex | Usage |
|---|---|---|---|
| Canvas Stone | `--bg-canvas` | `#F4F3EF` | Main page ground and header |
| Canvas Recess | `--bg-recess` | `#ECEAE3` | Right-side preview panel, sidebar, subtle wells |
| Card Surface | `--surface-card` | `#FFFFFF` | Notices, events, polls, forms, modals |
| Ink Primary | `--ink-primary` | `#1D2420` | Headings, body text, Super Admin badge |
| Ink Muted | `--ink-muted` | `#525B55` | Secondary copy, timestamps, metadata |
| Border Rule | `--border` | `#D7D5CE` | Hairline dividers and card outlines |
| Accent Pine | `--accent-pine` | `#1B6B4A` | Primary actions, active tab, pinned stripe, RSVP confirmed |
| Pine Hover | `--accent-pine-dark` | `#145238` | Hover state for primary buttons |
| Pine Soft | `--accent-pine-soft` | `#E6F2EC` | Status tags, active nav background |
| Amber Ink | `--accent-amber-ink` | `#92400E` | Live poll / warning badge text |
| Amber Soft | `--accent-amber-soft` | `#FEF3C7` | Live poll badge fill |
| Danger Ink | `--danger` | `#9E2A24` | Delete / moderation actions |
| Danger Soft | `--danger-soft` | `#F8ECEB` | Error banner & danger tag fill |

## Typography

- **Display & UI:** `Instrument Sans` (`400`, `500`, `600`, `700`) — clean, warm humanist grotesque.
  - Login Headline: `clamp(2.4rem, 4.2vw, 3.4rem)`, weight `700`, line-height `1.04`, letter-spacing `-0.03em`.
  - Section / Module Title: `clamp(1.6rem, 2.4vw, 2rem)`, weight `700`, letter-spacing `-0.025em`.
  - Body: `15px–16px`, line-height `1.5`, readable max measure `65ch`.
- **Metadata & Counters:** `IBM Plex Mono` (`400`, `500`) — tabular numerals for RSVP counts, poll percentages, dates, and role tags.

## Signature Elements

- **Login Gate + 3 Quick Demo Buttons:** Split entry screen (`index.html`) — Email/Password form + `Super Admin`, `Community Admin`, and `Member` instant login buttons on the left; live noticeboard preview (`Pinned Announcement`, `Event RSVP`, `Live Poll`) on the right.
- **Role-Aware Sidebar Portal:** Crisp left sidebar navigating all **6 Core Modules** (`Announcements`, `Events`, `Discussions`, `Directory`, `Resources`, `Polls`) plus **`All Communities`** (Super Admin only).
- **Fixed Status Tags:** Color-coded, text-backed badges (`PINNED`, `RSVP OPEN`, `GOING`, `LIVE POLL`, `RESOURCE`).
- **Tactile Progress Bars:** Live poll results update width and percentage instantaneously on vote.
- **Soft Architectural Radii:** `6px` for inputs/buttons, `8px` for notice cards, `999px` for poll tracks and avatar initials.

## Technical Stack

- **Frontend:** Pure Vanilla HTML5, CSS3, JavaScript (no frontend framework, no build step).
- **Database:** Supabase PostgreSQL (`connectup-idcc2027`) with Row Level Security and automatic `localStorage` fallback.
- **Languages:** Live `EN / ID` UI switcher across Login Gate and all 6 modules.
