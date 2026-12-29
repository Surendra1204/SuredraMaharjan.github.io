// Fills the page from data/site.json (edited in the Website section of the personal app).
// Per-paper citation counts are read live from OpenAlex (free, no key); Scholar and Scopus totals are typed in.
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const num = v => v === '' || v == null || isNaN(+v) ? null : +v;
  const fmtN = n => Number(n).toLocaleString('en-US');
  const fmtDate = s => { const d = s && new Date(s + 'T00:00:00'); return d && !isNaN(d) ? d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : ''; };

  $('year').textContent = new Date().getFullYear();

  // ---------- theme: device setting until you pick one ----------
  const btn = $('themeBtn');
  const isDark = () => document.documentElement.dataset.theme ? document.documentElement.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  const label = () => btn.setAttribute('aria-label', isDark() ? 'Switch to light theme' : 'Switch to dark theme');
  label();
  btn.addEventListener('click', () => {
    const next = isDark() ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
    label();
  });

  // ---------- small line icons (generic shapes, not brand logos) ----------
  const ICON = {
    scholar: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5"/>',
    scopus: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
    orcid: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M8 9v6M12 9h2a3 3 0 0 1 0 6h-2z"/>',
    github: '<path d="M9 19c-4 1.3-4-2-6-2.5M15 21v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1-.3-3.4 1.3a11.6 11.6 0 0 0-6.2 0C6.6 2.8 5.6 3.1 5.6 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4.2 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>',
    linkedin: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>',
    email: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  };
  const icon = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;

  fetch('data/site.json', { cache: 'no-cache' }).then(r => r.json()).then(render).catch(() => {
    $('pubList').innerHTML = '<p class="muted">The publication list could not be loaded. See Google Scholar for the full list.</p>';
  });

  function render(s) {
    // ---------- profile ----------
    $('pName').textContent = s.name;
    $('pHeadline').textContent = s.headline;
    $('pFocus').innerHTML = (s.focus || []).map(f => `<li>${esc(f)}</li>`).join('');
    $('pAffils').innerHTML = (s.affiliations || []).map(a => a.url ? `<a href="${esc(a.url)}" target="_blank" rel="noopener">${esc(a.name)}</a>` : `<span>${esc(a.name)}</span>`).join('');
    const L = s.links || {};
    const links = [
      L.scholar && ['scholar', 'Google Scholar', L.scholar, true],
      L.scopus && ['scopus', 'Scopus', L.scopus],
      L.orcid && ['orcid', 'ORCID', L.orcid],
      L.github && ['github', 'GitHub', L.github],
      L.linkedin && ['linkedin', 'LinkedIn', L.linkedin],
      s.email && ['email', 'Email', 'mailto:' + s.email],
    ].filter(Boolean);
    $('pLinks').innerHTML = links.map(([k, t, u, primary]) => `<a class="lbtn${primary ? ' primary' : ''}" href="${esc(u)}"${u.startsWith('mailto:') ? '' : ' target="_blank" rel="noopener"'}>${icon(k)}${t}</a>`).join('');
    if (L.scholar) $('scholarLink').href = L.scholar; else $('pubNote').hidden = true;
    // Contact cards: university email, Gmail, phone, location (each shown only when filled in)
    const C = s.contact || {};
    const CI = {
      mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
      phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
      pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    };
    const svg = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${CI[k]}</svg>`;
    const tel = p => String(p).replace(/[^\d+]/g, '');
    const items = [
      s.email && ['mail', 'University email', `<a href="mailto:${esc(s.email)}">${esc(s.email)}</a>`, s.email],
      C.gmail && ['mail', 'Personal email', `<a href="mailto:${esc(C.gmail)}">${esc(C.gmail)}</a>`, C.gmail],
      C.phone && ['phone', 'Phone', `<a href="tel:${esc(tel(C.phone))}">${esc(C.phone)}</a>`, C.phone],
    ].filter(Boolean);
    $('contactList').innerHTML = items.map(([k, label, value, copy]) => `<li class="contact-item"><span class="ci-icon">${svg(k)}</span>
      <span class="ci-text"><span class="ci-label">${label}</span><span class="ci-value">${value}</span></span>
      ${copy ? `<button class="ci-copy" type="button" data-copy="${esc(copy)}" aria-label="Copy ${esc(label.toLowerCase())}">Copy</button>` : ''}</li>`).join('')
      // Location: a full-width card with a small map of the area (city and ZIP only, never a street address)
      + (C.location ? `<li class="contact-item contact-map">
        <div class="cm-info"><span class="ci-icon">${svg('pin')}</span>
          <span class="ci-text"><span class="ci-label">Location</span><span class="ci-value">${esc(C.location)}</span>
          ${C.mapUrl ? `<a class="cm-open" href="${esc(C.mapUrl)}" target="_blank" rel="noopener">Open in Google Maps ↗</a>` : ''}</span></div>
        <iframe class="cm-frame" title="Map of ${esc(C.location)}" loading="lazy" referrerpolicy="no-referrer"
          src="https://maps.google.com/maps?q=${encodeURIComponent(C.mapQuery || C.location)}&z=12&output=embed"></iframe>
      </li>` : '');
    $('contactList').addEventListener('click', async e => {
      const b = e.target.closest('[data-copy]'); if (!b) return;
      try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copied ✓'; } catch { b.textContent = 'Select it to copy'; }
      setTimeout(() => { b.textContent = 'Copy'; }, 1600);
    });
    // Location also under the affiliations in the profile card
    // The profile card shows only the city; the full address is in Contact
    const cityLine = C.city || C.location;
    if (cityLine) $('pAffils').insertAdjacentHTML('afterend', `<p class="p-loc">${svg('pin')}${esc(cityLine)}</p>`);

    // ---------- about ----------
    $('aboutText').innerHTML = (s.about || []).map(p => `<p>${esc(p)}</p>`).join('');
    $('topics').innerHTML = (s.topics || []).map(t => `<li>${esc(t)}</li>`).join('');
    if (!(s.topics || []).length) document.querySelector('.p-topics').hidden = true;

    // ---------- research highlights: one key finding per paper, with its headline number ----------
    const HL = (s.highlights || []).filter(h => h.title);
    if (HL.length) {
      const pubByDoi = new Map((s.publications || []).map(p => [String(p.doi || '').toLowerCase(), p]));
      $('hlGrid').innerHTML = HL.map((h, idx) => {
        const p = pubByDoi.get(String(h.doi || '').toLowerCase());
        const url = h.doi ? 'https://doi.org/' + h.doi : '';
        // Figure credit: "Figure: Maharjan et al. (2025), Ecological Informatics"
        const lead = p && p.authors && p.authors[0] ? p.authors[0].trim().split(/\s+/).pop() : '';
        const cite = p ? `${esc(lead)}${p.authors.length > 1 ? ' et al.' : ''} (${p.year}), <i>${esc(p.venue)}</i>` : '';
        const credit = cite ? 'Figure: ' + cite : '';
        // The figure leads: big picture with the region tag on its corner, then one compact line each
        // for the number, the title, and the source (which doubles as the figure credit)
        // Numbered 01, 02 … with a colour cycling blue → teal → purple
        return `<article class="hl-card${h.image ? ' has-img' : ''} tone-${idx % 3}">
          ${h.image ? `<figure class="hl-fig"><button type="button" class="hl-zoom" data-img="${esc(h.image)}" data-alt="${esc(h.imageAlt || h.title)}" data-credit="${esc(credit)}" aria-label="Enlarge figure: ${esc(h.imageAlt || h.title)}">
            <img src="${esc(h.image)}" alt="${esc(h.imageAlt || h.title)}" loading="lazy" decoding="async"></button>
            ${h.region ? `<span class="hl-region">${esc(h.region)}</span>` : ''}</figure>`
            : (h.region ? `<span class="hl-region">${esc(h.region)}</span>` : '')}
          <div class="hl-titlerow"><span class="hl-num" aria-hidden="true">${String(idx + 1).padStart(2, '0')}</span><h4>${esc(h.title)}</h4></div>
          ${h.stat ? `<div class="hl-stat"><b>${esc(h.stat)}</b><span>${esc(h.statLabel || '')}</span></div>` : ''}
          ${h.text ? `<p>${esc(h.text)}</p>` : ''}
          ${url ? `<a class="hl-src" href="${esc(url)}" target="_blank" rel="noopener" title="${h.image ? 'Figure and findings from ' : ''}${esc(p ? `${p.title}` : 'the paper')}">${cite || 'Read the paper'} ↗</a>` : ''}
        </article>`;
      }).join('');
      $('highlights').hidden = false;

      // Show a few highlights at a time (3 on a wide screen, 2 on a tablet, 1 on a phone); the set fades
      // out and the next fades in every few seconds, round and round. Pauses while the mouse or keyboard is
      // on a card or the tab is hidden; the dots switch sets by hand. With "reduce motion" it never moves on its own.
      const grid = $('hlGrid'), dots = $('hlDots'), cardsEl = [...grid.children];
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      let per = 3, page = 0, timer = null, paused = false;
      const pages = () => Math.ceil(cardsEl.length / per);
      function showPage(n, animate) {
        page = (n + pages()) % pages();
        cardsEl.forEach((c, i) => { c.hidden = Math.floor(i / per) !== page; });
        if (animate && !still) { grid.classList.remove('fade-in'); void grid.offsetWidth; grid.classList.add('fade-in'); }
        [...dots.children].forEach((d, i) => { d.classList.toggle('on', i === page); d.setAttribute('aria-current', i === page ? 'true' : 'false'); });
      }
      function next() {
        if (paused || document.hidden || !$('about').classList.contains('active')) return;
        if (still) return;
        grid.classList.add('fade-out');
        setTimeout(() => { grid.classList.remove('fade-out'); showPage(page + 1, true); }, 450);
      }
      function layoutHl() {
        const w = grid.clientWidth; if (!w) return; // About is hidden; lay out when it shows
        const n = w >= 900 ? 3 : w >= 560 ? 2 : 1;
        if (n !== per || !dots.children.length) {
          per = n; grid.style.setProperty('--per', per);
          dots.innerHTML = Array.from({ length: pages() }, (_, i) => `<button type="button" aria-label="Highlights ${i * per + 1}–${Math.min(cardsEl.length, (i + 1) * per)}"></button>`).join('');
          dots.hidden = pages() < 2;
          showPage(Math.min(page, pages() - 1), false);
        }
      }
      dots.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; showPage([...dots.children].indexOf(b), true); restart(); });
      const restart = () => { clearInterval(timer); timer = setInterval(next, 7000); };
      grid.addEventListener('mouseenter', () => { paused = true; });
      grid.addEventListener('mouseleave', () => { paused = false; });
      grid.addEventListener('focusin', () => { paused = true; });
      grid.addEventListener('focusout', () => { paused = false; });
      new ResizeObserver(layoutHl).observe(grid);
      layoutHl(); restart();
      // Click a figure to see it large; Esc, the ✕ or a click outside closes it
      const box = document.createElement('dialog');
      box.className = 'lightbox';
      box.innerHTML = '<button type="button" class="lb-x" aria-label="Close">✕</button><img alt=""><p class="lb-cap"></p>';
      document.body.appendChild(box);
      document.addEventListener('click', e => { // figures in both highlight sets
        const b = e.target.closest('.hl-zoom'); if (!b) return;
        const im = box.querySelector('img'); im.src = b.dataset.img; im.alt = b.dataset.alt;
        box.querySelector('.lb-cap').innerHTML = `${esc(b.dataset.alt)}${b.dataset.credit ? ` · ${b.dataset.credit}` : ''}`;
        box.showModal();
      });
      box.addEventListener('click', e => { if (e.target === box || e.target.closest('.lb-x')) box.close(); });
    }

    // ---------- publications ----------
    const pubs = (s.publications || []).filter(p => p.show !== false).sort((a, b) => b.year - a.year || (a.type === 'journal' ? -1 : 1) - (b.type === 'journal' ? -1 : 1));
    const me = String(s.name || '').toLowerCase();
    const isMe = a => a.toLowerCase().replace(/\s+/g, ' ') === me || /^surendra (man )?maharjan$/i.test(a.trim());
    $('cAll').textContent = pubs.length;
    $('cJ').textContent = pubs.filter(p => p.type === 'journal').length;
    $('cC').textContent = pubs.filter(p => p.type === 'conference').length;
    let filter = 'all';
    const cites = {};
    // "Wenzhao Li" → "Li, W."; "John D. Bolten" → "Bolten, J.D."; "Hesham El-Askary" → "El-Askary, H."
    const parts = a => { const w = String(a).replace(/\s+/g, ' ').trim().split(' '); return { family: w.pop() || '', given: w }; };
    const short = a => { const { family, given } = parts(a); return given.length ? `${family}, ${given.map(g => g.split('-').map(x => x[0].toUpperCase() + '.').join('-')).join('')}` : family; };
    const andJoin = xs => xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1];
    // Harvard-style reference, your name in bold
    function reference(p) {
      const au = andJoin((p.authors || []).map(a => isMe(a) ? `<b>${esc(short(a))}</b>` : esc(short(a))));
      const pages = p.number ? (/[–-]/.test(p.number) ? `pp.${esc(p.number)}` : `p.${esc(p.number)}`) : '';
      const tail = p.type === 'conference' ? [`In <i>${esc(p.venue)}</i>`, pages] : [`<i>${esc(p.venue)}</i>`, p.volume ? esc(p.volume) : '', pages];
      return `${au}, ${p.year}. ${esc(p.title)}. ${tail.filter(Boolean).join(', ')}.`;
    }
    // BibTeX entry for "Download Bibtex"
    function bibtex(p) {
      const first = parts((p.authors || ['paper'])[0]).family.toLowerCase().replace(/[^a-z]/g, '');
      const word = (String(p.title).toLowerCase().match(/[a-z]{4,}/g) || ['paper']).find(w => !/^(with|from|into|using|through|the|and|for)$/.test(w)) || 'paper';
      const key = `${first}${p.year}${word}`;
      // Braces would break the entry; LaTeX needs "\&" for an ampersand
      const bt = s => String(s).replace(/[{}]/g, '').replace(/\\?&/g, '\\&');
      const f = [
        ['title', `{${bt(p.title)}}`],
        ['author', (p.authors || []).map(a => { const { family, given } = parts(a); return given.length ? `${family}, ${given.join(' ')}` : family; }).join(' and ')],
        [p.type === 'conference' ? 'booktitle' : 'journal', p.venue],
        p.type !== 'conference' && p.volume ? ['volume', p.volume] : null,
        p.number ? ['pages', String(p.number).replace('–', '--')] : null,
        ['year', p.year],
        p.doi ? ['doi', p.doi] : null,
      ].filter(Boolean);
      return `@${p.type === 'conference' ? 'inproceedings' : 'article'}{${key},\n${f.map(([k, v]) => `  ${k} = {${bt(v)}}`).join(',\n')}\n}\n`;
    }
    const LINK = '<svg class="ttl-link" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>';
    function drawPubs() {
      const list = pubs.filter(p => filter === 'all' || p.type === filter);
      const years = [...new Set(list.map(p => p.year))];
      $('pubList').innerHTML = years.map(y => `<h3 class="year">${y}</h3><ol class="pubs">${list.filter(p => p.year === y).map(p => {
        const i = pubs.indexOf(p);
        const doiUrl = p.doi ? 'https://doi.org/' + p.doi : (p.url || '');
        const c = p.doi ? cites[p.doi.toLowerCase()] : null;
        const paper = p.pdf || doiUrl;
        return `<li class="pub">
          <h3 class="pub-title">${doiUrl ? `<a href="${esc(doiUrl)}" target="_blank" rel="noopener">${esc(p.title)} ${LINK}</a>` : esc(p.title)}</h3>
          <p class="pub-in">Published in <i>${esc(p.venue)}</i>, ${p.year}</p>
          <p class="pub-ref">${reference(p)}</p>
          <p class="pub-links">${paper ? `<a href="${esc(paper)}" target="_blank" rel="noopener">Download Paper</a> <span aria-hidden="true">|</span> ` : ''}<a href="#" data-bib="${i}">Download Bibtex</a>${c > 0 ? ` <span class="cites" title="Citations counted by OpenAlex">· Cited by ${fmtN(c)}</span>` : ''}</p>
        </li>`;
      }).join('')}</ol>`).join('') || '<p class="muted">No publications in this group yet.</p>';
    }
    drawPubs();
    $('pubList').addEventListener('click', e => {
      const a = e.target.closest('[data-bib]'); if (!a) return;
      e.preventDefault();
      const p = pubs[+a.dataset.bib], text = bibtex(p);
      const url = URL.createObjectURL(new Blob([text], { type: 'application/x-bibtex' }));
      const dl = document.createElement('a');
      dl.href = url; dl.download = `${text.match(/\{([^,]+),/)[1]}.bib`;
      document.body.appendChild(dl); dl.click(); dl.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    });
    document.querySelector('.seg').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      filter = b.dataset.f;
      document.querySelectorAll('.seg button').forEach(x => x.classList.toggle('on', x === b));
      drawPubs();
    });

    // ---------- metrics (typed-in Scholar/Scopus + counted ones) ----------
    // Compact cards: icon, big number, what it is, one line of detail; each opens its section
    const m = s.metrics || {}, sc = m.scholar || {}, sp = m.scopus || {};
    const rv = s.reviewing || {};
    const MI = {
      doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
      quote: '<path d="M7 7h4v4c0 3-1.5 5-4 6M15 7h4v4c0 3-1.5 5-4 6"/>',
      star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
      check: '<path d="M9 11l3 3 8-8"/><path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9"/>',
      chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    };
    const mIcon = k => `<span class="m-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${MI[k]}</svg></span>`;
    const card = ({ icon, val, label, detail, href, ext, extra = '', id = '', title = '' }) => `<a class="metric" ${id ? `id="${id}"` : ''}${title ? ` title="${esc(title)}"` : ''} href="${esc(href || '#')}"${ext ? ' target="_blank" rel="noopener"' : ''}>
      ${mIcon(icon)}<span class="m-body"><b class="m-val">${val}</b><span class="m-label">${esc(label)}</span>${detail ? `<span class="m-detail">${detail}</span>` : ''}</span>${extra}</a>`;
    // Papers per year as tiny bars (oldest → newest)
    const years = [...new Set(pubs.map(p => p.year))].sort();
    const perYear = years.map(y => pubs.filter(p => p.year === y).length), maxY = Math.max(1, ...perYear);
    const spark = `<span class="m-spark" aria-label="Papers per year: ${years.map((y, i) => `${y} ${perYear[i]}`).join(', ')}">${years.map((y, i) => `<span title="${y}: ${perYear[i]} paper${perYear[i] === 1 ? '' : 's'}"><i style="height:${Math.round(18 + 82 * perYear[i] / maxY)}%"></i><small>’${String(y).slice(2)}</small></span>`).join('')}</span>`;
    const nJ = pubs.filter(p => p.type === 'journal').length, nC = pubs.length - nJ;
    const nFirst = pubs.filter(p => (p.authors || [])[0] && isMe(p.authors[0])).length;
    const byPub = {}; (rv.journals || []).forEach(j => { byPub[j.publisher] = (byPub[j.publisher] || 0) + j.reviews; });
    // Citations: Google Scholar's numbers when you've added them (with citations per year as bars),
    // otherwise the live OpenAlex total
    const hasScholar = num(sc.citations) != null;
    const sy = Object.entries(sc.perYear || {}).sort((a, b) => a[0] - b[0]).filter(([, n]) => n > 0).slice(-5);
    const maxC = Math.max(1, ...sy.map(([, n]) => n));
    const citeSpark = sy.length > 1 ? `<span class="m-spark" aria-label="Citations per year: ${sy.map(([y, n]) => `${y} ${n}`).join(', ')}">${sy.map(([y, n]) => `<span title="${y}: ${n} citation${n === 1 ? '' : 's'}"><i style="height:${Math.round(10 + 90 * n / maxC)}%"></i><small>’${String(y).slice(2)}</small></span>`).join('')}</span>` : '';
    const cards = [
      card({ icon: 'doc', val: fmtN(pubs.length), label: 'Publications', detail: `${nJ} journal · ${nC} conf.`, href: '#publications', extra: spark }),
      hasScholar
        ? card({ icon: 'quote', val: fmtN(num(sc.citations)), label: 'Scholar citations', detail: [num(sc.hIndex) != null && `h-index ${sc.hIndex}`, num(sc.i10) != null && `i10 ${sc.i10}`].filter(Boolean).join(' · '), href: L.scholar || '#publications', ext: !!L.scholar, extra: citeSpark })
        : card({ icon: 'quote', val: '…', label: 'Citations', detail: 'Counting…', href: '#publications', id: 'mCites' }),
      card({ icon: 'star', val: fmtN(nFirst), label: 'First-author papers', detail: `${Math.round(100 * nFirst / Math.max(1, pubs.length))}% of all papers`, href: '#publications' }),
      rv.totalReviews && card({ icon: 'check', val: fmtN(rv.totalReviews), label: 'Peer reviews', detail: `${(rv.journals || []).length} journals · ${Object.keys(byPub).length} publishers`, title: Object.entries(byPub).map(([k, v]) => `${v} ${k}`).join(', '), href: '#reviewing' }),
      num(sp.hIndex) != null && card({ icon: 'chart', val: fmtN(num(sp.hIndex)), label: 'h-index · Scopus', detail: [num(sp.citations) != null && `${fmtN(num(sp.citations))} citations`, num(sp.documents) != null && `${sp.documents} documents`].filter(Boolean).join(' · '), href: L.scopus, ext: true }),
    ].filter(Boolean);
    $('metrics').innerHTML = cards.join(''); $('metrics').hidden = !cards.length;
    // Fills in the Citations card once the live counts arrive (only when no Scholar numbers are set)
    function showCitations() {
      const el = $('mCites'); if (!el) return;
      const vals = Object.values(cites);
      if (!vals.length) { el.querySelector('.m-val').textContent = '–'; el.querySelector('.m-detail').textContent = 'Live count unavailable right now'; return; }
      const total = vals.reduce((a, b) => a + b, 0), cited = vals.filter(v => v > 0).length;
      el.querySelector('.m-val').textContent = fmtN(total);
      el.querySelector('.m-detail').textContent = `${cited} papers cited · updates automatically`;
      el.title = 'Total citations counted by OpenAlex';
    }

    // ---------- live citation counts from OpenAlex ----------
    const dois = pubs.map(p => p.doi).filter(Boolean);
    if (dois.length) {
      const url = 'https://api.openalex.org/works?per-page=100&select=doi,cited_by_count&filter=doi:' + dois.map(d => encodeURIComponent(d.toLowerCase())).join('|');
      fetch(url).then(r => r.ok ? r.json() : null).then(j => {
        if (!j) return showCitations();
        for (const w of j.results || []) cites[String(w.doi || '').replace('https://doi.org/', '').toLowerCase()] = w.cited_by_count;
        drawPubs(); showCitations();
      }).catch(showCitations);
    } else showCitations();

    // ---------- peer review ----------
    const js = rv.journals || [];
    if (!js.length) { $('reviewing').hidden = true; document.querySelector('.nav a[href="#reviewing"]').hidden = true; }
    else {
      const groups = new Map();
      for (const j of js) { const k = j.publisher || 'Other'; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(j); }
      const order = ['Elsevier', 'Springer Nature'];
      const keys = [...groups.keys()].sort((a, b) => (order.indexOf(a) + 1 || 9) - (order.indexOf(b) + 1 || 9) || a.localeCompare(b));
      const cls = k => k === 'Elsevier' ? 'els' : k === 'Springer Nature' ? 'spr' : '';
      $('reviewBody').innerHTML = `
        <div class="rv-summary">
          <div><b>${fmtN(rv.totalReviews)}</b><span>reviews</span></div>
          <div><b>${js.length}</b><span>journals</span></div>
          <div><b>${keys.length}</b><span>publisher${keys.length === 1 ? '' : 's'}</span></div>
        </div>
        <div class="rv-groups">${keys.map(k => {
          const g = groups.get(k).sort((a, b) => b.reviews - a.reviews || a.journal.localeCompare(b.journal));
          const n = g.reduce((t, j) => t + j.reviews, 0);
          return `<div class="rv-group ${cls(k)}"><h3>${esc(k)}<span>${n} review${n === 1 ? '' : 's'}</span></h3>
            <ul>${g.map(j => `<li><i>${esc(j.journal)}</i><span>${j.reviews}</span></li>`).join('')}</ul></div>`;
        }).join('')}</div>
        ${rv.updated ? `<p class="muted small" style="margin:12px 0 0">Updated ${esc(fmtDate(rv.updated))}. Counts include revised manuscripts reviewed again.</p>` : ''}`;
    }

    // ---------- education & experience ----------
    // Location under each entry, linked to Google Maps (searches the place name with the institution)
    const PIN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
    const where = (name, place) => place ? `<a class="tl-loc" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([name, place].filter(Boolean).join(', '))}" target="_blank" rel="noopener" title="Show on Google Maps">${PIN}${esc(place)}</a>` : '';
    // A small map of the place beside an entry (schools): loads only when scrolled into view
    const smallMap = (name, place) => place ? `<iframe class="tl-map" title="Map: ${esc([name, place].filter(Boolean).join(', '))}" loading="lazy" referrerpolicy="no-referrer"
      src="https://maps.google.com/maps?q=${encodeURIComponent([name, place].filter(Boolean).join(', '))}&z=14&output=embed"></iframe>` : '';
    const tl = (items, title, org, name, withMap) => items.map(e => `<li${withMap && e.place ? ' class="has-map"' : ''}>
      <div class="tl-body">
      <div class="tl-head"><div class="tl-title">${esc(title(e))}</div><div class="tl-when">${esc(e.years || '')}</div></div>
      <div class="tl-org">${esc(org(e))}</div>${where(name(e), e.place)}${e.note ? `<div class="tl-note">${esc(e.note)}</div>` : ''}
      ${(e.points || []).length ? `<ul class="tl-points">${e.points.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      ${e.projects ? `<div class="tl-projects"><b>Key projects:</b> ${esc(e.projects)}</div>` : ''}
      </div>${withMap ? smallMap(name(e), e.place) : ''}</li>`).join('');
    const edu = s.education || [], exp = s.experience || [];
    // Experience highlights: results (with the paper's figure) first, then main projects; all shown at once
    const XH = (s.experienceHighlights || []).filter(h => h.title);
    if (XH.length) {
      $('xhGrid').innerHTML = XH.map((h, i) => {
        const p = h.doi && (s.publications || []).find(x => String(x.doi || '').toLowerCase() === h.doi.toLowerCase());
        const cite = p ? `${esc(p.authors[0].trim().split(/\s+/).pop())}${p.authors.length > 1 ? ' et al.' : ''} (${p.year}), <i>${esc(p.venue)}</i>` : '';
        const tag = h.tag ? `<span class="hl-region">${esc(h.tag)}</span>` : '';
        const alt = esc(h.imageAlt || h.title);
        return `<article class="hl-card${h.image ? ' has-img' : ''} tone-${i % 3}">
        ${h.image ? `<figure class="hl-fig"><button type="button" class="hl-zoom" data-img="${esc(h.image)}" data-alt="${alt}" data-credit="${esc(cite ? 'Figure: ' + cite : '')}" aria-label="Enlarge figure: ${alt}"><img src="${esc(h.image)}" alt="${alt}" loading="lazy" decoding="async"></button>${tag}</figure>` : tag}
        <div class="hl-titlerow"><span class="hl-num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><h4>${esc(h.title)}</h4></div>
        ${h.stat ? `<div class="hl-stat"><b>${esc(h.stat)}</b><span>${esc(h.statLabel || '')}</span></div>` : ''}
        ${h.text ? `<p>${esc(h.text)}</p>` : ''}
        ${h.doi ? `<a class="hl-src" href="https://doi.org/${esc(h.doi)}" target="_blank" rel="noopener" title="${esc(p ? p.title : 'Read the paper')}">${cite || 'Read the paper'} ↗</a>` : ''}
      </article>`;
      }).join('');
      $('expHighlights').hidden = false;
    }
    $('eduList').innerHTML = tl(edu, e => [e.degree, e.field].filter(Boolean).join(', '), e => e.institution || '', e => e.institution, true);
    $('expList').innerHTML = tl(exp, e => e.role, e => e.org || '', e => String(e.org || '').split(',')[0], true);
    if (!edu.length) { $('education').hidden = true; document.querySelector('.nav a[href="#education"]').hidden = true; }
    if (!exp.length) { $('experience').hidden = true; document.querySelector('.nav a[href="#experience"]').hidden = true; }

    // ---------- one section at a time: the menu switches between them ----------
    // The address keeps the section (#publications…), so links to a section and the Back button work
    const navLinks = [...document.querySelectorAll('.nav a')];
    const blocks = [...document.querySelectorAll('main .block')];
    function showSection() {
      const want = (location.hash || '#about').slice(1);
      const target = blocks.find(b => b.id === want && !b.dataset.empty) || blocks[0];
      blocks.forEach(b => b.classList.toggle('active', b === target));
      $('metrics').classList.toggle('active', target.id === 'about' && !$('metrics').hidden);
      navLinks.forEach(a => { const on = a.getAttribute('href') === '#' + target.id; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
      document.title = (target.id === 'about' ? '' : target.querySelector('h2').textContent + ' · ') + 'Surendra Maharjan';
      window.scrollTo({ top: 0, behavior: 'instant' });
      document.querySelector('.content').scrollTop = 0; // each section opens at its top
    }
    // A section with nothing in it is left out of the menu
    for (const id of ['reviewing', 'education', 'experience']) if ($(id).hidden) { $(id).dataset.empty = '1'; $(id).hidden = false; }
    window.addEventListener('hashchange', showSection);
    document.querySelector('.brand').addEventListener('click', e => { e.preventDefault(); history.pushState(null, '', location.pathname); showSection(); });
    document.documentElement.classList.add('paged');
    showSection();
  }
})();
