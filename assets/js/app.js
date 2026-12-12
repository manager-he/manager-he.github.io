/* =====================================================================
   Renderer + router — turns window.SITE (data/site.js) into pages.
     #/                → home
     #/<page-id>       → a page from SITE.pages
     #/<page-id>/<slug>→ a single project (for pages of type "projects")
   To add a new page type, add a function to RENDERERS below.
   ===================================================================== */
(() => {
  'use strict';

  const SITE = window.SITE;
  const main = document.getElementById('main');
  if (!SITE) {
    main.innerHTML = '<p style="padding:4rem">Could not load <code>data/site.js</code>.</p>';
    return;
  }

  /* ---------- helpers ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = (n) => String(n).padStart(2, '0');
  const slugify = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const when = (a, b) => (!a ? '' : b === a ? esc(a) : `${esc(a)} — ${b ? esc(b) : 'Now'}`);
  const isExternal = (url) => /^https?:\/\//.test(url);
  const linkAttrs = (url) => `href="${esc(url)}"${isExternal(url) ? ' target="_blank" rel="noopener"' : ''}`;
  const plural = (n, w) => `${pad(n)} ${w}${n === 1 ? '' : 's'}`;
  const nameInitials = (name) => {
    const nick = name.match(/\(([^)]+)\)/);
    const words = name.replace(/\([^)]*\)/g, ' ').trim().split(/\s+/);
    const first = nick ? nick[1].trim() : words[0];
    return ((first[0] || '') + (words.length > 1 ? words[words.length - 1][0] : '')).toUpperCase();
  };
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ARROW = '<svg class="arrow" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* ---------- normalise data ---------- */
  const PROFILE = SITE.profile;
  const HOME = SITE.home || {};
  const PAGES = (SITE.pages || SITE.sections || []).map((p, i) => ({ ...p, n: i + 1 }));
  PAGES.filter((p) => p.type === 'projects').forEach((page) => {
    page.items = (page.items || []).map((x, i) => ({ ...x, slug: x.slug || slugify(x.title), n: i + 1, tags: x.tags || [] }));
  });
  const PROJECT_PAGE = PAGES.find((p) => p.type === 'projects');
  const ALL_PROJECTS = PROJECT_PAGE ? PROJECT_PAGE.items : [];
  const projectHref = (page, p) => `#/${page.id}/${encodeURIComponent(p.slug)}`;

  /* ---------- generative cover art (deterministic per project) ---------- */
  function hash(str) {
    let h = 2166136261;
    for (const c of String(str)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return h >>> 0;
  }
  function cover(seed) {
    let s = hash(seed) || 1;
    const rnd = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
    const W = 640, H = 400;
    const kind = s % 4;
    let lines = '';
    if (kind === 0) {               // concentric rings
      const cx = rnd() * W, cy = rnd() * H;
      for (let r = 8; r < 900; r += 12 + rnd() * 6) lines += `<circle cx="${cx | 0}" cy="${cy | 0}" r="${r | 0}"/>`;
    } else if (kind === 1) {        // contour waves
      const a = 8 + rnd() * 18, f = 0.006 + rnd() * 0.012, ph = rnd() * 6;
      for (let y = -30; y < H + 30; y += 11) {
        let d = `M0 ${y}`;
        for (let x = 0; x <= W; x += 16) d += `L${x} ${(y + Math.sin(x * f + ph + y * 0.015) * a).toFixed(1)}`;
        lines += `<path d="${d}"/>`;
      }
    } else if (kind === 2) {        // dot field
      for (let x = 12; x < W; x += 20) for (let y = 12; y < H; y += 20) {
        const r = Math.max(0.6, 4.2 * Math.abs(Math.sin(x * 0.01 + rnd() * 0.4) * Math.cos(y * 0.013)));
        lines += `<circle cx="${x}" cy="${y}" r="${r.toFixed(1)}" fill="currentColor" stroke="none"/>`;
      }
    } else {                        // rotated hatch
      const ang = (rnd() * 120 - 60) | 0;
      let g = '';
      for (let i = -W; i < W * 2; i += 9 + ((rnd() * 8) | 0)) g += `<line x1="${i}" y1="-400" x2="${i}" y2="${H + 400}"/>`;
      lines = `<g transform="rotate(${ang} ${W / 2} ${H / 2})">${g}</g>`;
    }
    const bx = (rnd() * W) | 0, by = (rnd() * H) | 0, br = (60 + rnd() * 90) | 0;
    return `<svg class="gen" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <circle class="gen-blob" cx="${bx}" cy="${by}" r="${br}"/>
      <g fill="none" stroke="currentColor" stroke-width="1.1">${lines}</g></svg>`;
  }
  const media = (p) => {
    if (!p.image) return cover(p.slug);
    const [fit, ...pos] = (p.imageFit || '').trim().split(/\s+/); // e.g. "cover left top"
    const fill = fit === 'cover' ? ` class="fill" style="object-position:${esc(pos.join(' ') || 'center')}"` : '';
    return `<img src="${esc(p.image)}"${fill} alt="" loading="lazy">`;
  };

  /* ---------- shared pieces ---------- */
  function projectCard(page, p, i, cls = '') {
    return `<article class="card ${cls} reveal" style="--i:${i}" data-tags="${p.tags.map(slugify).join(' ')}">
      <div class="card-cover">${media(p)}</div>
      <div class="card-body">
        <div class="card-meta mono"><span>P/${pad(p.n)}</span><span>${esc(p.year)}</span>${p.status ? `<span class="card-status">${esc(p.status)}</span>` : ''}</div>
        <h3 class="card-title"><a class="card-link" href="${projectHref(page, p)}">${esc(p.title)}</a> ${ARROW}</h3>
        <p class="card-sum">${p.summary || ''}</p>
        <ul class="tags mono">${(p.stack || p.tags).map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
      </div>
    </article>`;
  }

  function digestOf(page) {
    if (page.digest) return esc(page.digest);
    const items = page.items || [];
    if (page.type === 'education' && items[0]) return `${esc(items[0].degree)} · ${esc(items[0].school)}`;
    if (page.type === 'projects') return `${plural(items.length, 'project')} · ${[...new Set(items.flatMap((x) => x.tags))].slice(0, 3).map(esc).join(', ')}`;
    if (page.type === 'timeline' && items[0]) return `${esc(items[0].title)}${items[0].org ? ` · ${esc(items[0].org)}` : ''}`;
    if (page.type === 'contact') return esc(PROFILE.email || 'Get in touch');
    return items.length ? `${pad(items.length)} ${items.length === 1 ? 'entry' : 'entries'}` : '';
  }

  /* ---------- page renderers (one per page `type`) ---------- */
  const RENDERERS = {
    about(page) {
      const facts = (page.facts || []).map((f) => `<div class="fact"><dt class="mono">${esc(f.k)}</dt><dd>${esc(f.v)}</dd></div>`).join('');
      return `<div class="about">
        <div class="prose about-body reveal">${page.body || ''}</div>
        ${facts ? `<dl class="facts reveal" style="--i:1">${facts}</dl>` : ''}
      </div>`;
    },

    education(page) {
      return `<ol class="edu">${(page.items || []).map((e, i) => {
        const courses = (e.courses || []).map((c) => (typeof c === 'string'
          ? `<li>${esc(c)}</li>`
          : `<li><b>${esc(c.code)}</b>${esc(c.name)}</li>`)).join('');
        const meta = [e.location, e.advisor && `Advisor · ${e.advisor}`].filter(Boolean).map(esc).join('<i>/</i>');
        return `<li class="edu-item reveal" style="--i:${i}">
          <div class="edu-when mono"><span>${esc(e.start)}</span><span class="edu-dash"></span><span>${esc(e.end || 'Now')}</span></div>
          <div class="edu-node" aria-hidden="true"></div>
          <div class="edu-body">
            <div class="edu-top">
              <h2 class="edu-school">${e.url ? `<a ${linkAttrs(e.url)}>${esc(e.school)}</a>` : esc(e.school)}</h2>
              ${e.gpa ? `<span class="badge mono">GPA ${esc(e.gpa)}</span>` : ''}
            </div>
            <p class="edu-degree">${esc(e.degree)}${e.field ? ` <span>in ${esc(e.field)}</span>` : ''}</p>
            ${meta ? `<p class="edu-meta mono">${meta}</p>` : ''}
            ${e.summary ? `<p class="edu-summary">${e.summary}</p>` : ''}
            ${e.highlights?.length ? `<ul class="edu-hl">${e.highlights.map((h) => `<li>${h}</li>`).join('')}</ul>` : ''}
            ${courses ? `<details class="edu-courses" open><summary class="mono">Coursework <span>${e.courses.length}</span></summary><ul class="chips">${courses}</ul></details>` : ''}
          </div>
        </li>`;
      }).join('')}</ol>`;
    },

    projects(page, query) {
      const counts = {};
      page.items.forEach((p) => p.tags.forEach((t) => (counts[t] = (counts[t] || 0) + 1)));
      const active = query.get('tag') || '*';
      const chips = [['All', page.items.length, '*'], ...Object.entries(counts).map(([t, n]) => [t, n, slugify(t)])]
        .map(([t, n, key]) => `<button class="chip mono" type="button" data-filter="${key}" aria-pressed="${key === active}">${esc(t)}<sup>${n}</sup></button>`).join('');
      return `${Object.keys(counts).length ? `<div class="filters reveal" role="group" aria-label="Filter projects">${chips}</div>` : ''}
        <div class="cards">${page.items.map((p, i) => projectCard(page, p, i + 1, p.featured ? 'card--feat' : '')).join('')}</div>`;
    },

    timeline(page) {
      return `<ol class="tl">${(page.items || []).map((t, i) => `
        <li class="tl-item reveal" style="--i:${i}">
          <div class="tl-when mono">${when(t.start, t.end)}</div>
          <div class="tl-body">
            <h2 class="tl-title">${esc(t.title)}${t.org ? ` <span>· ${t.url ? `<a ${linkAttrs(t.url)}>${esc(t.org)}</a>` : esc(t.org)}</span>` : ''}</h2>
            ${t.body ? `<div class="prose">${t.body}</div>` : ''}
            ${t.tags?.length ? `<ul class="tags mono">${t.tags.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
          </div>
        </li>`).join('')}</ol>`;
    },

    list(page) {
      return `<ul class="lst">${(page.items || []).map((x, i) => `
        <li class="lst-item reveal" style="--i:${i}">
          <span class="lst-year mono">${esc(x.year)}</span>
          <div>
            <p class="lst-title">${x.url ? `<a ${linkAttrs(x.url)}>${esc(x.title)} ${ARROW}</a>` : esc(x.title)}</p>
            ${x.meta ? `<p class="lst-meta">${x.meta}</p>` : ''}
          </div>
        </li>`).join('')}</ul>`;
    },

    contact(page) {
      return `<div class="contact reveal">
        ${page.body ? `<p class="contact-body">${page.body}</p>` : ''}
        ${PROFILE.email ? `<a class="contact-mail" href="mailto:${esc(PROFILE.email)}"><span>${esc(PROFILE.email)}</span>${ARROW}</a>` : ''}
        <ul class="contact-links mono">${(PROFILE.links || []).map((l) => `<li><a ${linkAttrs(l.url)}>${esc(l.label)} ${ARROW}</a></li>`).join('')}</ul>
      </div>`;
    },
  };

  /* ---------- views ---------- */
  function viewHome() {
    const p = PROFILE;
    const words = p.name.trim().split(/\s+/);
    const last = words.length > 1 ? words.pop() : '';
    const initials = nameInitials(p.name);

    const slugs = HOME.highlights || ALL_PROJECTS.filter((x) => x.featured).map((x) => x.slug);
    const highlights = slugs.map((s) => ALL_PROJECTS.find((x) => x.slug === s)).filter(Boolean).slice(0, 2);
    const facts = (HOME.facts || []).map((f) => `<div><dt class="mono">${esc(f.k)}</dt><dd>${esc(f.v)}</dd></div>`).join('');
    const nameHTML = `<h1 class="name" tabindex="-1">${esc(words.join(' ')).replace(/\(([^)]+)\)/, '<span class="nick">($1)</span>')}${last ? ` <em>${esc(last)}</em>` : ''}</h1>`;
    const roleHTML = `<p class="role mono">${esc(p.role || '')}${p.affiliation ? ` <span>@ ${esc(p.affiliation)}</span>` : ''}</p>`;
    const taglineHTML = p.tagline ? `<p class="tagline">${p.tagline}</p>` : '';
    const statusHTML = p.status?.length ? `<p class="status mono"><span class="pulse" aria-hidden="true"></span><span id="status" aria-live="polite">${esc(p.status[0])}</span></p>` : '';
    const links = [
      p.resume && `<a class="btn btn--solid" ${linkAttrs(p.resume)}>Résumé ${ARROW}</a>`,
      p.email && `<a class="btn" href="mailto:${esc(p.email)}">Email</a>`,
      ...(p.links || []).map((l) => `<a class="btn" ${linkAttrs(l.url)}>${esc(l.label)}</a>`),
    ].filter(Boolean).join('');
    const explore = PAGES.filter((pg) => pg.nav !== false).map((pg, i) => `
      <a class="explore-row reveal" style="--i:${i + 3}" href="#/${pg.id}">
        <span class="mono explore-num">${pad(pg.n)}</span>
        <span class="explore-title">${esc(pg.title)}</span>
        <span class="explore-digest">${digestOf(pg)}</span>
        ${ARROW}
      </a>`).join('');

    return `<section class="home wrap">
      <div class="home-intro">
        <div class="home-meta mono reveal">
          ${p.location ? `<span>${esc(p.location)}</span>` : ''}
          ${p.timezone ? `<span><span id="clock">--:--</span> local</span>` : ''}
        </div>
        ${p.photo ? `
        <div class="stage reveal" style="--i:1">
          <figure class="portrait">
            <svg class="portrait-rings" viewBox="0 0 200 200" aria-hidden="true">${[34, 50, 66, 82, 98].map((r) => `<circle cx="100" cy="100" r="${r}"/>`).join('')}</svg>
            <img src="${esc(p.photo)}" alt="Portrait of ${esc(p.name)}">
            <figcaption class="mono" aria-hidden="true">fig. 01 — ${esc(initials)}</figcaption>
          </figure>
          <div class="stage-top">${taglineHTML}${statusHTML}</div>
          <div class="stage-name">${nameHTML}${roleHTML}</div>
        </div>` : `
        <div class="id reveal" style="--i:1">
          <div class="avatar monogram" aria-hidden="true">${esc(initials)}</div>
          <div>${nameHTML}${roleHTML}</div>
        </div>
        <div class="reveal" style="--i:2">${taglineHTML}${statusHTML}</div>`}
        ${HOME.body ? `<div class="prose home-bio reveal" style="--i:3">${HOME.body}</div>` : ''}
        ${facts ? `<dl class="mini-facts reveal" style="--i:4">${facts}</dl>` : ''}
        ${p.interests?.length ? `<ul class="tags mono interests reveal" style="--i:4">${p.interests.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
        <div class="home-links reveal" style="--i:5">${links}</div>
      </div>

      <aside class="home-side">
        ${highlights.length ? `
          <div class="side-head mono reveal" style="--i:1"><span>Highlights</span><a href="#/${PROJECT_PAGE.id}">All ${esc(PROJECT_PAGE.title.toLowerCase())} (${ALL_PROJECTS.length}) →</a></div>
          <div class="digests">${highlights.map((x, i) => projectCard(PROJECT_PAGE, x, i + 1, 'card--digest')).join('')}</div>` : ''}
        ${explore ? `<div class="side-head mono reveal" style="--i:3"><span>Explore</span></div><nav class="explore" aria-label="Pages">${explore}</nav>` : ''}
      </aside>
    </section>`;
  }

  function crumbs(trail) {
    return `<nav class="crumbs mono reveal" aria-label="Breadcrumb"><a href="#/">Home</a>${trail.map(([label, href]) =>
      `<span aria-hidden="true">/</span>${href ? `<a href="${href}">${esc(label)}</a>` : `<span aria-current="page">${esc(label)}</span>`}`).join('')}</nav>`;
  }

  function pager(prev, next) {
    const side = (x, dir) => (x ? `<a class="pager-${dir}" href="${x.href}"><span class="mono">${dir === 'prev' ? '← Previous' : 'Next →'}</span><b>${esc(x.title)}</b></a>` : '<span></span>');
    return `<nav class="pager wrap" aria-label="More pages">${side(prev, 'prev')}${side(next, 'next')}</nav>`;
  }

  function viewPage(page, query) {
    const fn = RENDERERS[page.type];
    const nav = [{ title: 'Home', href: '#/' }, ...PAGES.filter((p) => p.nav !== false).map((p) => ({ title: p.title, href: `#/${p.id}` }))];
    const idx = nav.findIndex((x) => x.href === `#/${page.id}`);
    const count = page.items ? `<span class="sec-count mono">${pad(page.items.length)} ${page.items.length === 1 ? 'entry' : 'entries'}</span>` : '';
    return `<section class="page wrap">
      ${crumbs([[page.title]])}
      <header class="page-head reveal">
        <span class="sec-num mono">§ ${pad(page.n)}</span>
        <h1 tabindex="-1">${esc(page.title)}</h1>
        <span class="sec-rule"></span>${count}
      </header>
      ${page.intro ? `<p class="page-intro reveal">${page.intro}</p>` : ''}
      ${fn ? fn(page, query) : `<p>Unknown page type “${esc(page.type)}”.</p>`}
    </section>
    ${pager(idx > 0 ? nav[idx - 1] : null, idx >= 0 ? nav[idx + 1] : null)}`;
  }

  function viewProject(page, slug) {
    const i = page.items.findIndex((p) => p.slug === slug);
    if (i < 0) return viewNotFound();
    const p = page.items[i];
    const prev = page.items[i - 1], next = page.items[i + 1];
    const facts = [['Year', p.year], ['Role', p.role], ['Status', p.status], ['Stack', p.stack?.join(', ')]]
      .filter(([, v]) => v).map(([k, v]) => `<div><dt class="mono">${k}</dt><dd>${esc(v)}</dd></div>`).join('');
    const tags = p.tags.map((t) => `<a class="chip mono" href="#/${page.id}?tag=${slugify(t)}">${esc(t)}</a>`).join('');
    const gallery = (p.images || []).map((src) => `<img src="${esc(src)}" alt="" loading="lazy">`).join('');
    return `<article class="page project wrap">
      ${crumbs([[page.title, `#/${page.id}`], [p.title]])}
      <div class="pd-cover reveal">${media(p)}</div>
      <div class="pd-grid">
        <div>
          <p class="mono pd-num reveal">P/${pad(p.n)} <i>of</i> ${pad(page.items.length)}</p>
          <h1 class="pd-title reveal" tabindex="-1">${esc(p.title)}</h1>
          ${p.summary ? `<p class="pd-sum reveal" style="--i:1">${p.summary}</p>` : ''}
          ${p.description ? `<div class="prose pd-desc reveal" style="--i:2">${p.description}</div>` : ''}
          ${gallery ? `<div class="pd-gallery reveal" style="--i:3">${gallery}</div>` : ''}
        </div>
        <aside class="pd-side reveal" style="--i:2">
          ${facts ? `<dl class="pd-facts">${facts}</dl>` : ''}
          ${tags ? `<div class="pd-tags">${tags}</div>` : ''}
          ${p.links?.length ? `<div class="pd-links">${p.links.map((l) => `<a class="btn" ${linkAttrs(l.url)}>${esc(l.label)} ${ARROW}</a>`).join('')}</div>` : ''}
        </aside>
      </div>
    </article>
    ${pager(prev && { title: prev.title, href: projectHref(page, prev) }, next && { title: next.title, href: projectHref(page, next) })}`;
  }

  function viewNotFound() {
    return `<section class="page wrap notfound">
      <p class="mono sec-num">404</p>
      <h1 tabindex="-1">Nothing here.</h1>
      <p><a class="btn" href="#/">← Back home</a></p>
    </section>`;
  }

  /* ---------- router ---------- */
  let timers = [];

  function parseHash() {
    const raw = location.hash.replace(/^#\/?/, '');
    const [path, qs] = raw.split('?');
    return { parts: path.split('/').filter(Boolean).map(decodeURIComponent), query: new URLSearchParams(qs || '') };
  }

  function route() {
    // Plain anchors like "#main" (skip link) aren't routes; old-style "#projects" links still work.
    const h = location.hash;
    if (h && !h.startsWith('#/')) {
      if (PAGES.some((p) => `#${p.id}` === h)) { location.replace(`#/${h.slice(1)}`); return; }
      if (route.started) return;
    }
    const { parts, query } = h.startsWith('#/') ? parseHash() : { parts: [], query: new URLSearchParams() };
    let html, active = '', title = SITE.meta?.title || PROFILE.name;
    if (!parts.length) {
      html = viewHome();
    } else {
      const page = PAGES.find((p) => p.id === parts[0]);
      if (!page) html = viewNotFound();
      else if (parts[1] && page.type === 'projects') {
        html = viewProject(page, parts[1]);
        title = `${page.items.find((x) => x.slug === parts[1])?.title || 'Not found'} — ${PROFILE.name}`;
      } else {
        html = viewPage(page, query);
        title = `${page.title} — ${PROFILE.name}`;
      }
      active = page?.id || '';
    }

    timers.forEach(clearInterval); timers = [];
    main.innerHTML = `<div class="view${reduceMotion ? '' : ' animate'}">${html}</div>`;
    document.title = title;
    $$('#topnav a').forEach((a) => a.toggleAttribute('aria-current', a.dataset.id === active));
    $('#topnav a[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    window.scrollTo(0, 0);
    if (route.started) $('h1', main)?.focus({ preventScroll: true });
    route.started = true;

    setupFilters();
    setupSpotlight();
    setupLiveBits();
  }

  /* ---------- per-view behaviours ---------- */
  function setupFilters() {
    const chips = $$('button.chip');
    if (!chips.length) return;
    const apply = (key) => {
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.filter === key)));
      $$('.cards .card').forEach((card) => { card.hidden = key !== '*' && !card.dataset.tags.split(' ').includes(key); });
    };
    chips.forEach((chip) => chip.addEventListener('click', () => {
      const key = chip.dataset.filter;
      apply(key);
      const base = location.hash.split('?')[0];
      history.replaceState(null, '', key === '*' ? base : `${base}?tag=${key}`);
    }));
    apply(chips.find((c) => c.getAttribute('aria-pressed') === 'true')?.dataset.filter || '*');
  }

  function setupSpotlight() {
    $$('.card').forEach((card) => card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    }));
  }

  function setupLiveBits() {
    const clock = $('#clock');
    if (clock && PROFILE.timezone) {
      try {
        const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: PROFILE.timezone });
        const tick = () => (clock.textContent = fmt.format(new Date()));
        tick(); timers.push(setInterval(tick, 15000));
      } catch (e) { clock.parentElement.remove(); }
    }
    const status = $('#status');
    const list = PROFILE.status || [];
    if (status && list.length > 1) {
      let i = 0;
      timers.push(setInterval(() => {
        i = (i + 1) % list.length;
        if (reduceMotion) { status.textContent = list[i]; return; }
        status.classList.add('swap');
        setTimeout(() => { status.textContent = list[i]; status.classList.remove('swap'); }, 300);
      }, 4200));
    }
  }

  /* ---------- chrome: top bar, footer, theme, favicon ---------- */
  function renderChrome() {
    const p = PROFILE;
    if (SITE.meta?.description) $('meta[name="description"]').content = SITE.meta.description;
    if (SITE.meta?.accent) document.documentElement.style.setProperty('--accent', SITE.meta.accent);
    setFavicon(p.name);

    $('#brand').innerHTML = `<span class="brand-dot"></span>${esc(p.name)}`;
    $('#topnav').innerHTML = [{ id: '', title: 'Home' }, ...PAGES.filter((pg) => pg.nav !== false)]
      .map((pg) => `<a href="#/${pg.id}" data-id="${pg.id}">${esc(pg.title)}</a>`).join('');

    $('#footer').innerHTML = `<div class="wrap footer-inner mono">
      <span>© ${new Date().getFullYear()} ${esc(p.name)}</span>
      ${SITE.meta?.updated ? `<span>Updated ${esc(SITE.meta.updated)}</span>` : ''}
      <span>Press <kbd>⌘</kbd><kbd>K</kbd> to jump anywhere</span>
      ${p.email ? `<a href="mailto:${esc(p.email)}">${esc(p.email)}</a>` : ''}
    </div>`;

    $('#theme-toggle').addEventListener('click', toggleTheme);
    const onScroll = () => document.body.classList.toggle('scrolled', scrollY > 8);
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function toggleTheme() {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
  }

  function setFavicon(name) {
    const ch = esc(nameInitials(name)[0] || '•');
    const accent = SITE.meta?.accent || '#e0482b';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${accent}"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="42" fill="#fff">${ch}</text></svg>`;
    const link = document.createElement('link');
    link.rel = 'icon';
    link.href = 'data:image/svg+xml,' + encodeURIComponent(svg);
    document.head.appendChild(link);
  }

  /* ---------- command palette (⌘K / Ctrl+K / "/") ---------- */
  function setupPalette() {
    const pal = $('#palette'), input = $('#palette-input'), list = $('#palette-list');
    const p = PROFILE;
    const go = (hash) => () => { location.hash = hash; };
    const cmds = [
      { label: 'Home', hint: 'Page', run: go('/') },
      ...PAGES.map((pg) => ({ label: pg.title, hint: 'Page', run: go(`/${pg.id}`) })),
      ...PAGES.filter((pg) => pg.type === 'projects').flatMap((pg) => pg.items.map((x) => ({
        label: x.title, hint: `Project · ${x.year || ''}`, keys: x.tags.join(' '), run: go(projectHref(pg, x).slice(1)),
      }))),
      ...(p.links || []).map((l) => ({ label: l.label, hint: 'Link ↗', run: () => window.open(l.url, '_blank', 'noopener') })),
      p.resume && { label: 'Résumé / CV', hint: 'Link ↗', run: () => window.open(p.resume, '_blank', 'noopener') },
      p.email && { label: 'Copy email address', hint: p.email, run: () => navigator.clipboard?.writeText(p.email) },
      { label: 'Toggle dark / light theme', hint: 'Action', run: toggleTheme },
    ].filter(Boolean);

    let shown = [], sel = 0;
    const draw = () => {
      const q = input.value.trim().toLowerCase();
      shown = cmds.filter((c) => !q || q.split(/\s+/).every((t) => `${c.label} ${c.hint} ${c.keys || ''}`.toLowerCase().includes(t)));
      sel = Math.min(sel, Math.max(shown.length - 1, 0));
      list.innerHTML = shown.length
        ? shown.map((c, i) => `<li role="option" data-i="${i}" aria-selected="${i === sel}"><span>${esc(c.label)}</span><span class="mono">${esc(c.hint)}</span></li>`).join('')
        : '<li class="empty mono">No matches</li>';
      list.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
    };
    const run = (i) => { const c = shown[i]; if (!c) return; pal.close(); c.run(); };
    const open = () => { input.value = ''; sel = 0; draw(); pal.showModal(); input.focus(); };

    $('#open-palette').addEventListener('click', open);
    input.addEventListener('input', () => { sel = 0; draw(); });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { sel = (sel + 1) % Math.max(shown.length, 1); draw(); e.preventDefault(); }
      else if (e.key === 'ArrowUp') { sel = (sel - 1 + shown.length) % Math.max(shown.length, 1); draw(); e.preventDefault(); }
      else if (e.key === 'Enter') { run(sel); e.preventDefault(); }
    });
    list.addEventListener('click', (e) => { const li = e.target.closest('li[data-i]'); if (li) run(+li.dataset.i); });
    pal.addEventListener('click', (e) => { if (e.target === pal) pal.close(); });

    addEventListener('keydown', (e) => {
      const typing = /INPUT|TEXTAREA/.test(document.activeElement?.tagName);
      if (((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !typing)) {
        e.preventDefault();
        if (pal.open) pal.close(); else open();
      }
    });

    if (!/Mac|iPhone|iPad/.test(navigator.platform)) $$('kbd').forEach((k) => { if (k.textContent === '⌘') k.textContent = 'Ctrl'; });
  }

  /* ---------- boot ---------- */
  renderChrome();
  setupPalette();
  addEventListener('hashchange', route);
  route();
})();
