# ConnectUp — Universal Community Portal

> **IDCC 2027 Submission** · *One calm home for every community — without the chat chaos.*

Important announcements, event dates, resources, and decisions constantly get buried inside noisy WhatsApp, Telegram, or Discord threads. **ConnectUp** replaces chat chaos with a structured, multi-community portal built for **three clear roles** (`Super Admin`, `Community Admin`, and `Member`).

---

## Pages Included (15 Views)

- **Public Entry (`index.html`):** Landing Page + Login / Sign-Up Gate with **3 one-click Quick Demo Login buttons** (`Super Admin`, `Community Admin`, `Member`).
- **Dashboards (`portal.html`):**
  - **Super Admin Dashboard** (`#super-admin`) — Global KPIs, create/pause/activate communities, jump into any hub.
  - **Community Admin Dashboard** (`#admin`) — Hub KPIs, quick publish actions, pin/unpin announcements, event attendance tracking.
  - **Member Dashboard** (`#dashboard`) — Pinned updates, upcoming RSVP events, inline live poll voting, trending discussions.
- **Core Modules (`portal.html`):**
  - **News & Announcements** (`#news`) — Pinned updates, bookmarks, Admin create/pin/delete.
  - **Events & Live RSVP** (`#events`) — Timezone-clear dates, live RSVP headcount synced to Supabase.
  - **Structured Chat Channels** (`#chat`) — `#general`, `#events`, `#introductions`, `#help-desk` + **Admin `Promote to News`**.
  - **Discussions & Upvotes** (`#discussions`) — Live upvoting, slide-over reply threads, category tags.
  - **Community Polls** (`#polls`) — Live voting with animated percentage bars, Admin close/reopen.
  - **Member Directory** (`#directory`) — Search by name, skill, country, and role.
  - **Resource Library** (`#resources`) — Guides, PDFs, templates, bookmarks, Admin add/delete.
  - **Explore Communities** (`#explore`) — Discover and join global hubs.
- **Personal:**
  - **My Account / Profile** (`#account`) — Identity card, activity counts, joined hubs, bookmarks, RSVPs.
  - **Account Settings** (`#settings`) — Edit profile (synced to Supabase), notifications, privacy, **Quick Demo Role Switcher**, EN/ID language toggle, Sign out.

---

## Tech Stack

- **Frontend:** Pure Vanilla HTML5, CSS3, JavaScript (no framework, zero build step).
- **Database:** **Supabase PostgreSQL** (`connectup-idcc2027`, 8 tables with RLS in [`supabase/schema.sql`](supabase/schema.sql)) + automatic `localStorage` fallback.
- **Design System:** *Civic Noticeboard* ([`DESIGN.md`](DESIGN.md)) — `#F4F3EF` stone ground, `#ECEAE3` recess, `#FFFFFF` cards, `#1B6B4A` forest pine, `Instrument Sans` + `IBM Plex Mono`.

---

## Deploy Anywhere (Zero Build Step)

Push this repository to GitHub and deploy the root directory (`.`) directly to **Vercel**, **Netlify**, or **GitHub Pages**.

### Run Locally
```bash
python3 -m http.server 5500
```
Open `http://127.0.0.1:5500/` and click any of the **3 Quick Demo Login** buttons.
