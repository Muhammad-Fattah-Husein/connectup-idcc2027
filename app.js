/* ==========================================================================
   ConnectUp — Multi-Role Portal Application (Pure Vanilla JS + Supabase)
   All 13 authenticated views + Role-based access + Live Supabase CRUD
   ========================================================================== */

(function () {
  const DB = window.ConnectUpDB;
  let user = DB.getSession();
  if (!user) {
    window.location.href = 'index.html';
    return;
  }

  let prefs = DB.getPrefs();
  let lang = prefs.lang || 'en';
  let activeCommId = user.community_id || 'comm-jkt';
  let activeChannel = 'general';
  let activeRoute = (window.location.hash || '').replace('#', '') ||
    (user.role === 'super_admin' ? 'super-admin' : user.role === 'community_admin' ? 'admin' : 'dashboard');

  const store = {
    communities: [],
    profiles: [],
    announcements: [],
    events: [],
    chat_messages: [],
    discussions: [],
    polls: [],
    resources: []
  };

  const T = {
    en: {
      grpDash: 'Dashboards', grpHub: 'Community Hub', grpAccount: 'Personal',
      superAdmin: 'Super Admin', commAdmin: 'Admin Console', memberDash: 'Home',
      news: 'News & Notices', events: 'Events & RSVP', chat: 'Chat Channels',
      discussions: 'Discussions', polls: 'Polls', directory: 'Directory',
      resources: 'Resources', explore: 'Explore Hubs', account: 'My Account',
      settings: 'Account Settings', signOut: 'Sign out', close: 'Close',
      pinned: 'Pinned', rsvp: 'RSVP', going: 'Going', vote: 'Votes',
      createComm: '+ New Community', postNews: '+ Post News', createEvent: '+ New Event',
      newThread: '+ New Thread', createPoll: '+ New Poll', addRes: '+ Add Resource',
      promote: 'Promote to News', saveChanges: 'Save changes', saved: 'Saved successfully'
    },
    id: {
      grpDash: 'Dashboard', grpHub: 'Hub Komunitas', grpAccount: 'Pribadi',
      superAdmin: 'Super Admin', commAdmin: 'Dashboard Admin', memberDash: 'Beranda',
      news: 'Berita & Info', events: 'Event & RSVP', chat: 'Kanal Chat',
      discussions: 'Diskusi', polls: 'Polling', directory: 'Direktori',
      resources: 'Resource', explore: 'Jelajahi Hub', account: 'Akun Saya',
      settings: 'Pengaturan Akun', signOut: 'Keluar', close: 'Tutup',
      pinned: 'Tersemat', rsvp: 'RSVP', going: 'Hadir', vote: 'Suara',
      createComm: '+ Komunitas Baru', postNews: '+ Buat Berita', createEvent: '+ Buat Event',
      newThread: '+ Topik Baru', createPoll: '+ Buat Polling', addRes: '+ Tambah Resource',
      promote: 'Jadikan Berita', saveChanges: 'Simpan perubahan', saved: 'Berhasil disimpan'
    }
  };

  const t = (k) => T[lang][k] || T.en[k] || k;
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const initials = (name) => String(name || 'U').split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  const isSuper = () => user.role === 'super_admin';
  const isAdmin = () => user.role === 'super_admin' || user.role === 'community_admin';
  const roleLabel = (r) => r === 'super_admin' ? 'SUPER ADMIN' : r === 'community_admin' ? 'COMMUNITY ADMIN' : 'MEMBER';
  const byComm = (arr) => arr.filter((x) => x.community_id === activeCommId);
  const currentComm = () => store.communities.find((c) => c.id === activeCommId) || store.communities[0] || { id: 'comm-jkt', name: 'Jakarta Tech Collective' };

  function savePrefs() { DB.setPrefs(prefs); }

  function toast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.add('hidden'), 2500);
  }

  function openDrawer(title, html, onBind) {
    document.getElementById('drawerTitle').textContent = title;
    document.getElementById('drawerBody').innerHTML = html;
    document.getElementById('drawerLayer').classList.remove('hidden');
    if (onBind) onBind(document.getElementById('drawerBody'));
  }

  function closeDrawer() {
    document.getElementById('drawerLayer').classList.add('hidden');
  }

  async function refreshAll() {
    const tables = ['communities', 'profiles', 'announcements', 'events', 'chat_messages', 'discussions', 'polls', 'resources'];
    const results = await Promise.all(tables.map((tbl) => DB.list(tbl)));
    tables.forEach((tbl, i) => { store[tbl] = results[i] || []; });

    if (!store.communities.some((c) => c.id === activeCommId) && store.communities.length) {
      activeCommId = store.communities[0].id;
    }

    document.getElementById('dbStatusBadge').textContent = DB.mode === 'supabase' ? 'DB: SUPABASE LIVE' : 'DB: LOCAL DEMO';
    renderHeader();
    renderSidebar();
    renderView();
  }

  function renderHeader() {
    const sw = document.getElementById('communitySwitcher');
    sw.innerHTML = store.communities.map((c) => `<option value="${esc(c.id)}" ${c.id === activeCommId ? 'selected' : ''}>${esc(c.name)}</option>`).join('');
    const badge = document.getElementById('headerRoleBadge');
    badge.textContent = roleLabel(user.role);
    badge.className = `tag ${isSuper() ? 'tag-dark' : isAdmin() ? '' : 'tag-muted'}`;
    document.getElementById('headerAccountBtn').textContent = user.name.split(' ')[0];
    document.getElementById('signOutBtn').textContent = t('signOut');
    document.getElementById('closeDrawerBtn').textContent = t('close');
    document.querySelectorAll('.lang-btn').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === lang ? 'true' : 'false'));
  }

  function renderSidebar() {
    const navItems = [
      { grp: t('grpDash'), items: [
        ...(isSuper() ? [{ id: 'super-admin', label: t('superAdmin') }] : []),
        ...(isAdmin() ? [{ id: 'admin', label: t('commAdmin') }] : []),
        { id: 'dashboard', label: t('memberDash') }
      ]},
      { grp: t('grpHub'), items: [
        { id: 'news', label: t('news') },
        { id: 'events', label: t('events') },
        { id: 'chat', label: t('chat') },
        { id: 'discussions', label: t('discussions') },
        { id: 'polls', label: t('polls') },
        { id: 'directory', label: t('directory') },
        { id: 'resources', label: t('resources') },
        { id: 'explore', label: t('explore') }
      ]},
      { grp: t('grpAccount'), items: [
        { id: 'account', label: t('account') },
        { id: 'settings', label: t('settings') }
      ]}
    ];

    document.getElementById('sidebarNav').innerHTML = navItems.map((g) => `
      <div class="nav-group-label">${esc(g.grp)}</div>
      ${g.items.map((item) => `
        <button type="button" class="side-link" data-route="${item.id}" ${activeRoute === item.id ? 'aria-current="page"' : ''}>
          <span>${esc(item.label)}</span>
        </button>
      `).join('')}
    `).join('');

    document.querySelectorAll('.side-link').forEach((btn) => {
      btn.addEventListener('click', () => {
        navigate(btn.dataset.route);
        document.getElementById('sidebar').classList.remove('is-open');
      });
    });
  }

  function navigate(route) {
    if (route === 'super-admin' && !isSuper()) route = 'dashboard';
    if (route === 'admin' && !isAdmin()) route = 'dashboard';
    activeRoute = route;
    window.location.hash = route;
    renderSidebar();
    renderView();
  }

  function pollCardHTML(poll, allowManage = false) {
    const opts = Array.isArray(poll.options_json) ? poll.options_json : [];
    const total = opts.reduce((s, o) => s + Number(o.votes || 0), 0);
    const voted = prefs.votedPolls[poll.id];
    return `
      <article class="card">
        <div style="display:flex;justify-content:space-between;gap:0.5rem;align-items:center;margin-bottom:0.5rem;">
          <span class="tag ${poll.status === 'active' ? 'tag-amber' : 'tag-muted'}">${poll.status === 'active' ? 'LIVE POLL' : 'CLOSED'}</span>
          <span style="font-family:var(--font-mono);font-size:11px;color:var(--ink-muted);" class="tabular">${total} ${t('vote')} · Closes ${esc(poll.closes_at)}</span>
        </div>
        <h3 style="font-size:17px;margin-bottom:0.4rem;">${esc(poll.question)}</h3>
        ${opts.map((o) => {
          const pct = total ? Math.round((Number(o.votes || 0) / total) * 100) : 0;
          return `
            <button type="button" class="poll-opt" data-vote-poll="${esc(poll.id)}" data-vote-opt="${esc(o.id)}" ${poll.status !== 'active' ? 'disabled' : ''}>
              <div class="poll-fill" style="width:${pct}%;"></div>
              <div class="poll-row">
                <span>${voted === o.id ? '✓ ' : ''}${esc(o.label)}</span>
                <span class="tabular">${pct}%</span>
              </div>
            </button>
          `;
        }).join('')}
        ${allowManage && isAdmin() ? `
          <div style="display:flex;gap:0.5rem;margin-top:0.9rem;">
            <button type="button" class="btn btn-outline btn-sm" data-toggle-poll="${esc(poll.id)}">${poll.status === 'active' ? 'Close poll' : 'Reopen poll'}</button>
            <button type="button" class="btn btn-danger btn-sm" data-del-tbl="polls" data-del-id="${esc(poll.id)}">Delete</button>
          </div>
        ` : ''}
      </article>
    `;
  }

  function renderView() {
    const main = document.getElementById('mainView');
    const comm = currentComm();
    const views = {
      'super-admin': renderSuperAdmin,
      'admin': renderCommAdmin,
      'dashboard': renderMemberDash,
      'news': renderNews,
      'events': renderEvents,
      'chat': renderChat,
      'discussions': renderDiscussions,
      'polls': renderPolls,
      'directory': renderDirectory,
      'resources': renderResources,
      'explore': renderExplore,
      'account': renderAccount,
      'settings': renderSettings
    };
    (views[activeRoute] || renderMemberDash)(main, comm);
    bindCommonActions(main);
  }

  function bindCommonActions(root) {
    root.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => navigate(b.dataset.go)));
    root.querySelectorAll('[data-rsvp]').forEach((b) => b.addEventListener('click', () => toggleRSVP(b.dataset.rsvp)));
    root.querySelectorAll('[data-vote-poll]').forEach((b) => b.addEventListener('click', () => votePoll(b.dataset.votePoll, b.dataset.voteOpt)));
    root.querySelectorAll('[data-toggle-poll]').forEach((b) => b.addEventListener('click', () => togglePollStatus(b.dataset.togglePoll)));
    root.querySelectorAll('[data-bookmark]').forEach((b) => b.addEventListener('click', () => toggleBookmark(b.dataset.bookmark)));
    root.querySelectorAll('[data-pin-ann]').forEach((b) => b.addEventListener('click', () => togglePinAnn(b.dataset.pinAnn)));
    root.querySelectorAll('[data-del-tbl]').forEach((b) => b.addEventListener('click', async () => {
      if (!confirm('Delete this item?')) return;
      await DB.remove(b.dataset.delTbl, b.dataset.delId);
      toast('Deleted');
      await refreshAll();
    }));
  }

  /* 1. SUPER ADMIN DASHBOARD */
  function renderSuperAdmin(main) {
    const activeComms = store.communities.filter((c) => c.status === 'active').length;
    const totalMembers = store.communities.reduce((s, c) => s + Number(c.member_count || 0), 0);
    main.innerHTML = `
      <div class="page-head">
        <div>
          <h1>Super Admin Dashboard</h1>
          <p>Global governance across all ConnectUp communities.</p>
        </div>
        <button type="button" class="btn btn-dark" id="newCommBtn">${t('createComm')}</button>
      </div>
      <div class="kpi-grid">
        <div class="card"><div class="kpi-lbl">Communities</div><div class="kpi-val tabular">${store.communities.length}</div></div>
        <div class="card"><div class="kpi-lbl">Active Hubs</div><div class="kpi-val tabular">${activeComms}</div></div>
        <div class="card"><div class="kpi-lbl">Total Members</div><div class="kpi-val tabular">${totalMembers}</div></div>
        <div class="card"><div class="kpi-lbl">Total Posts &amp; Events</div><div class="kpi-val tabular">${store.announcements.length + store.events.length + store.discussions.length}</div></div>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Community</th><th>Category</th><th>Region</th><th>Members</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${store.communities.map((c) => `
              <tr>
                <td><strong>${esc(c.name)}</strong><div style="font-size:12.5px;color:var(--ink-muted);">${esc(c.slug)}</div></td>
                <td><span class="tag tag-muted">${esc(c.category)}</span></td>
                <td>${esc(c.region)}</td>
                <td class="tabular">${c.member_count}</td>
                <td><span class="tag ${c.status === 'active' ? '' : 'tag-amber'}">${esc(c.status)}</span></td>
                <td style="display:flex;gap:0.45rem;">
                  <button type="button" class="btn btn-outline btn-sm" data-enter-comm="${esc(c.id)}">Open</button>
                  <button type="button" class="btn btn-outline btn-sm" data-toggle-comm="${esc(c.id)}">${c.status === 'active' ? 'Pause' : 'Activate'}</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
    document.getElementById('newCommBtn').addEventListener('click', openCreateCommunity);
    main.querySelectorAll('[data-enter-comm]').forEach((b) => b.addEventListener('click', () => { activeCommId = b.dataset.enterComm; renderHeader(); navigate('admin'); }));
    main.querySelectorAll('[data-toggle-comm]').forEach((b) => b.addEventListener('click', async () => {
      const c = store.communities.find((x) => x.id === b.dataset.toggleComm);
      if (!c) return;
      await DB.update('communities', c.id, { status: c.status === 'active' ? 'paused' : 'active' });
      toast('Community status updated');
      refreshAll();
    }));
  }

  /* 2. COMMUNITY ADMIN DASHBOARD */
  function renderCommAdmin(main, comm) {
    const news = byComm(store.announcements);
    const evts = byComm(store.events).filter((e) => !e.is_past);
    const polls = byComm(store.polls).filter((p) => p.status === 'active');
    const discs = byComm(store.discussions);
    main.innerHTML = `
      <div class="page-head">
        <div>
          <h1>Admin Console — ${esc(comm.name)}</h1>
          <p>Manage pinned announcements, events, polls, resources, and community moderation.</p>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:0.5rem;">
          <button type="button" class="btn btn-primary btn-sm" id="admPostNews">${t('postNews')}</button>
          <button type="button" class="btn btn-outline btn-sm" id="admNewEvent">${t('createEvent')}</button>
          <button type="button" class="btn btn-outline btn-sm" id="admNewPoll">${t('createPoll')}</button>
        </div>
      </div>
      <div class="kpi-grid">
        <div class="card"><div class="kpi-lbl">Hub Members</div><div class="kpi-val tabular">${comm.member_count || 1}</div></div>
        <div class="card"><div class="kpi-lbl">Announcements</div><div class="kpi-val tabular">${news.length}</div></div>
        <div class="card"><div class="kpi-lbl">Upcoming Events</div><div class="kpi-val tabular">${evts.length}</div></div>
        <div class="card"><div class="kpi-lbl">Active Polls</div><div class="kpi-val tabular">${polls.length}</div></div>
      </div>
      <div class="grid-2">
        <div class="stack">
          <h2 style="font-size:18px;">Pinned &amp; Recent Notices</h2>
          ${news.slice(0, 3).map((n) => `
            <article class="card ${n.is_pinned ? 'card-pinned' : ''}">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.45rem;">
                <span class="tag">${n.is_pinned ? t('pinned') : esc(n.category)}</span>
                <div style="display:flex;gap:0.4rem;">
                  <button type="button" class="btn btn-outline btn-sm" data-pin-ann="${esc(n.id)}">${n.is_pinned ? 'Unpin' : 'Pin'}</button>
                  <button type="button" class="btn btn-danger btn-sm" data-del-tbl="announcements" data-del-id="${esc(n.id)}">Delete</button>
                </div>
              </div>
              <h3 style="font-size:16px;">${esc(n.title)}</h3>
            </article>
          `).join('') || '<div class="card">No announcements yet.</div>'}
        </div>
        <div class="stack">
          <h2 style="font-size:18px;">Upcoming Event Attendance</h2>
          ${evts.map((e) => {
            const pct = Math.min(100, Math.round(((e.rsvp_count || 0) / Math.max(1, e.capacity || 100)) * 100));
            return `
              <article class="card">
                <h3 style="font-size:16px;margin-bottom:0.25rem;">${esc(e.title)}</h3>
                <p style="font-size:13px;color:var(--ink-muted);" class="tabular">${esc(e.event_date)} · ${e.rsvp_count}/${e.capacity} RSVP (${pct}%)</p>
                <div style="height:7px;background:var(--bg-recess);border-radius:99px;margin-top:0.65rem;overflow:hidden;">
                  <div style="height:100%;width:${pct}%;background:var(--accent-pine);"></div>
                </div>
              </article>
            `;
          }).join('') || '<div class="card">No upcoming events.</div>'}
          <h2 style="font-size:18px;margin-top:0.5rem;">Latest Discussions (${discs.length})</h2>
          <button type="button" class="btn btn-outline btn-sm" data-go="discussions" style="width:fit-content;">Moderate Discussions →</button>
        </div>
      </div>
    `;
    document.getElementById('admPostNews').addEventListener('click', openPostNews);
    document.getElementById('admNewEvent').addEventListener('click', openCreateEvent);
    document.getElementById('admNewPoll').addEventListener('click', openCreatePoll);
  }

  /* 3. MEMBER DASHBOARD */
  function renderMemberDash(main, comm) {
    const pinned = byComm(store.announcements).filter((a) => a.is_pinned)[0] || byComm(store.announcements)[0];
    const upcoming = byComm(store.events).filter((e) => !e.is_past).slice(0, 2);
    const activePoll = byComm(store.polls).find((p) => p.status === 'active');
    const discs = byComm(store.discussions).slice(0, 2);

    main.innerHTML = `
      <div class="page-head">
        <div>
          <h1>${lang === 'id' ? 'Halo' : 'Welcome back'}, ${esc(user.name.split(' ')[0])}.</h1>
          <p>${esc(comm.name)} · ${byComm(store.announcements).filter((a) => a.is_pinned).length} pinned updates · ${byComm(store.polls).filter((p) => p.status === 'active').length} live polls</p>
        </div>
        <button type="button" class="btn btn-primary btn-sm" data-go="chat">Open Chat Channels →</button>
      </div>
      ${pinned ? `
        <article class="card card-pinned" style="margin-bottom:1.1rem;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.45rem;">
            <span class="tag">${pinned.is_pinned ? t('pinned') : esc(pinned.category)}</span>
            <button type="button" class="btn btn-outline btn-sm" data-go="news">All news →</button>
          </div>
          <h2 style="font-size:20px;margin-bottom:0.35rem;">${esc(pinned.title)}</h2>
          <p style="color:var(--ink-muted);max-width:75ch;">${esc(pinned.body)}</p>
        </article>
      ` : ''}
      <div class="grid-2">
        <div class="stack">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <h2 style="font-size:18px;">Upcoming Events</h2>
            <button type="button" class="btn btn-outline btn-sm" data-go="events">See all</button>
          </div>
          ${upcoming.map((e) => {
            const going = prefs.rsvps.includes(e.id);
            return `
              <article class="card">
                <div style="display:flex;justify-content:space-between;gap:1rem;align-items:flex-start;">
                  <div>
                    <span class="tag ${going ? '' : 'tag-muted'}">${going ? t('going') : 'RSVP OPEN'}</span>
                    <h3 style="font-size:17px;margin:0.5rem 0 0.25rem;">${esc(e.title)}</h3>
                    <p style="font-size:13.5px;color:var(--ink-muted);" class="tabular">${esc(e.event_date)} ${esc(e.timezone)} · ${e.rsvp_count} going</p>
                  </div>
                  <button type="button" class="btn ${going ? 'btn-outline' : 'btn-primary'} btn-sm" data-rsvp="${esc(e.id)}">${going ? 'Cancel' : t('rsvp')}</button>
                </div>
              </article>
            `;
          }).join('') || '<div class="card">No upcoming events in this hub.</div>'}
          <h2 style="font-size:18px;margin-top:0.4rem;">Trending Discussions</h2>
          ${discs.map((d) => `
            <article class="card">
              <span class="tag tag-muted">${esc(d.category)}</span>
              <h3 style="font-size:16px;margin:0.45rem 0 0.25rem;">${esc(d.title)}</h3>
              <p style="font-size:13px;color:var(--ink-muted);" class="tabular">${d.upvotes} upvotes · ${(d.replies_json || []).length} replies</p>
            </article>
          `).join('')}
        </div>
        <div class="stack">
          <h2 style="font-size:18px;">Active Poll</h2>
          ${activePoll ? pollCardHTML(activePoll, false) : '<div class="card">No active polls right now.</div>'}
          <div class="card">
            <h3 style="font-size:16px;margin-bottom:0.5rem;">Quick Shortcuts</h3>
            <div style="display:flex;flex-wrap:wrap;gap:0.5rem;">
              <button type="button" class="btn btn-outline btn-sm" data-go="directory">Member Directory</button>
              <button type="button" class="btn btn-outline btn-sm" data-go="resources">Resource Library</button>
              <button type="button" class="btn btn-outline btn-sm" data-go="account">My Account</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /* 4. NEWS & ANNOUNCEMENTS */
  function renderNews(main, comm) {
    const list = byComm(store.announcements).sort((a, b) => Number(b.is_pinned) - Number(a.is_pinned));
    main.innerHTML = `
      <div class="page-head">
        <div><h1>${t('news')}</h1><p>Official updates for ${esc(comm.name)} — always easy to find.</p></div>
        ${isAdmin() ? `<button type="button" class="btn btn-primary btn-sm" id="postNewsBtn">${t('postNews')}</button>` : ''}
      </div>
      <div class="stack">
        ${list.map((a) => {
          const saved = prefs.bookmarks.includes(a.id);
          return `
            <article class="card ${a.is_pinned ? 'card-pinned' : ''}">
              <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:0.5rem;align-items:center;margin-bottom:0.55rem;">
                <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
                  ${a.is_pinned ? `<span class="tag">${t('pinned')}</span>` : ''}
                  <span class="tag tag-muted">${esc(a.category)}</span>
                </div>
                <div style="display:flex;gap:0.4rem;">
                  <button type="button" class="btn btn-outline btn-sm" data-bookmark="${esc(a.id)}">${saved ? 'Saved ✓' : 'Bookmark'}</button>
                  ${isAdmin() ? `<button type="button" class="btn btn-outline btn-sm" data-pin-ann="${esc(a.id)}">${a.is_pinned ? 'Unpin' : 'Pin'}</button>` : ''}
                  ${isAdmin() ? `<button type="button" class="btn btn-danger btn-sm" data-del-tbl="announcements" data-del-id="${esc(a.id)}">Delete</button>` : ''}
                </div>
              </div>
              <h2 style="font-size:20px;margin-bottom:0.4rem;">${esc(a.title)}</h2>
              <p style="color:var(--ink-muted);max-width:74ch;">${esc(a.body)}</p>
              <div style="margin-top:0.85rem;font-size:12.5px;color:var(--ink-muted);">Posted by <strong>${esc(a.author_name)}</strong></div>
            </article>
          `;
        }).join('') || '<div class="card">No announcements yet in this community.</div>'}
      </div>
    `;
    const btn = document.getElementById('postNewsBtn');
    if (btn) btn.addEventListener('click', openPostNews);
  }

  /* 5. EVENTS & LIVE RSVP */
  function renderEvents(main, comm) {
    const evts = byComm(store.events);
    main.innerHTML = `
      <div class="page-head">
        <div><h1>${t('events')}</h1><p>Timezone-clear meetups and live RSVP tracking for ${esc(comm.name)}.</p></div>
        ${isAdmin() ? `<button type="button" class="btn btn-primary btn-sm" id="createEvtBtn">${t('createEvent')}</button>` : ''}
      </div>
      <div class="grid-2">
        ${evts.map((e) => {
          const going = prefs.rsvps.includes(e.id);
          return `
            <article class="card">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.6rem;">
                <span class="tag ${e.is_past ? 'tag-muted' : going ? '' : 'tag-amber'}">${e.is_past ? 'PAST' : going ? 'GOING' : 'RSVP OPEN'}</span>
                <span style="font-family:var(--font-mono);font-size:11px;color:var(--ink-muted);" class="tabular">${e.rsvp_count}/${e.capacity}</span>
              </div>
              <h3 style="font-size:19px;margin-bottom:0.35rem;">${esc(e.title)}</h3>
              <p style="font-size:14px;color:var(--ink-muted);margin-bottom:0.8rem;">${esc(e.description)}</p>
              <div style="font-family:var(--font-mono);font-size:12px;color:var(--ink-primary);margin-bottom:1rem;" class="tabular">
                ${esc(e.event_date)} · ${esc(e.timezone)}<br>${esc(e.location)}
              </div>
              <div style="display:flex;gap:0.5rem;">
                ${!e.is_past ? `<button type="button" class="btn ${going ? 'btn-outline' : 'btn-primary'} btn-sm" data-rsvp="${esc(e.id)}">${going ? 'Cancel RSVP' : 'RSVP Now'}</button>` : ''}
                ${isAdmin() ? `<button type="button" class="btn btn-danger btn-sm" data-del-tbl="events" data-del-id="${esc(e.id)}">Delete</button>` : ''}
              </div>
            </article>
          `;
        }).join('') || '<div class="card">No events scheduled yet.</div>'}
      </div>
    `;
    const btn = document.getElementById('createEvtBtn');
    if (btn) btn.addEventListener('click', openCreateEvent);
  }

  /* 6. STRUCTURED CHAT (+ Promote to News!) */
  function renderChat(main, comm) {
    const channels = ['general', 'events', 'introductions', 'help-desk'];
    const msgs = byComm(store.chat_messages)
      .filter((m) => m.channel === activeChannel)
      .slice()
      .sort((a, b) => {
        const ta = a.created_at ? Date.parse(a.created_at) : 0;
        const tb = b.created_at ? Date.parse(b.created_at) : 0;
        if (ta !== tb) return ta - tb;
        return String(a.id || '').localeCompare(String(b.id || ''));
      });
    main.innerHTML = `
      <div class="page-head">
        <div><h1>${t('chat')}</h1><p>Calm topic channels for ${esc(comm.name)}. Admins can promote any message to permanent News.</p></div>
      </div>
      <div class="chat-shell">
        <div class="chat-channels" role="tablist">
          ${channels.map((ch) => `<button type="button" class="channel-btn" role="tab" aria-selected="${ch === activeChannel ? 'true' : 'false'}" data-ch="${ch}"># ${ch}</button>`).join('')}
        </div>
        <div class="chat-pane">
          <div class="chat-head">
            <strong style="font-family:var(--font-mono);font-size:14px;"># ${activeChannel}</strong>
            <span class="tag tag-muted">${msgs.length} messages</span>
          </div>
          <div class="chat-messages">
            ${msgs.map((m) => `
              <div class="msg-item ${m.is_pinned ? 'is-pinned' : ''}">
                <div class="msg-meta">
                  <div><strong>${esc(m.author_name)}</strong> <span class="tag tag-muted" style="margin-left:0.35rem;">${esc(m.author_role.replace('_', ' '))}</span></div>
                  <span style="font-family:var(--font-mono);font-size:11px;color:var(--ink-muted);">${esc(m.time_label)}</span>
                </div>
                <p style="font-size:14.5px;">${esc(m.body)}</p>
                ${isAdmin() ? `
                  <div style="display:flex;gap:0.4rem;margin-top:0.65rem;">
                    <button type="button" class="btn btn-outline btn-sm" data-promote-msg="${esc(m.id)}">${t('promote')}</button>
                    <button type="button" class="btn btn-danger btn-sm" data-del-tbl="chat_messages" data-del-id="${esc(m.id)}">Delete</button>
                  </div>
                ` : ''}
              </div>
            `).join('') || '<p style="color:var(--ink-muted);">No messages in this channel yet. Start the conversation below.</p>'}
          </div>
          <form class="chat-composer" id="chatForm">
            <input type="text" class="input" id="chatInput" placeholder="Write a message in #${activeChannel}..." required>
            <button type="submit" class="btn btn-primary btn-sm">Send</button>
          </form>
        </div>
      </div>
    `;

    const msgBox = main.querySelector('.chat-messages');
    if (msgBox) msgBox.scrollTop = msgBox.scrollHeight;

    main.querySelectorAll('[data-ch]').forEach((b) => b.addEventListener('click', () => { activeChannel = b.dataset.ch; renderChat(main, comm); bindCommonActions(main); }));
    main.querySelectorAll('[data-promote-msg]').forEach((b) => b.addEventListener('click', async () => {
      const m = store.chat_messages.find((x) => x.id === b.dataset.promoteMsg);
      if (!m) return;
      await DB.insert('announcements', {
        id: DB.uid('ann'),
        community_id: activeCommId,
        author_name: user.name,
        category: 'From Chat',
        title: `Highlighted from #${m.channel}`,
        body: `${m.author_name}: "${m.body}"`,
        is_pinned: true
      });
      toast('Promoted message to News & pinned!');
      await refreshAll();
    }));

    document.getElementById('chatForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = document.getElementById('chatInput');
      const body = input.value.trim();
      if (!body) return;
      await DB.insert('chat_messages', {
        id: DB.uid('msg'),
        community_id: activeCommId,
        channel: activeChannel,
        author_name: user.name,
        author_role: user.role,
        body,
        is_pinned: false,
        time_label: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        created_at: new Date().toISOString()
      });
      toast('Message sent');
      await refreshAll();
    });
  }

  /* 7. DISCUSSIONS */
  function renderDiscussions(main, comm) {
    const discs = byComm(store.discussions).sort((a, b) => Number(b.upvotes || 0) - Number(a.upvotes || 0));
    main.innerHTML = `
      <div class="page-head">
        <div><h1>${t('discussions')}</h1><p>Structured proposals and Q&amp;A for ${esc(comm.name)}.</p></div>
        <button type="button" class="btn btn-primary btn-sm" id="newDiscBtn">${t('newThread')}</button>
      </div>
      <div class="stack">
        ${discs.map((d) => {
          const up = prefs.upvotedDisc.includes(d.id);
          const replies = Array.isArray(d.replies_json) ? d.replies_json : [];
          return `
            <article class="card">
              <div style="display:flex;justify-content:space-between;gap:1rem;align-items:flex-start;">
                <div>
                  <div style="display:flex;gap:0.45rem;margin-bottom:0.45rem;">
                    <span class="tag tag-muted">${esc(d.category)}</span>
                    ${d.is_solved ? '<span class="tag">SOLVED</span>' : ''}
                  </div>
                  <h3 style="font-size:18px;margin-bottom:0.35rem;">${esc(d.title)}</h3>
                  <p style="font-size:14.5px;color:var(--ink-muted);max-width:70ch;">${esc(d.body)}</p>
                  <div style="margin-top:0.7rem;display:flex;gap:0.65rem;align-items:center;">
                    <span style="font-size:12.5px;color:var(--ink-muted);">By ${esc(d.author_name)} · ${replies.length} replies</span>
                    <button type="button" class="btn btn-outline btn-sm" data-open-disc="${esc(d.id)}">Open thread</button>
                    ${isAdmin() ? `<button type="button" class="btn btn-danger btn-sm" data-del-tbl="discussions" data-del-id="${esc(d.id)}">Delete</button>` : ''}
                  </div>
                </div>
                <button type="button" class="btn ${up ? 'btn-primary' : 'btn-outline'} btn-sm tabular" data-upvote="${esc(d.id)}">▲ ${d.upvotes || 0}</button>
              </div>
            </article>
          `;
        }).join('') || '<div class="card">No discussions yet. Start one!</div>'}
      </div>
    `;
    document.getElementById('newDiscBtn').addEventListener('click', openNewDiscussion);
    main.querySelectorAll('[data-upvote]').forEach((b) => b.addEventListener('click', () => toggleUpvote(b.dataset.upvote)));
    main.querySelectorAll('[data-open-disc]').forEach((b) => b.addEventListener('click', () => openThread(b.dataset.openDisc)));
  }

  /* 8. POLLS */
  function renderPolls(main, comm) {
    const polls = byComm(store.polls);
    main.innerHTML = `
      <div class="page-head">
        <div><h1>${t('polls')}</h1><p>Make transparent community decisions in ${esc(comm.name)}.</p></div>
        ${isAdmin() ? `<button type="button" class="btn btn-primary btn-sm" id="createPollBtn">${t('createPoll')}</button>` : ''}
      </div>
      <div class="grid-2">${polls.map((p) => pollCardHTML(p, true)).join('') || '<div class="card">No polls yet.</div>'}</div>
    `;
    const btn = document.getElementById('createPollBtn');
    if (btn) btn.addEventListener('click', openCreatePoll);
  }

  /* 9. MEMBER DIRECTORY */
  function renderDirectory(main) {
    main.innerHTML = `
      <div class="page-head">
        <div><h1>${t('directory')}</h1><p>Connect with members across chapters by role, skill, and country.</p></div>
      </div>
      <div class="toolbar">
        <input type="search" class="input" id="dirSearch" placeholder="Search name, skill, country...">
        <select class="select" id="dirRole">
          <option value="all">All roles</option>
          <option value="super_admin">Super Admin</option>
          <option value="community_admin">Community Admin</option>
          <option value="member">Member</option>
        </select>
      </div>
      <div class="grid-3" id="dirGrid"></div>
    `;
    const paint = () => {
      const q = document.getElementById('dirSearch').value.toLowerCase();
      const r = document.getElementById('dirRole').value;
      const list = store.profiles.filter((p) => (r === 'all' || p.role === r) && `${p.name} ${p.skills} ${p.country}`.toLowerCase().includes(q));
      document.getElementById('dirGrid').innerHTML = list.map((p) => `
        <article class="card">
          <div style="display:flex;gap:0.85rem;align-items:center;margin-bottom:0.85rem;">
            <div class="avatar">${esc(initials(p.name))}</div>
            <div>
              <h3 style="font-size:16px;">${esc(p.name)}</h3>
              <span class="tag ${p.role === 'super_admin' ? 'tag-dark' : p.role === 'community_admin' ? '' : 'tag-muted'}">${roleLabel(p.role)}</span>
            </div>
          </div>
          <p style="font-size:13.5px;color:var(--ink-muted);margin-bottom:0.65rem;">${esc(p.bio || '')}</p>
          <div style="font-size:12.5px;"><strong>Skills:</strong> ${esc(p.skills)}</div>
          <div style="font-size:12.5px;color:var(--ink-muted);margin-top:0.25rem;">${esc(p.country)} · ${esc(p.timezone)}</div>
          ${p.show_email !== false ? `<div style="font-family:var(--font-mono);font-size:11.5px;color:var(--ink-muted);margin-top:0.45rem;">${esc(p.email)}</div>` : ''}
        </article>
      `).join('');
    };
    document.getElementById('dirSearch').addEventListener('input', paint);
    document.getElementById('dirRole').addEventListener('change', paint);
    paint();
  }

  /* 10. RESOURCE LIBRARY */
  function renderResources(main, comm) {
    const resList = byComm(store.resources);
    main.innerHTML = `
      <div class="page-head">
        <div><h1>${t('resources')}</h1><p>Curated guides, handbooks, and templates for ${esc(comm.name)}.</p></div>
        ${isAdmin() ? `<button type="button" class="btn btn-primary btn-sm" id="addResBtn">${t('addRes')}</button>` : ''}
      </div>
      <div class="grid-3">
        ${resList.map((r) => {
          const saved = prefs.bookmarks.includes(r.id);
          return `
            <article class="card">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.65rem;">
                <span class="tag">${esc(r.type)}</span>
                <span class="tag tag-muted">${esc(r.category)}</span>
              </div>
              <h3 style="font-size:17px;margin-bottom:0.35rem;">${esc(r.title)}</h3>
              <p style="font-size:14px;color:var(--ink-muted);margin-bottom:1rem;">${esc(r.description)}</p>
              <div style="display:flex;flex-wrap:wrap;gap:0.45rem;">
                <a href="${esc(r.url)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm">Open ↗</a>
                <button type="button" class="btn btn-outline btn-sm" data-bookmark="${esc(r.id)}">${saved ? 'Saved ✓' : 'Save'}</button>
                ${isAdmin() ? `<button type="button" class="btn btn-danger btn-sm" data-del-tbl="resources" data-del-id="${esc(r.id)}">Delete</button>` : ''}
              </div>
            </article>
          `;
        }).join('') || '<div class="card">No resources added yet.</div>'}
      </div>
    `;
    const btn = document.getElementById('addResBtn');
    if (btn) btn.addEventListener('click', openAddResource);
  }

  /* 11. EXPLORE COMMUNITIES */
  function renderExplore(main) {
    main.innerHTML = `
      <div class="page-head">
        <div><h1>${t('explore')}</h1><p>Discover and switch between global hubs on ConnectUp.</p></div>
      </div>
      <div class="grid-3">
        ${store.communities.map((c) => {
          const joined = prefs.joinedComms.includes(c.id);
          return `
            <article class="card">
              <span class="tag">${esc(c.category)}</span>
              <h3 style="font-size:19px;margin:0.6rem 0 0.35rem;">${esc(c.name)}</h3>
              <p style="font-size:14px;color:var(--ink-muted);margin-bottom:0.9rem;">${esc(c.description)}</p>
              <div style="font-family:var(--font-mono);font-size:11.5px;color:var(--ink-muted);margin-bottom:1rem;" class="tabular">${c.member_count} members · ${esc(c.region)}</div>
              <div style="display:flex;gap:0.5rem;">
                <button type="button" class="btn btn-primary btn-sm" data-open-hub="${esc(c.id)}">Open Hub</button>
                <button type="button" class="btn btn-outline btn-sm" data-join-hub="${esc(c.id)}">${joined ? 'Joined ✓' : 'Join'}</button>
              </div>
            </article>
          `;
        }).join('')}
      </div>
    `;
    main.querySelectorAll('[data-open-hub]').forEach((b) => b.addEventListener('click', () => { activeCommId = b.dataset.openHub; renderHeader(); navigate('dashboard'); }));
    main.querySelectorAll('[data-join-hub]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.joinHub;
      if (prefs.joinedComms.includes(id)) prefs.joinedComms = prefs.joinedComms.filter((x) => x !== id);
      else prefs.joinedComms.push(id);
      savePrefs();
      renderExplore(main);
    }));
  }

  /* 12. MY ACCOUNT / PROFILE */
  function renderAccount(main) {
    const myRsvps = store.events.filter((e) => prefs.rsvps.includes(e.id));
    const myBookmarks = [...store.announcements, ...store.resources].filter((x) => prefs.bookmarks.includes(x.id));
    const joined = store.communities.filter((c) => prefs.joinedComms.includes(c.id));
    main.innerHTML = `
      <div class="page-head">
        <div><h1>${t('account')}</h1><p>Your profile, activity summary, and saved items across ConnectUp.</p></div>
        <button type="button" class="btn btn-primary btn-sm" data-go="settings">${t('settings')} →</button>
      </div>
      <div class="card" style="display:flex;flex-wrap:wrap;gap:1.25rem;align-items:center;margin-bottom:1.25rem;">
        <div class="avatar avatar-lg">${esc(initials(user.name))}</div>
        <div style="flex:1;min-width:220px;">
          <h2 style="font-size:22px;">${esc(user.name)}</h2>
          <p style="font-size:14px;color:var(--ink-muted);margin:0.2rem 0 0.55rem;">${esc(user.email)} · ${esc(user.country)} · ${esc(user.timezone)}</p>
          <span class="tag ${isSuper() ? 'tag-dark' : ''}">${roleLabel(user.role)}</span>
        </div>
      </div>
      <div class="kpi-grid">
        <div class="card"><div class="kpi-lbl">Joined Hubs</div><div class="kpi-val tabular">${joined.length}</div></div>
        <div class="card"><div class="kpi-lbl">Events RSVP'd</div><div class="kpi-val tabular">${myRsvps.length}</div></div>
        <div class="card"><div class="kpi-lbl">Polls Voted</div><div class="kpi-val tabular">${Object.keys(prefs.votedPolls).length}</div></div>
        <div class="card"><div class="kpi-lbl">Saved Items</div><div class="kpi-val tabular">${myBookmarks.length}</div></div>
      </div>
      <div class="grid-2">
        <div class="card">
          <h3 style="font-size:17px;margin-bottom:0.65rem;">My Joined Communities</h3>
          ${joined.map((c) => `<div style="display:flex;justify-content:space-between;align-items:center;padding:0.55rem 0;border-bottom:1px solid var(--border);"><span><strong>${esc(c.name)}</strong></span><button type="button" class="btn btn-outline btn-sm" data-open-hub="${esc(c.id)}">Open</button></div>`).join('') || '<p style="color:var(--ink-muted);">None joined yet.</p>'}
        </div>
        <div class="card">
          <h3 style="font-size:17px;margin-bottom:0.65rem;">My Bookmarks &amp; RSVPs</h3>
          ${myRsvps.map((e) => `<div style="padding:0.45rem 0;border-bottom:1px solid var(--border);font-size:14px;">📅 ${esc(e.title)}</div>`).join('')}
          ${myBookmarks.map((b) => `<div style="padding:0.45rem 0;border-bottom:1px solid var(--border);font-size:14px;">🔖 ${esc(b.title)}</div>`).join('')}
          ${!myRsvps.length && !myBookmarks.length ? '<p style="color:var(--ink-muted);">RSVP to an event or bookmark news/resources to see them here.</p>' : ''}
        </div>
      </div>
    `;
    main.querySelectorAll('[data-open-hub]').forEach((b) => b.addEventListener('click', () => { activeCommId = b.dataset.openHub; renderHeader(); navigate('dashboard'); }));
  }

  /* 13. ACCOUNT SETTINGS */
  function renderSettings(main) {
    main.innerHTML = `
      <div class="page-head">
        <div><h1>${t('settings')}</h1><p>Manage profile info, language, notifications, privacy, and session.</p></div>
        <button type="button" class="btn btn-outline btn-sm" data-go="account">← ${t('account')}</button>
      </div>
      <div class="grid-2">
        <form class="card stack" id="profileForm">
          <h2 style="font-size:18px;">Profile Information</h2>
          <div class="field"><label>Display name</label><input class="input" id="sName" value="${esc(user.name)}"></div>
          <div class="field"><label>Country</label><input class="input" id="sCountry" value="${esc(user.country)}"></div>
          <div class="field"><label>Timezone</label><input class="input" id="sTz" value="${esc(user.timezone)}"></div>
          <div class="field"><label>Skills</label><input class="input" id="sSkills" value="${esc(user.skills)}"></div>
          <div class="field"><label>Bio</label><textarea class="textarea" id="sBio">${esc(user.bio)}</textarea></div>
          <label style="display:flex;gap:0.6rem;align-items:center;font-size:14px;"><input type="checkbox" id="sShowEmail" ${user.show_email !== false ? 'checked' : ''}> Show email in Member Directory</label>
          <button type="submit" class="btn btn-primary">${t('saveChanges')}</button>
        </form>
        <div class="stack">
          <div class="card stack">
            <h2 style="font-size:18px;">Notifications &amp; Language</h2>
            <label style="display:flex;gap:0.6rem;align-items:center;font-size:14px;"><input type="checkbox" id="nNews" ${prefs.notifyNews ? 'checked' : ''}> Official Announcements</label>
            <label style="display:flex;gap:0.6rem;align-items:center;font-size:14px;"><input type="checkbox" id="nEvents" ${prefs.notifyEvents ? 'checked' : ''}> Event Reminders (24h before)</label>
            <label style="display:flex;gap:0.6rem;align-items:center;font-size:14px;"><input type="checkbox" id="nPolls" ${prefs.notifyPolls ? 'checked' : ''}> Live Poll Deadlines</label>
            <label style="display:flex;gap:0.6rem;align-items:center;font-size:14px;"><input type="checkbox" id="nChat" ${prefs.notifyChat ? 'checked' : ''}> Chat Mentions</label>
          </div>
          <div class="card stack">
            <h2 style="font-size:18px;">Switch Demo Role (Judges)</h2>
            <p style="font-size:13.5px;color:var(--ink-muted);">Test all three permission levels immediately without signing out.</p>
            <div style="display:flex;flex-wrap:wrap;gap:0.5rem;">
              <button type="button" class="btn btn-dark btn-sm" data-switch-role="super_admin">Super Admin</button>
              <button type="button" class="btn btn-outline btn-sm" data-switch-role="community_admin">Community Admin</button>
              <button type="button" class="btn btn-outline btn-sm" data-switch-role="member">Member</button>
            </div>
          </div>
          <div class="card">
            <h2 style="font-size:18px;margin-bottom:0.5rem;">Session</h2>
            <button type="button" class="btn btn-danger btn-sm" id="settingsSignOutBtn">${t('signOut')}</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('profileForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const patch = {
        name: document.getElementById('sName').value.trim() || user.name,
        country: document.getElementById('sCountry').value.trim(),
        timezone: document.getElementById('sTz').value.trim(),
        skills: document.getElementById('sSkills').value.trim(),
        bio: document.getElementById('sBio').value.trim(),
        show_email: document.getElementById('sShowEmail').checked
      };
      user = { ...user, ...patch };
      DB.setSession(user);
      await DB.update('profiles', user.id, patch);
      toast(t('saved'));
      renderHeader();
    });

    ['nNews', 'nEvents', 'nPolls', 'nChat'].forEach((id) => {
      document.getElementById(id).addEventListener('change', () => {
        prefs.notifyNews = document.getElementById('nNews').checked;
        prefs.notifyEvents = document.getElementById('nEvents').checked;
        prefs.notifyPolls = document.getElementById('nPolls').checked;
        prefs.notifyChat = document.getElementById('nChat').checked;
        savePrefs();
        toast('Notification preferences saved');
      });
    });

    main.querySelectorAll('[data-switch-role]').forEach((b) => b.addEventListener('click', () => {
      user = { ...user, role: b.dataset.switchRole };
      DB.setSession(user);
      renderHeader();
      renderSidebar();
      toast(`Switched to ${roleLabel(user.role)}`);
      navigate(user.role === 'super_admin' ? 'super-admin' : user.role === 'community_admin' ? 'admin' : 'dashboard');
    }));

    document.getElementById('settingsSignOutBtn').addEventListener('click', () => { DB.clearSession(); window.location.href = 'index.html'; });
  }

  /* Interactive Mutations */
  async function toggleRSVP(id) {
    const e = store.events.find((x) => x.id === id);
    if (!e) return;
    const going = prefs.rsvps.includes(id);
    const nextCount = Math.max(0, Number(e.rsvp_count || 0) + (going ? -1 : 1));
    prefs.rsvps = going ? prefs.rsvps.filter((x) => x !== id) : [...prefs.rsvps, id];
    savePrefs();
    await DB.update('events', id, { rsvp_count: nextCount });
    toast(going ? 'RSVP canceled' : 'RSVP confirmed!');
    refreshAll();
  }

  async function votePoll(pollId, optId) {
    const p = store.polls.find((x) => x.id === pollId);
    if (!p || p.status !== 'active') return;
    const prev = prefs.votedPolls[pollId];
    const opts = (p.options_json || []).map((o) => {
      let votes = Number(o.votes || 0);
      if (o.id === prev) votes = Math.max(0, votes - 1);
      if (o.id === optId) votes += 1;
      return { ...o, votes };
    });
    prefs.votedPolls[pollId] = optId;
    savePrefs();
    await DB.update('polls', pollId, { options_json: opts });
    toast('Vote recorded');
    refreshAll();
  }

  async function togglePollStatus(id) {
    const p = store.polls.find((x) => x.id === id);
    if (!p) return;
    await DB.update('polls', id, { status: p.status === 'active' ? 'closed' : 'active' });
    toast('Poll updated');
    refreshAll();
  }

  function toggleBookmark(id) {
    prefs.bookmarks = prefs.bookmarks.includes(id) ? prefs.bookmarks.filter((x) => x !== id) : [...prefs.bookmarks, id];
    savePrefs();
    toast('Bookmark updated');
    renderView();
  }

  async function togglePinAnn(id) {
    const a = store.announcements.find((x) => x.id === id);
    if (!a) return;
    await DB.update('announcements', id, { is_pinned: !a.is_pinned });
    toast(a.is_pinned ? 'Unpinned' : 'Pinned to top');
    refreshAll();
  }

  async function toggleUpvote(id) {
    const d = store.discussions.find((x) => x.id === id);
    if (!d) return;
    const up = prefs.upvotedDisc.includes(id);
    prefs.upvotedDisc = up ? prefs.upvotedDisc.filter((x) => x !== id) : [...prefs.upvotedDisc, id];
    savePrefs();
    await DB.update('discussions', id, { upvotes: Math.max(0, Number(d.upvotes || 0) + (up ? -1 : 1)) });
    refreshAll();
  }

  function openThread(id) {
    const d = store.discussions.find((x) => x.id === id);
    if (!d) return;
    const replies = Array.isArray(d.replies_json) ? d.replies_json : [];
    openDrawer(d.title, `
      <span class="tag tag-muted" style="width:fit-content;">${esc(d.category)}</span>
      <p style="font-size:15px;">${esc(d.body)}</p>
      <div style="border-top:1px solid var(--border);padding-top:1rem;display:grid;gap:0.75rem;">
        <strong style="font-size:14px;">Replies (${replies.length})</strong>
        ${replies.map((r) => `<div class="card" style="padding:0.85rem;"><strong>${esc(r.author)}</strong> <span style="font-size:12px;color:var(--ink-muted);">· ${esc(r.time)}</span><p style="margin-top:0.35rem;font-size:14px;">${esc(r.body)}</p></div>`).join('') || '<p style="font-size:13.5px;color:var(--ink-muted);">No replies yet.</p>'}
      </div>
      <form id="replyForm" style="display:grid;gap:0.65rem;margin-top:0.5rem;">
        <textarea class="textarea" id="replyText" placeholder="Write a helpful reply..." required></textarea>
        <button type="submit" class="btn btn-primary btn-sm">Post reply</button>
      </form>
    `, (body) => {
      body.querySelector('#replyForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const txt = body.querySelector('#replyText').value.trim();
        if (!txt) return;
        const next = [...replies, { author: user.name, role: user.role, body: txt, time: 'Just now' }];
        await DB.update('discussions', id, { replies_json: next });
        closeDrawer();
        toast('Reply posted');
        refreshAll();
      });
    });
  }

  /* Create Drawers */
  function openCreateCommunity() {
    openDrawer('New Community Hub', `
      <form id="fComm" class="stack">
        <div class="field"><label>Name *</label><input class="input" id="cName" required></div>
        <div class="field"><label>Category</label><input class="input" id="cCat" value="Tech"></div>
        <div class="field"><label>Region</label><input class="input" id="cReg" value="Global"></div>
        <div class="field"><label>Description</label><textarea class="textarea" id="cDesc"></textarea></div>
        <button type="submit" class="btn btn-dark">Create community</button>
      </form>
    `, (b) => b.querySelector('#fComm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = b.querySelector('#cName').value.trim();
      if (!name) return;
      await DB.insert('communities', {
        id: DB.uid('comm'), slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        name, category: b.querySelector('#cCat').value.trim() || 'Tech',
        region: b.querySelector('#cReg').value.trim() || 'Global',
        description: b.querySelector('#cDesc').value.trim(), status: 'active', member_count: 1
      });
      closeDrawer(); toast('Community created'); refreshAll();
    }));
  }

  function openPostNews() {
    openDrawer('Post Announcement', `
      <form id="fNews" class="stack">
        <div class="field"><label>Title *</label><input class="input" id="aTitle" required></div>
        <div class="field"><label>Category</label><select class="select" id="aCat"><option>Update</option><option>Policy</option><option>Opportunity</option><option>Event Recap</option></select></div>
        <div class="field"><label>Content *</label><textarea class="textarea" id="aBody" required></textarea></div>
        <label style="display:flex;gap:0.55rem;align-items:center;font-size:14px;"><input type="checkbox" id="aPin" checked> Pin to top</label>
        <button type="submit" class="btn btn-primary">Publish announcement</button>
      </form>
    `, (b) => b.querySelector('#fNews').addEventListener('submit', async (e) => {
      e.preventDefault();
      await DB.insert('announcements', {
        id: DB.uid('ann'), community_id: activeCommId, author_name: user.name,
        category: b.querySelector('#aCat').value, title: b.querySelector('#aTitle').value.trim(),
        body: b.querySelector('#aBody').value.trim(), is_pinned: b.querySelector('#aPin').checked
      });
      closeDrawer(); toast('Announcement published'); refreshAll();
    }));
  }

  function openCreateEvent() {
    openDrawer('Create Event', `
      <form id="fEvt" class="stack">
        <div class="field"><label>Event title *</label><input class="input" id="eTitle" required></div>
        <div class="field"><label>Date &amp; time *</label><input class="input" id="eDate" value="2027-02-14 19:00" required></div>
        <div class="field"><label>Timezone</label><input class="input" id="eTz" value="WIB (UTC+7)"></div>
        <div class="field"><label>Location</label><input class="input" id="eLoc" value="Online"></div>
        <div class="field"><label>Capacity</label><input class="input" id="eCap" type="number" value="60"></div>
        <div class="field"><label>Description</label><textarea class="textarea" id="eDesc"></textarea></div>
        <button type="submit" class="btn btn-primary">Publish event</button>
      </form>
    `, (b) => b.querySelector('#fEvt').addEventListener('submit', async (e) => {
      e.preventDefault();
      await DB.insert('events', {
        id: DB.uid('evt'), community_id: activeCommId, title: b.querySelector('#eTitle').value.trim(),
        event_date: b.querySelector('#eDate').value.trim(), timezone: b.querySelector('#eTz').value.trim(),
        location: b.querySelector('#eLoc').value.trim(), capacity: Number(b.querySelector('#eCap').value || 60),
        description: b.querySelector('#eDesc').value.trim(), rsvp_count: 1, is_past: false
      });
      closeDrawer(); toast('Event published'); refreshAll();
    }));
  }

  function openNewDiscussion() {
    openDrawer('Start Discussion', `
      <form id="fDisc" class="stack">
        <div class="field"><label>Title *</label><input class="input" id="dTitle" required></div>
        <div class="field"><label>Category</label><select class="select" id="dCat"><option>Proposal</option><option>Question</option><option>Feedback</option><option>Showcase</option></select></div>
        <div class="field"><label>Details *</label><textarea class="textarea" id="dBody" required></textarea></div>
        <button type="submit" class="btn btn-primary">Post thread</button>
      </form>
    `, (b) => b.querySelector('#fDisc').addEventListener('submit', async (e) => {
      e.preventDefault();
      await DB.insert('discussions', {
        id: DB.uid('disc'), community_id: activeCommId, author_name: user.name,
        category: b.querySelector('#dCat').value, title: b.querySelector('#dTitle').value.trim(),
        body: b.querySelector('#dBody').value.trim(), upvotes: 1, replies_json: [], is_solved: false
      });
      closeDrawer(); toast('Discussion posted'); refreshAll();
    }));
  }

  function openCreatePoll() {
    openDrawer('Launch Poll', `
      <form id="fPoll" class="stack">
        <div class="field"><label>Question *</label><input class="input" id="pQ" required></div>
        <div class="field"><label>Option 1 *</label><input class="input" id="pO1" required></div>
        <div class="field"><label>Option 2 *</label><input class="input" id="pO2" required></div>
        <div class="field"><label>Option 3 (optional)</label><input class="input" id="pO3"></div>
        <div class="field"><label>Closes on</label><input class="input" id="pClose" value="2027-02-15"></div>
        <button type="submit" class="btn btn-primary">Launch poll</button>
      </form>
    `, (b) => b.querySelector('#fPoll').addEventListener('submit', async (e) => {
      e.preventDefault();
      const opts = [b.querySelector('#pO1').value.trim(), b.querySelector('#pO2').value.trim(), b.querySelector('#pO3').value.trim()]
        .filter(Boolean).map((label, i) => ({ id: String.fromCharCode(97 + i), label, votes: 0 }));
      await DB.insert('polls', {
        id: DB.uid('poll'), community_id: activeCommId, question: b.querySelector('#pQ').value.trim(),
        options_json: opts, status: 'active', closes_at: b.querySelector('#pClose').value.trim()
      });
      closeDrawer(); toast('Poll launched'); refreshAll();
    }));
  }

  function openAddResource() {
    openDrawer('Add Resource', `
      <form id="fRes" class="stack">
        <div class="field"><label>Title *</label><input class="input" id="rTitle" required></div>
        <div class="field"><label>Category</label><select class="select" id="rCat"><option>Guides</option><option>Onboarding</option><option>Templates</option><option>Tools</option></select></div>
        <div class="field"><label>Type</label><select class="select" id="rType"><option>GUIDE</option><option>PDF</option><option>LINK</option></select></div>
        <div class="field"><label>URL *</label><input class="input" id="rUrl" value="https://" required></div>
        <div class="field"><label>Description</label><textarea class="textarea" id="rDesc"></textarea></div>
        <button type="submit" class="btn btn-primary">Save resource</button>
      </form>
    `, (b) => b.querySelector('#fRes').addEventListener('submit', async (e) => {
      e.preventDefault();
      await DB.insert('resources', {
        id: DB.uid('res'), community_id: activeCommId, title: b.querySelector('#rTitle').value.trim(),
        category: b.querySelector('#rCat').value, type: b.querySelector('#rType').value,
        url: b.querySelector('#rUrl').value.trim(), description: b.querySelector('#rDesc').value.trim()
      });
      closeDrawer(); toast('Resource added'); refreshAll();
    }));
  }

  /* Global Listeners */
  document.getElementById('communitySwitcher').addEventListener('change', (e) => { activeCommId = e.target.value; renderView(); });
  document.querySelectorAll('.lang-btn').forEach((b) => b.addEventListener('click', () => {
    lang = b.dataset.lang; prefs.lang = lang; savePrefs(); renderHeader(); renderSidebar(); renderView();
  }));
  document.getElementById('signOutBtn').addEventListener('click', () => { DB.clearSession(); window.location.href = 'index.html'; });
  document.getElementById('closeDrawerBtn').addEventListener('click', closeDrawer);
  document.getElementById('drawerBackdrop').addEventListener('click', closeDrawer);
  document.getElementById('mobileMenuBtn').addEventListener('click', () => {
    const open = document.getElementById('sidebar').classList.toggle('is-open');
    document.getElementById('mobileMenuBtn').setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDrawer(); });
  window.addEventListener('hashchange', () => {
    const h = window.location.hash.replace('#', '');
    if (h && h !== activeRoute) { activeRoute = h; renderSidebar(); renderView(); }
  });

  refreshAll();
})();
