(() => {
  'use strict';
  const S = window.SITE, P = S.profile;
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safe = v => /^(https?:\/\/|mailto:|assets\/)/i.test(v || '') ? v : '#';
  const pad2 = n => String(n).padStart(2, '0');
  const ACC = '#0a8f5c', INK = '#0d0f14';
  const STATIC = location.search.includes('static') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (STATIC) document.documentElement.classList.add('static');

  /* ---------- Profile + footer ---------- */
  const mail = `mailto:${P.email}`;
  $('#cta-mail').href = mail;
  $('#email-link').href = mail;
  $('#email-link').textContent = P.email;
  $('#copyright').textContent = `© ${new Date().getFullYear()} ${P.name}`;
  $('#place').textContent = P.city.split(',')[0];
  $('#socials').innerHTML = [
    ['GitHub', P.github, 'ext'], ['LinkedIn', P.linkedin, 'ext'], ['Email', mail, ''], ['Résumé', P.resume, 'dl']
  ].filter(([, u]) => u).map(([l, u, k]) => `<li><a href="${esc(safe(u))}"${k === 'ext' ? ' target="_blank" rel="noopener noreferrer"' : k === 'dl' ? ' download' : ''}>${l} ${k === 'dl' ? '↓' : '↗'}</a></li>`).join('');

  /* marquee */
  const brands = ['Adept Tech Solutions', 'LangGraph', 'AnnovaSol', 'FastAPI', 'VisionX', 'YOLO', 'FAST NUCES', 'n8n', 'AWS Bedrock', 'PyTorch'];
  const mItems = brands.map((t, i) => `<span class="marquee-item mi-${i % 4}">${esc(t)}</span>`).join('');
  $('#marquee').innerHTML = mItems + mItems;

  /* ---------- Clock + status ---------- */
  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: P.timezone, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  $('#ticks').innerHTML = Array.from({ length: 12 }, (_, i) => `<line x1="35" y1="4" x2="35" y2="${i % 3 ? 7 : 9}" stroke="#a8a69f" stroke-width="1.2" transform="rotate(${i * 30} 35 35)"/>`).join('');
  const tick = () => {
    const [h, m, s] = fmt.format(new Date()).split(':').map(Number);
    $('#hh').setAttribute('transform', `rotate(${(h % 12) * 30 + m / 2} 35 35)`);
    $('#mh').setAttribute('transform', `rotate(${m * 6} 35 35)`);
    $('#sh').setAttribute('transform', `rotate(${s * 6} 35 35)`);
    const t = `${pad2(h)}:${pad2(m)}`;
    $('#time').textContent = `${t} PKT · GMT+5`;
    $('#status').innerHTML = `AVAILABLE FOR WORK<span class="st-city"> · ${esc(P.city.toUpperCase())}</span> · ${t}`;
  };
  tick(); setInterval(tick, 1000);

  /* ---------- Hero: live multi-agent run ---------- */
  const runs = [
    { req: '"500 patients, ages 18–90, unique MRN"', rules: 'age ∈ [18,90] · unique(mrn) · visit ≥ dob', bad: 'unique(mrn)', fix: 'dedupe on mrn', out: 'patients.csv · 500 rows' },
    { req: '"2k orders, EU only, total = qty × price"', rules: 'region = EU · qty > 0 · total = qty·price', bad: 'total = qty·price', fix: 'recompute total', out: 'orders.parquet · 2,000 rows' },
    { req: '"1k employees, salary by grade, no dup IDs"', rules: 'unique(id) · salary ∈ band(grade) · hire ≤ today', bad: 'salary ∈ band(grade)', fix: 'clamp salary to band', out: 'employees.csv · 1,000 rows' }
  ];
  const nodes = $$('.node'), flow = $('#flow'), log = $('#log'), state = $('#agent-state');
  let t0 = 0, runNo = 0;
  const addLog = (who, msg, cls = '') => {
    const li = document.createElement('li');
    if (cls) li.className = cls;
    const el = ((performance.now() - t0) / 1000).toFixed(1);
    li.innerHTML = `<span class="t">${el}s</span><span class="who">${esc(who)}</span><span class="msg">${esc(msg)}</span>`;
    log.appendChild(li);
    while (log.children.length > 7) log.firstChild.remove();
  };
  const setNode = (i, cls) => { nodes.forEach((n, k) => { n.classList.remove('active', 'fail'); if (k < i) n.classList.add('done'); }); if (i >= 0 && nodes[i]) nodes[i].classList.add(cls || 'active'); };
  const setState = (txt, cls = '') => { state.textContent = txt; state.className = `agent-state ${cls}`; };
  const script = r => [
    [0, () => { setNode(0); addLog('planner', `parse ${r.req}`); }],
    [1300, () => { setNode(1); addLog('rules', r.rules); }],
    [1400, () => { setNode(2); addLog('codegen', 'write generator.py → run in sandbox'); }],
    [1500, () => { setNode(3); addLog('validator', 'checking every row against rules…'); }],
    [1100, () => { setNode(3, 'fail'); flow.classList.add('repairing'); setState('self-repair', 'fix'); addLog('validator', `✗ rows break ${r.bad}`, 'warn'); }],
    [1300, () => { nodes[3].classList.remove('fail'); setNode(2); addLog('codegen', `self-repair: ${r.fix} → rerun`); }],
    [1300, () => { flow.classList.remove('repairing'); setNode(3); setState('running'); addLog('validator', '✓ all rows pass', 'ok'); }],
    [1100, () => { setNode(4); addLog('export', r.out, 'ok'); }],
    [900, () => { setNode(5); setState('done', 'ok'); }]
  ];
  const playRun = () => {
    const r = runs[runNo % runs.length];
    runNo++;
    $('#run-id').textContent = `#${String(runNo).padStart(4, '0')}`;
    nodes.forEach(n => n.classList.remove('done', 'active', 'fail'));
    setState('running');
    t0 = performance.now();
    let delay = 0;
    script(r).forEach(([d, fn]) => { delay += d; setTimeout(fn, delay); });
    setTimeout(playRun, delay + 3200);
  };
  if (STATIC) {
    const r = runs[0]; t0 = performance.now(); runNo = 1;
    script(r).forEach(([, fn]) => fn());
  } else {
    setTimeout(playRun, 700);
  }

  /* ---------- Project visuals (SVG) ---------- */
  const mono = 'font-family="Geist Mono, ui-monospace, monospace"';
  const scribble = (x, y, w, seed) => {
    let d = `M${x} ${y}`, cx = x;
    for (let i = 0; cx < x + w; i++) { const s = 8 + ((seed * (i + 3)) % 7); cx += s; d += ` q ${s / 2} ${(i % 2 ? -1 : 1) * (5 + (seed + i) % 4)} ${s} 0`; }
    return `<path d="${d}" fill="none" stroke="#2b2f3a" stroke-width="2.2" stroke-linecap="round"/>`;
  };
  const viz = {
    rx: id => `<svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><linearGradient id="rxbg${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f1f8f4"/><stop offset="1" stop-color="#e1f2e9"/></linearGradient></defs>
      <rect width="800" height="500" fill="url(#rxbg${id})"/>
      <g transform="translate(60 70) rotate(-3)">
        <rect width="290" height="360" rx="8" fill="#fff" stroke="#dde1ea"/>
        <text x="24" y="58" font-family="Bricolage, sans-serif" font-size="44" font-style="italic" fill="${INK}">℞</text>
        <line x1="24" y1="80" x2="266" y2="80" stroke="#e6e8ee"/>
        ${scribble(30, 120, 170, 3)}${scribble(30, 160, 120, 5)}${scribble(30, 210, 200, 2)}${scribble(30, 250, 140, 7)}${scribble(30, 300, 90, 4)}
        <rect x="20" y="104" width="196" height="36" rx="6" fill="rgba(10,143,92,.08)" stroke="${ACC}" stroke-width="1.6"/>
        <rect x="20" y="194" width="226" height="36" rx="6" fill="rgba(10,143,92,.08)" stroke="${ACC}" stroke-width="1.6"/>
        <rect x="150" y="90" width="58" height="18" rx="4" fill="${ACC}"/><text x="179" y="103" text-anchor="middle" ${mono} font-size="10" fill="#fff">DRUG</text>
        <rect x="186" y="180" width="54" height="18" rx="4" fill="${ACC}"/><text x="213" y="193" text-anchor="middle" ${mono} font-size="10" fill="#fff">DOSE</text>
      </g>
      <path d="M375 245h50" stroke="${ACC}" stroke-width="2" stroke-dasharray="5 5"/><path d="M420 238l9 7-9 7" fill="none" stroke="${ACC}" stroke-width="2"/>
      <g transform="translate(450 80)">
        <rect width="300" height="220" rx="14" fill="#fff" stroke="#dde1ea"/>
        <text x="20" y="32" ${mono} font-size="11" fill="#6b7080">EXTRACTED · VALIDATED</text>
        ${[['Medicine', 'Amoxicillin 500 mg'], ['Dose', '1 capsule, 3× a day'], ['Duration', '5 days'], ['Check', 'name + dose verified']].map(([k, v], i) => `
          <line x1="20" y1="${52 + i * 40}" x2="280" y2="${52 + i * 40}" stroke="#eef0f4"/>
          <text x="20" y="${78 + i * 40}" ${mono} font-size="11" fill="#6b7080">${k}</text>
          <text x="110" y="${78 + i * 40}" font-family="Bricolage, sans-serif" font-size="15" font-weight="500" fill="${i === 3 ? '#15803d' : INK}">${i === 3 ? '✓ ' : ''}${v}</text>`).join('')}
      </g>
      <g transform="translate(450 320)">
        <rect width="300" height="96" rx="48" fill="${INK}"/>
        <circle cx="48" cy="48" r="26" fill="${ACC}"/><path d="M42 36l16 12-16 12Z" fill="#fff"/>
        ${Array.from({ length: 18 }, (_, i) => { const h = 10 + Math.abs(Math.sin(i * 1.7)) * 26; return `<rect class="wave" style="animation-delay:${(i * .07).toFixed(2)}s" x="${92 + i * 8}" y="${36 - h / 2}" width="4" height="${h.toFixed(1)}" rx="2" fill="#fff" opacity=".85"/>`; }).join('')}
        <text x="276" y="82" text-anchor="end" font-size="14" fill="#fff" font-family="'Noto Nastaliq Urdu', 'Geeza Pro', serif">دن میں تین بار</text>
        <text x="92" y="80" ${mono} font-size="10" fill="#8d93a5">URDU AUDIO</text>
      </g>
    </svg>`,

    shoplift: id => `<svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><linearGradient id="cctv${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1f2a"/><stop offset="1" stop-color="#0b0d12"/></linearGradient></defs>
      <rect width="800" height="500" fill="url(#cctv${id})"/>
      <path d="M0 330 L800 330 L800 500 L0 500Z" fill="#141821"/>
      <g stroke="#232836">${[0, 1, 2, 3, 4, 5, 6].map(i => `<line x1="${400 + (i - 3) * 60}" y1="330" x2="${400 + (i - 3) * 260}" y2="500"/>`).join('')}</g>
      ${[0, 1, 2].map(i => `<g transform="translate(40 ${120 + i * 68})"><rect width="210" height="56" fill="#232836"/>${[0, 1, 2, 3, 4, 5].map(k => `<rect x="${10 + k * 33}" y="${10 + (k % 2) * 6}" width="24" height="${40 - (k % 2) * 6}" rx="2" fill="${['#3a4150', '#4b5568', '#343a48'][(k + i) % 3]}"/>`).join('')}</g>`).join('')}
      ${[0, 1, 2].map(i => `<g transform="translate(560 ${120 + i * 68})"><rect width="210" height="56" fill="#232836"/>${[0, 1, 2, 3, 4, 5].map(k => `<rect x="${10 + k * 33}" y="${12 + (k % 3) * 4}" width="24" height="${38 - (k % 3) * 4}" rx="2" fill="${['#343a48', '#4b5568', '#3a4150'][(k + i) % 3]}"/>`).join('')}</g>`).join('')}
      <g fill="#5d6577"><circle cx="330" cy="200" r="20"/><rect x="304" y="222" width="52" height="120" rx="20"/></g>
      <g fill="#6e778a"><circle cx="480" cy="190" r="22"/><rect x="452" y="214" width="56" height="132" rx="22"/><rect x="500" y="250" width="26" height="14" rx="4" fill="#9aa3b5"/></g>
      <rect x="292" y="170" width="76" height="182" rx="4" fill="none" stroke="#e5e7eb" stroke-width="1.6"/>
      <rect x="292" y="152" width="60" height="18" fill="#e5e7eb"/><text x="298" y="165" ${mono} font-size="10" fill="${INK}">PERSON</text>
      <rect class="flag" x="438" y="158" width="100" height="198" rx="4" fill="rgba(10,143,92,.12)" stroke="${ACC}" stroke-width="2.4"/>
      <rect x="438" y="132" width="170" height="24" rx="3" fill="${ACC}"/><text x="446" y="148" ${mono} font-size="11" fill="#fff">CONCEALMENT · FLAGGED</text>
      <text x="22" y="34" ${mono} font-size="12" fill="#c9cdd6">CAM 03</text><circle cx="88" cy="30" r="5" fill="#ef4444" class="rec"/><text x="98" y="34" ${mono} font-size="12" fill="#ef4444">REC</text>
      <text x="778" y="34" text-anchor="end" ${mono} font-size="12" fill="#c9cdd6">14:32:07</text>
      <g transform="translate(22 446)"><rect width="756" height="10" rx="5" fill="#232836"/><rect x="0" width="430" height="10" rx="5" fill="#3a4150"/><rect x="430" width="90" height="10" rx="5" fill="${ACC}"/><rect x="520" width="236" height="10" rx="5" fill="#3a4150"/>
        <text x="0" y="34" ${mono} font-size="10" fill="#8d93a5">YOLO · X3D ACTION TIMELINE</text></g>
    </svg>`,

    engage: id => {
      const tags = { 2: 'focused', 6: 'confused', 11: 'focused', 13: 'distracted' };
      const seats = Array.from({ length: 15 }, (_, i) => {
        const r = Math.floor(i / 5), c = i % 5, x = 60 + c * 78 + r * 10, y = 120 + r * 100;
        const t = tags[i], on = t === 'focused';
        return `<g><rect x="${x - 26}" y="${y + 26}" width="52" height="16" rx="3" fill="#dfe3ec"/><circle cx="${x}" cy="${y}" r="17" fill="#c4cad8"/><rect x="${x - 15}" y="${y + 14}" width="30" height="16" rx="8" fill="#c4cad8"/>
          ${t ? `<rect x="${x - 25}" y="${y - 25}" width="50" height="58" rx="4" fill="none" stroke="${on ? ACC : '#8d93a5'}" stroke-width="1.6"/><rect x="${x - 25}" y="${y - 41}" width="${t.length * 6.6 + 10}" height="16" rx="3" fill="${on ? ACC : '#8d93a5'}"/><text x="${x - 20}" y="${y - 29}" ${mono} font-size="9.5" fill="#fff">${t}</text>` : ''}</g>`;
      }).join('');
      return `<svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="800" height="500" fill="#f4f5f8"/>
      <rect x="40" y="40" width="420" height="20" rx="4" fill="#dfe3ec"/><text x="250" y="54" text-anchor="middle" ${mono} font-size="10" fill="#6b7080">FRONT OF CLASS</text>
      ${seats}
      <g transform="translate(500 70)">
        <rect width="260" height="360" rx="16" fill="#fff" stroke="#dde1ea"/>
        <text x="20" y="34" ${mono} font-size="11" fill="#6b7080">ENGAGEMENT · LIVE</text>
        <path d="M20 170 C 60 120, 80 150, 110 110 S 170 70, 200 100 S 230 80, 240 70" fill="none" stroke="${ACC}" stroke-width="3" class="line"/>
        <path d="M20 170 C 60 120, 80 150, 110 110 S 170 70, 200 100 S 230 80, 240 70 V 190 H 20Z" fill="rgba(10,143,92,.08)"/>
        <line x1="20" y1="190" x2="240" y2="190" stroke="#e6e8ee"/>
        <text x="20" y="208" ${mono} font-size="9.5" fill="#a3a8b6">9:00</text><text x="130" y="208" text-anchor="middle" ${mono} font-size="9.5" fill="#a3a8b6">9:20</text><text x="240" y="208" text-anchor="end" ${mono} font-size="9.5" fill="#a3a8b6">9:40</text>
        ${[['Focused', 150, ACC], ['Confused', 70, '#8d93a5'], ['Distracted', 46, '#c4cad8']].map(([k, w, c], i) => `<text x="20" y="${248 + i * 34}" font-family="Bricolage, sans-serif" font-size="13" fill="${INK}">${k}</text><rect x="100" y="${238 + i * 34}" width="${w}" height="12" rx="6" fill="${c}"/>`).join('')}
      </g>
    </svg>`;
    },

    refund: id => {
      const node = (x, y, w, title, sub, hot) => `<g><rect x="${x}" y="${y}" width="${w}" height="64" rx="12" fill="${hot ? ACC : '#fff'}" stroke="${hot ? ACC : '#d5d9e2'}"/><text x="${x + 16}" y="${y + 26}" ${mono} font-size="10" fill="${hot ? '#bfe8d5' : '#8d93a5'}">${sub}</text><text x="${x + 16}" y="${y + 47}" font-family="Bricolage, sans-serif" font-weight="600" font-size="16" fill="${hot ? '#fff' : INK}">${title}</text></g>`;
      const path = 'M190 132 H 250 M 410 132 H 470 M 630 132 C 680 132, 680 250, 630 250 M 470 250 H 410 M 410 250 C 360 250, 360 360, 410 360';
      return `<svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="800" height="500" fill="#f4f5f8"/>
      <g fill="#dfe3ec">${Array.from({ length: 16 }, (_, c) => Array.from({ length: 10 }, (_, r) => `<circle cx="${25 + c * 50}" cy="${25 + r * 50}" r="1.6"/>`).join('')).join('')}</g>
      <path d="${path}" fill="none" stroke="#b7bdcb" stroke-width="2" stroke-dasharray="5 5"/>
      ${node(30, 100, 160, 'Return request', 'WEBHOOK')}
      ${node(250, 100, 160, 'Read & classify', 'LLM · GEMINI')}
      ${node(470, 100, 160, 'Check order', 'ORDER API')}
      ${node(470, 218, 160, 'Eligible?', 'DECISION')}
      ${node(250, 218, 160, 'Approve refund', 'ACTION', true)}
      ${node(410, 328, 180, 'Send to a human', 'FALLBACK')}
      <circle r="7" fill="${ACC}"><animateMotion dur="5s" repeatCount="indefinite" path="M190 132 H 250 M 410 132 H 470 M 630 132 C 680 132, 680 250, 630 250 M 470 250 H 410"/></circle>
      <g transform="translate(30 330)"><rect width="330" height="120" rx="12" fill="${INK}"/>
        <text x="18" y="34" ${mono} font-size="12" fill="#8d93a5">{</text>
        <text x="34" y="56" ${mono} font-size="12" fill="#bfe8d5">"reason": <tspan fill="#fff">"damaged"</tspan>,</text>
        <text x="34" y="76" ${mono} font-size="12" fill="#bfe8d5">"eligible": <tspan fill="#86efac">true</tspan>,</text>
        <text x="34" y="96" ${mono} font-size="12" fill="#bfe8d5">"action": <tspan fill="#fff">"refund"</tspan></text>
        <text x="18" y="112" ${mono} font-size="12" fill="#8d93a5">}</text></g>
    </svg>`;
    }
  };


  /* ---------- Work: horizontal gallery ---------- */
  const projects = S.projects.filter(p => p.visible !== false);
  $('#work-count').textContent = `(${pad2(projects.length)})`;
  const track = $('#track');
  track.innerHTML = projects.map((p, i) => `
    <article class="panel">
      <div class="panel-text">
        <div class="panel-top"><span class="num">(${pad2(i + 1)})</span><span>${esc(p.kind)}</span></div>
        <h3>${esc(p.title)}</h3>
        <p class="sum">${esc(p.summary)}</p>
        <ul>${p.points.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
        <div class="tags">${p.tags.map(t => `<span class="pill">${esc(t)}</span>`).join('')}</div>
      </div>
      <div class="viz${p.visual === 'shoplift' ? ' dark' : ''}"><span class="viz-tag">${esc(p.kind)}</span>${viz[p.visual] ? viz[p.visual](p.id) : ''}</div>
    </article>`).join('');

  const gallery = $('#gallery'), fill = $('#g-fill'), count = $('#g-count');
  const wide = matchMedia('(min-width: 901px) and (min-height: 601px)');
  let maxX = 0;
  const move = () => {
    if (!wide.matches) return;
    const top = gallery.getBoundingClientRect().top;
    const p = Math.min(1, Math.max(0, -top / (maxX || 1)));
    track.style.transform = `translate3d(${(-p * maxX).toFixed(1)}px,0,0)`;
    fill.style.width = `${(p * 100).toFixed(1)}%`;
    count.textContent = `${pad2(Math.min(projects.length, Math.round(p * (projects.length - 1)) + 1))} / ${pad2(projects.length)}`;
  };
  const size = () => {
    if (!wide.matches) { gallery.style.height = ''; track.style.transform = ''; return; }
    maxX = Math.max(0, track.scrollWidth - innerWidth);
    gallery.style.height = `${innerHeight + maxX}px`;
    move();
  };
  addEventListener('resize', size);
  wide.addEventListener?.('change', size);
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(size);
  size();

  /* ---------- Experience: stacking cards ---------- */
  $('#exp-count').textContent = `(${pad2(S.experience.length)})`;
  $('#stack').innerHTML = S.experience.map((e, i) => `
    <article class="card" style="--i:${i}">
      <div class="card-left">
        <span class="card-when">(${pad2(i + 1)}) &nbsp;${esc(e.dates)} · ${esc(e.place)}</span>
        <h3 class="card-co">${esc(e.company)}</h3>
        <p class="card-role">${esc(e.role)}</p>
      </div>
      <div class="card-right">
        <ul>${e.points.map((t, k) => `<li><span>${pad2(k + 1)}</span>${esc(t)}</li>`).join('')}</ul>
        <div class="tags">${e.tags.map(t => `<span class="pill">${esc(t)}</span>`).join('')}</div>
      </div>
    </article>`).join('');

  /* ---------- Skills + education ---------- */
  $('#type-list').innerHTML = S.skills.map((g, i) => `
    <div class="trow rv">
      <span class="trow-label"><b>${pad2(i + 1)}</b>${esc(g.group)}</span>
      <p class="trow-items">${g.items.map(t => `<span>${esc(t)}</span>`).join(' <i>/</i> ')}</p>
      <span class="trow-n">(${pad2(g.items.length)})</span>
    </div>`).join('');
  $('#edu').innerHTML = S.education.map(e => `<li><b>${esc(e.title)}</b><span>${esc(e.org)}</span><time>${esc(e.dates)}</time></li>`).join('');

  /* ---------- Copy email ---------- */
  $('#copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(P.email); $('#copied').textContent = 'COPIED'; }
    catch { $('#copied').textContent = 'SELECT AND COPY'; }
    setTimeout(() => { $('#copied').textContent = ''; }, 2000);
  });

  /* ---------- Nav ---------- */
  const nav = $('#nav'), menu = $('#menu'), links = $('#links'), work = $('#work');
  const onScroll = () => {
    nav.classList.toggle('solid', scrollY > 24);
    const r = work.getBoundingClientRect();
    nav.classList.toggle('on-dark', r.top < 40 && r.bottom > 40);
    move();
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const close = () => { links.classList.toggle('open', false); menu.setAttribute('aria-expanded', 'false'); menu.textContent = 'Menu'; };
  menu.addEventListener('click', () => { const o = links.classList.toggle('open'); menu.setAttribute('aria-expanded', String(o)); menu.textContent = o ? 'Close' : 'Menu'; });
  links.addEventListener('click', e => { if (e.target.closest('a')) close(); });

  /* ---------- Smooth glide to sections ---------- */
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const ease = t => t < .5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2; // ease-in-out quart: slow start, fast middle, soft landing
  let glideId = 0;
  const glide = y => {
    const from = scrollY, dist = y - from;
    if (reduce.matches || Math.abs(dist) < 2) { scrollTo(0, y); return; }
    const dur = Math.min(1700, Math.max(900, 700 + Math.abs(dist) / 6));
    const id = ++glideId, t0 = performance.now();
    const step = now => {
      if (id !== glideId) return;
      const t = Math.min(1, (now - t0) / dur);
      scrollTo(0, from + dist * ease(t));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  ['wheel', 'touchstart', 'keydown'].forEach(ev => addEventListener(ev, () => { glideId++; }, { passive: true }));
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.metaKey || e.ctrlKey) return;
    const id = a.getAttribute('href').slice(1);
    const el = id === 'top' || !id ? null : document.getElementById(id);
    if (id && id !== 'top' && !el) return;
    e.preventDefault();
    const y = el ? el.getBoundingClientRect().top + scrollY : 0;
    setTimeout(() => glide(Math.min(y, document.documentElement.scrollHeight - innerHeight)), 120);
    history.pushState(null, '', `#${id || 'top'}`);
    if (el && id === 'main') el.focus?.();
  });
  if ('IntersectionObserver' in window) {
    const map = new Map($$('.links a').map(a => [a.getAttribute('href').slice(1), a]));
    const so = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { $$('.links a').forEach(a => a.classList.toggle('on', false)); map.get(en.target.id)?.classList.add('on'); } }), { rootMargin: '-45% 0px -50% 0px' });
    ['work', 'experience', 'skills', 'contact'].forEach(id => so.observe(document.getElementById(id)));
  }

  /* ---------- Reveal ---------- */
  const rv = $$('.rv');
  if (STATIC || !('IntersectionObserver' in window)) {
    document.documentElement.classList.add('loaded'); rv.forEach(el => el.classList.add('in'));
  } else {
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: .1 });
    rv.forEach(el => io.observe(el));
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => requestAnimationFrame(() => document.documentElement.classList.add('loaded')));
  }
})();
