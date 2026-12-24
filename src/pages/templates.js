// HTML templates, rendered at build time by scripts/gen-pages.js.
import { site, skills } from '../data/site.js';
import { projects, STATUS, playable } from '../data/projects.js';
import { icon } from './icons.js';

const BASE = process.env.BASE || '/';
const SITE_URL = (process.env.SITE_URL || '').replace(/\/$/, '');
export const href = p => BASE + p.replace(/^\//, '');
const abs = p => (SITE_URL ? SITE_URL + href(p) : href(p));
const gmail = () => `https://mail.google.com/mail/?view=cm&amp;fs=1&amp;to=${encodeURIComponent(site.email)}`;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const NAV = [
  ['projects/', 'Projects'],
  ['about/', 'About'],
  ['#skills', 'Skills'],
  ['log/', 'Log'],
  ['#contact', 'Contact'],
];

function head({ title, description, path, ogType = 'website' }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#1D1A20">
<meta name="author" content="${site.name}">
${SITE_URL ? `<link rel="canonical" href="${abs(path)}">
<meta property="og:url" content="${abs(path)}">` : '<!-- canonical + og:url are added at deploy time from SITE_URL (see .github/workflows/deploy.yml) -->'}
<meta property="og:type" content="${ogType}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${SITE_URL ? abs('assets/og-image.jpg') : '/assets/og-image.jpg'}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&family=Silkscreen:wght@400;700&display=swap">
<link rel="stylesheet" href="/src/styles/main.css">
<link rel="stylesheet" href="/src/styles/bench.css">
</head>`;
}

function header(current) {
  const links = NAV.map(([p, label]) => {
    const url = p.startsWith('#') ? href('') + p : href(p);
    const cur = current && p === current ? ' aria-current="page"' : '';
    return `<li><a href="${url}"${cur}>${label}</a></li>`;
  }).join('');
  return `<a class="skip" href="#main">Skip to content</a>
<header class="site-head">
  <nav class="nav" aria-label="Main">
    <a class="brand" href="${href('')}#console" aria-label="Urfan Zeynalov home: the console">
      <svg class="brand-mark" viewBox="0 0 16 12" width="32" height="24" aria-hidden="true" shape-rendering="crispEdges"><rect x="1" y="0" width="14" height="12" fill="currentColor"/><rect x="3" y="2" width="7" height="6" fill="#141214"/><rect x="4" y="3" width="2" height="1" fill="#E0505F"/><rect x="11" y="3" width="2" height="2" fill="#B32A3C"/><rect x="11" y="6" width="2" height="2" fill="#B32A3C"/><rect x="3" y="9" width="3" height="1" fill="#141214"/></svg>
      <span>Urfan Zeynalov</span>
    </a>
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="nav-list">Menu</button>
    <ul class="nav-list" id="nav-list">${links}<li><a class="nav-cv" href="${href('cv.pdf')}" download>CV</a></li></ul>
  </nav>
</header>`;
}

function footer() {
  return `<footer class="site-foot">
  <div class="wrap foot-grid">
    <p class="foot-brand"><span class="px">Urfan Zeynalov</span></p>
    <ul class="foot-links">
      <li><a href="${site.github}" rel="me noopener" target="_blank">GitHub</a></li>
      <li><a href="${site.linkedin}" rel="me noopener" target="_blank">LinkedIn</a></li>
      <li><a href="${gmail()}" target="_blank" rel="noopener">Email</a></li>
      <li><a href="${href('cv.pdf')}" download>CV</a></li>
    </ul>
    <p class="foot-note">© ${new Date().getFullYear()} ${site.name}</p>
  </div>
</footer>`;
}

function page({ title, description, path, current, body, scripts = ['/src/main.js'], bodyClass = '' }) {
  return `${head({ title, description, path })}
<body class="${bodyClass}">
<div class="env" aria-hidden="true"></div>
${header(current)}
<main id="main" tabindex="-1">
${body}
</main>
${footer()}
${scripts.map(s => `<script type="module" src="${s}"></script>`).join('\n')}
</body>
</html>
`;
}

// ── pieces ───────────────────────────────────────────────────────────────────
export function badge(status) {
  return `<span class="badge badge-${status}">${STATUS[status].label}</span>`;
}

// Cartridge art lives in public/assets/bench/c-<portrait name>.webp; locked projects share the grey one.
function cartridge(p) {
  const art = p.portrait ? `c-${p.portrait.replace(/\.\w+$/, '')}` : 'c-grey';
  return `<img class="cart-img" src="/assets/bench/${art}.webp" width="820" height="812" alt="" loading="lazy" decoding="async">${p.portrait ? '' : '<span class="cart-q" aria-hidden="true">?</span>'}`;
}

// Parts lying on the bench: part name, place on desktop, small-screen class (dx-h hides it there).
const part = (name, place, cls = 'dx-h') => `<img class="dx ${cls}" src="/assets/bench/${name}.webp" alt="" aria-hidden="true" loading="lazy" decoding="async" style="${place}">`;
const wires = place => part('wires', place, 'dx-w');

// Parts beside a case study, spread evenly down the right and (long pages) left edge.
const BENCH = {
  'robotic-arm': { right: ['nema', 'a4988', 'pill', 'gears', 'uln', 'jumpers', 'parts'], left: ['jumpers', 'uln', 'parts'] },
  'pcb-copper-cooling': { right: ['parts', 'a4988', 'bread', 'uln', 'jumpers', 'gears', 'pill'], left: ['jumpers', 'uln', 'parts', 'gears'] },
  'stm32-bring-up': { right: ['pill', 'jumpers', 'parts', 'bread', 'uln', 'nema'], left: ['jumpers', 'uln', 'parts', 'gears'] },
  'motor-switch-circuit': { right: ['uno', 'parts', 'bread', 'jumpers'], left: [] },
};
// Parts beside the narrow text pages, alternating right and left.
const PROSE_SPOTS = ['right:-335px;top:44px;width:320px;transform:rotate(-16deg)', 'left:-290px;top:360px;width:270px;transform:rotate(24deg)', 'right:-320px;top:700px;width:300px', 'left:-330px;top:1060px;width:330px;transform:rotate(70deg)'];
const proseParts = names => names.map((k, i) => part(k, k === 'bread' ? 'right:-500px;top:50px;width:480px;transform:rotate(-5deg)' : PROSE_SPOTS[i])).join('');
const PART_SIZE = { nema: 270, a4988: 120, pill: 270, gears: 230, uln: 190, jumpers: 290, parts: 270, bread: 500, uno: 320 };
const PART_OUT = { bread: 300, uno: 150, jumpers: 100, parts: 100 };
function caseParts(p) {
  const { right, left } = BENCH[p.slug] || { right: ['jumpers', 'parts'], left: [] };
  return wires('left:-60px;top:-168px;width:1420px;transform:scaleY(.36)') +
    right.map((k, i) => part(k, `right:-${PART_OUT[k] || 64}px;top:${Math.round(1 + i * 76 / right.length)}%;width:${PART_SIZE[k]}px;transform:rotate(${[-14, 12, -22, 8, 18, -30, 10][i]}deg)`)).join('') +
    left.map((k, i) => part(k, `left:-30px;top:${25 + i * 17}%;width:${PART_SIZE[k] - 20}px;transform:rotate(${[20, -12, 36, 0][i]}deg)`)).join('');
}

function projectCard(p) {
  const locked = p.status === 'locked';
  return `<li class="card${locked ? ' card-locked' : ''} reveal">
    <div class="card-side">
      <div class="card-art">${cartridge(p)}</div>
      <p class="card-status is-${p.status}">${STATUS[p.status].label}</p>
    </div>
    <div class="card-body">
      <h3 class="card-title">${esc(p.name)}</h3>
      <p class="card-blurb">${esc(p.blurb)}</p>
      <p class="card-links">
        <a href="${href(`projects/${p.slug}/`)}">${locked ? 'Preview' : 'Case study'}<span class="sr"> for ${esc(p.name)}</span></a>
        ${playable(p) ? `<a href="${href(`?play=${p.slug}`)}#console">Play<span class="sr"> ${esc(p.name)}</span></a>` : ''}
        ${p.repo ? `<a href="${p.repo}" target="_blank" rel="noopener">Repo<span class="sr"> for ${esc(p.name)}</span></a>` : ''}
      </p>
    </div>
  </li>`;
}

function inventory() {
  const parts = {
    unlocked: part('bread', 'right:22px;bottom:-8px;width:520px;transform:rotate(-1deg)'),
    leveling: part('uln', 'right:470px;bottom:-6px;width:172px;transform:rotate(8deg)') + part('jumpers', 'right:20px;bottom:-34px;width:330px;transform:rotate(160deg)'),
  };
  const tier = (key, title, note) => `<div class="tier tier-${key} reveal">${parts[key] || ''}
    <h3 class="tier-title"><span class="px">${title}</span><span class="tier-note">${note}</span></h3>
    <ul class="slots">${skills[key].map(s => `<li class="slot">${icon(s.icon)}<span class="slot-name">${esc(s.name)}</span>${key === 'locked' ? '<span class="slot-lock" aria-label="locked">LOCK</span>' : ''}</li>`).join('')}</ul>
  </div>`;
  return tier('unlocked', 'Unlocked', 'Used on real builds') +
    tier('leveling', 'Leveling up', 'Learning right now') +
    tier('locked', 'Locked', 'Next on the list');
}

function logList(posts, limit) {
  const list = (limit ? posts.slice(0, limit) : posts);
  const lab = posts.find(p => p.slug.endsWith('the-lab'));
  const photo = lab ? `<a class="print" href="${href(`log/${lab.slug}/`)}"><span class="print-in"><img src="/assets/log/the-lab.webp" width="1400" height="1050" alt="My desk: the lab where these projects are built" loading="lazy" decoding="async"></span></a>` : '';
  return `<div class="log-desk"><ol class="log-list">${list.map(p => `<li class="log-item reveal">
    <time class="px" datetime="${p.date}">${p.date}</time>
    <div><h3 class="log-title"><a href="${href(`log/${p.slug}/`)}">${esc(p.title)}</a></h3>
    <p>${esc(p.summary || '')}</p></div></li>`).join('')}</ol>${photo}</div>`;
}

const NUM = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
function statusLine() {
  const n = st => projects.filter(p => p.status === st).length;
  const parts = [[n('clear'), 'done'], [n('progress'), 'in progress'], [n('locked'), 'still locked']].filter(([c]) => c);
  return parts.map(([c, w], i) => `${i ? (NUM[c] || c).toLowerCase() : NUM[c] || c} ${w}`).join(', ') + '.';
}

// ── the console (hero) ──────────────────────────────────────────────────────
function consoleMarkup() {
  return `<div class="r3 on-photo" id="r3" data-state="off">
  <div class="kstage"><div class="kstage-in">
  <img class="kphoto" src="/assets/bench/console.webp" width="2720" height="1536" alt="" fetchpriority="high">
  <div class="r3-slot" aria-hidden="true"><div class="r3-cart"><span class="r3-cart-label"></span></div></div>
  <div class="r3-shell">
    <div class="r3-pad r3-pad-l">
      <div class="dpad" role="group" aria-label="Direction pad">
        <button class="dp dp-up" type="button" data-btn="up" aria-label="Up"></button>
        <button class="dp dp-left" type="button" data-btn="left" aria-label="Left"></button>
        <span class="dp-mid" aria-hidden="true"></span>
        <button class="dp dp-right" type="button" data-btn="right" aria-label="Right"></button>
        <button class="dp dp-down" type="button" data-btn="down" aria-label="Down"></button>
      </div>
    </div>
    <div class="r3-face">
      <div class="r3-bezel">
        <span class="r3-power" aria-hidden="true"></span>
        <div class="r3-screen" id="r3-screen" aria-label="Console screen">
          <div class="scr scr-off"><button class="scr-power" type="button" data-act="power">Power on</button></div>
          <div class="scr scr-boot" aria-hidden="true"><pre class="boot-lines"></pre></div>
          <div class="scr scr-title">
            <p class="t-logo">URFAN<span>ZEYNALOV</span></p>
            <button class="t-start" type="button" data-act="start">Press start</button>
            <p class="t-sub">PLAYER 1 · URFAN</p>
          </div>
          <div class="scr scr-select"></div>
          <div class="scr scr-load" aria-live="polite"><p class="ld-title">Loading</p><p class="ld-name"></p><div class="ld-bar"><span></span></div><p class="ld-hint">Reading cartridge…</p></div>
          <div class="scr scr-locked"><p class="lk-q" aria-hidden="true">?</p><p class="lk-title">???</p><p class="lk-msg">Coming soon. Unlocks in Torino.</p><button type="button" class="lk-back" data-act="exit">Back to select</button></div>
          <div class="scr scr-game"><canvas class="game-canvas" width="640" height="480" aria-label="Game screen"></canvas><div class="game-ui"></div></div>
        </div>
      </div>
      <p class="r3-name" aria-hidden="true">URFAN<span>ZEYNALOV</span></p>
      <div class="r3-meta">
        <button class="pill" type="button" data-btn="select">Select</button>
        <button class="pill" type="button" data-btn="start">Start</button>
      </div>
    </div>
    <div class="r3-pad r3-pad-r">
      <div class="ab" role="group" aria-label="Action buttons">
        <button class="abtn abtn-b" type="button" data-btn="b" aria-label="B button"><span>B</span></button>
        <button class="abtn abtn-a" type="button" data-btn="a" aria-label="A button"><span>A</span></button>
      </div>
    </div>
  </div>
  </div></div>
  <div class="wrap kbar">${part('gears', 'left:700px;top:-104px;width:240px')}
  <div class="r3-bar">
    <p class="r3-status" aria-live="polite"><span class="px">Now:</span> <span class="r3-now">Off</span></p>
    <div class="r3-actions">
      <a class="r3-case" href="${href('projects/')}" hidden>Case study</a>
      <button class="r3-exit" type="button" data-act="exit" hidden>Exit to select</button>
      <button class="r3-sound" type="button" data-act="sound" aria-pressed="false">Sound off</button>
      <button class="r3-full" type="button" data-act="fullscreen">Fullscreen</button>
    </div>
  </div>
  <p class="r3-keys">Keys: arrows or WASD to move · Enter or Space for A · Shift or X for B · Esc to exit</p>
  </div>
</div>`;
}

// ── facts shared by the home and About pages ─────────────────────────────────
const facts = `<ul class="cs-points">
        <li>Location: Baku, Azerbaijan · in Turin from February 2027</li>
        <li>Languages: English (fluent)</li>
      </ul>`;
const education = `<li><span class="px">Now</span><strong>ADA University</strong><span>BSc Electrical and Electronic Engineering · expected graduation 2029</span></li>
      <li><span class="px">Feb 2027</span><strong>Politecnico di Torino</strong><span>Dual degree · from February 2027</span></li>`;

// ── pages ───────────────────────────────────────────────────────────────────
export function homePage(posts) {
  const data = projects.map(p => ({
    slug: p.slug, aliases: p.aliases, name: p.name, short: p.short, class: p.class, status: p.status,
    game: p.game, portrait: p.portrait, components: p.components, repo: p.repo,
  }));
  const body = `
<section class="khero" id="console" aria-labelledby="hero-title">
  <div class="kintro">
    <p class="kicker px">Player 1 · Urfan</p>
    <h1 id="hero-title">Urfan Zeynalov</h1>
    <p class="lede">Electrical and Electronic Engineering student at ADA University. I learn embedded systems and robotics by building the hardware myself.</p>
    <p class="lede-2">Every project here is a cartridge. Press start, pick one, and play it to see how it works.</p>
    <p class="lede-2"><strong>${site.seeking}</strong></p>
    <p class="hero-cta"><button class="btn btn-red" type="button" data-hero-start>Press start</button><a class="btn" href="${href('cv.pdf')}" download>Download CV</a></p>
  </div>
  ${consoleMarkup()}
  <script type="application/json" id="r3-data">${JSON.stringify({ base: BASE, projects: data })}</script>
</section>

<section class="sec wrap" id="about" aria-labelledby="about-h">
  ${part('jumpers', 'left:610px;top:44px;width:230px;transform:rotate(20deg)')}${part('uno', 'right:-64px;top:8px;width:320px;transform:rotate(-12deg)', 'dx-r')}
  <div class="sec-head"><p class="kicker px">01 · About</p><h2 id="about-h">Wire it, flash it, measure it.</h2></div>
  <div class="about-grid">
    <div class="about-copy reveal">
      <p>I'm Urfan. I study Electrical and Electronic Engineering at ADA University in Azerbaijan, and in 2027 I join Politecnico di Torino on a dual degree.</p>
      <p>My focus is embedded systems and robotics, the place where code has to move something real. I taught myself the hardware side by building it: a part only makes sense to me once I've wired it up and watched it on a meter or a logic analyzer.</p>
      ${facts}
      <p><a class="link-arrow" href="${href('about/')}">More about me</a></p>
    </div>
    <ol class="timeline reveal" aria-label="Education">
      ${education}
    </ol>
  </div>
</section>

<section class="sec wrap" id="projects" aria-labelledby="proj-h">
  ${part('a4988', 'left:660px;top:52px;width:104px;transform:rotate(-18deg)')}${part('pill', 'right:24px;top:86px;width:290px;transform:rotate(9deg)')}${wires('left:-60px;top:-122px;width:1420px;transform:scaleY(.5)')}
  <div class="sec-head"><p class="kicker px">02 · Cartridges</p><h2 id="proj-h">Projects</h2><p class="sec-sub">${statusLine()}</p></div>
  <ul class="cards">${projects.map(projectCard).join('')}</ul>
</section>

<section class="sec wrap" id="skills" aria-labelledby="skills-h">
  ${part('parts', 'left:470px;top:-20px;width:330px;transform:rotate(-6deg)')}${part('nema', 'right:-40px;top:-10px;width:300px', 'dx-r')}
  <div class="sec-head"><p class="kicker px">03 · Inventory</p><h2 id="skills-h">Skills</h2></div>
  <div class="inventory">${inventory()}</div>
</section>

<section class="sec wrap" id="log" aria-labelledby="log-h">
  ${part('parts', 'left:740px;top:0;width:210px;transform:rotate(80deg)')}${wires('left:-60px;top:-122px;width:1420px;transform:scale(-1,.5)')}
  <div class="sec-head split"><div><p class="kicker px">04 · Build log</p><h2 id="log-h">Notes from the bench</h2></div><a class="link-arrow" href="${href('log/')}">All posts</a></div>
  ${logList(posts, 3)}
</section>

<section class="sec wrap" id="contact" aria-labelledby="contact-h">
  ${part('pill', 'right:210px;bottom:4px;width:200px;transform:rotate(-16deg)')}${part('gears', 'right:-46px;bottom:-10px;width:230px;transform:rotate(30deg)')}
  <div class="contact reveal">
    <div><p class="kicker px">05 · Contact</p><h2 id="contact-h">Player 2, press start.</h2>
    <p>Internships, projects, or a part you think I should break next. Send it over.</p>
    <p><strong>${site.seeking}</strong></p></div>
    <div class="pad-box"><img class="pad" src="/assets/bench/pad.webp" width="1300" height="967" alt="A second controller that matches the console" loading="lazy" decoding="async"></div>
    <ul class="contact-links">
      <li><a class="btn btn-red" href="${gmail()}" target="_blank" rel="noopener">Email me</a></li>
      <li><button class="btn" type="button" data-copy="${site.email}">Copy email</button></li>
      <li><a class="btn" href="${site.github}" rel="me noopener" target="_blank">GitHub</a></li>
      <li><a class="btn" href="${site.linkedin}" rel="me noopener" target="_blank">LinkedIn</a></li>
      <li><a class="btn" href="${href('cv.pdf')}" download>Download CV</a></li>
    </ul>
  </div>
</section>`;
  return page({
    title: site.title, description: site.description, path: '', body,
    scripts: ['/src/main.js', '/src/console/console.js'], bodyClass: 'home',
  });
}

export function aboutPage() {
  const body = `<article class="wrap prose-page">
  ${proseParts(['uno', 'pill', 'nema', 'jumpers'])}
  <p class="kicker px">About</p>
  <h1>Urfan Zeynalov</h1>
  <p class="lede">Electrical and Electronic Engineering student at ADA University. Embedded systems and robotics, learned by building real hardware.</p>
  <div class="prose">
    <h2>Who I am</h2>
    <p>I study Electrical and Electronic Engineering at ADA University in Azerbaijan. In 2027 I join Politecnico di Torino on a dual degree.</p>
    <p>I'm self-taught on the hardware side. I learn a part by wiring it, flashing it and measuring it, then I write down what broke. Right now that means a robotic arm and bringing up a bare STM32 board.</p>
    <p>I got here by taking things apart to see what was inside, by wanting to build robots, and through my engineering classes. Superheroes played their part too, Spider-Man most of all.</p>
    ${facts}
    <h2>Education</h2>
    <ol class="timeline">
      ${education}
    </ol>
    <h2>What I'm working toward</h2>
    <p>Embedded systems that move things: motors, joints and robots that balance themselves. The next skills on my list are KiCad, motor control, RTOS, ROS, sensor fusion and embedded Linux.${projects.some(p => p.status === 'locked') ? ' The two locked cartridges on the console, a self-balancing bot and an autonomous mapping rover, are where those come together.' : ''}</p>
    <p>Right now I'm looking for internships and research lab places in embedded systems and robotics, and for people who want to build hardware together. If that's you, <a href="${href('')}#contact">get in touch</a>.</p>
    <p class="hero-cta"><a class="btn btn-red" href="${href('cv.pdf')}" download>Download CV</a><a class="btn" href="${href('')}#contact">Contact</a></p>
  </div>
</article>`;
  return page({ title: 'About · Urfan Zeynalov', description: 'About Urfan Zeynalov: Electrical and Electronic Engineering student at ADA University, joining Politecnico di Torino on a dual degree in 2027.', path: 'about/', current: 'about/', body });
}

export function projectsIndexPage() {
  const body = `<section class="wrap sec page-top">
  ${part('wires', 'left:-60px;bottom:-40px;width:1420px')}${part('jumpers', 'left:716px;top:0;width:230px;transform:rotate(30deg)')}${part('uno', 'right:-60px;top:18px;width:330px;transform:rotate(-12deg)')}
  <div class="sec-head"><p class="kicker px">Cartridges</p><h1>Projects</h1><p class="sec-sub">Each one has a case study and a playable mini-game on the console.</p></div>
  <ul class="cards">${projects.map(projectCard).join('')}</ul>
</section>`;
  return page({ title: 'Projects · Urfan Zeynalov', description: 'Embedded and robotics projects by Urfan Zeynalov: robotic arm, STM32 bring-up, and DC motor switching and PWM speed control.', path: 'projects/', current: 'projects/', body });
}

// { head: [...], rows: [[...], ...], note } with an optional bold column via { hi: index }
const dataTable = t => `<div class="tbl-wrap"><table class="data-table"><thead><tr>${t.head.map(h => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${t.rows.map(r => `<tr${r.hl ? ' class="hl"' : ''}>${(r.cells || r).map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${t.note ? `<p class="cs-note">${esc(t.note)}</p>` : ''}`;
const paras = v => (Array.isArray(v) ? v : [v]).map(t => `<p>${esc(t)}</p>`).join('');
// { src: 'file.png', alt: '...', caption: '...', w, h } stored in public/assets/projects/<slug>/
// In a section, `figs` go in a cropped grid; `wide` figures show full width and uncropped (charts, plots).
const media = (p, m) => `<figure class="cs-fig"><img src="/assets/projects/${p.slug}/${m.src}" alt="${esc(m.alt)}"${m.w ? ` width="${m.w}" height="${m.h}"` : ''} loading="lazy" decoding="async">${m.caption ? `<figcaption>${esc(m.caption)}</figcaption>` : ''}</figure>`;
// { youtube: 'VIDEO_ID' } or { src: 'clip.mp4' }
const video = v => v.youtube
  ? `<div class="cs-video"><iframe src="https://www.youtube-nocookie.com/embed/${esc(v.youtube)}" title="${esc(v.title || 'Project video')}" loading="lazy" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe></div>`
  : `<video class="cs-video" controls preload="none" src="${esc(v.src)}"></video>`;

export function caseStudyPage(p) {
  const idx = projects.indexOf(p);
  const prev = projects[(idx - 1 + projects.length) % projects.length];
  const next = projects[(idx + 1) % projects.length];
  const locked = p.status === 'locked';
  const loadout = p.components.length ? `<table class="loadout-table">
      <caption class="px">Loadout</caption>
      <thead><tr><th scope="col">Component</th><th scope="col">Qty</th></tr></thead>
      <tbody>${p.components.map(c => `<tr><td>${esc(c.name)}</td><td><span class="blocks" aria-hidden="true">${'<i></i>'.repeat(c.qty)}</span> ×${c.qty}</td></tr>`).join('')}</tbody>
    </table>` : '';
  const cs = p.caseStudy;
  const body = locked ? `<article class="wrap prose-page">
  ${proseParts(idx % 2 ? ['uno', 'gears'] : ['nema', 'jumpers'])}
  <p class="kicker px">${esc(p.class)} · ${badge(p.status)}</p>
  <h1>${esc(p.name)}</h1>
  <div class="locked-row"><div class="cs-art">${cartridge(p)}</div><div class="locked-panel"><p class="px">Coming soon. Unlocks in Torino.</p><p>No details yet. This cartridge opens when the build starts.</p></div></div>
  <nav class="cs-nav" aria-label="More projects"><a href="${href(`projects/${prev.slug}/`)}">Previous: ${esc(prev.name)}</a><a href="${href('projects/')}">All projects</a><a href="${href(`projects/${next.slug}/`)}">Next: ${esc(next.name)}</a></nav>
</article>` : `<article class="wrap cs">
  <header class="cs-head">
    <div class="cs-art">${cartridge(p)}</div>
    <div>
      <p class="kicker px">${esc(p.class)} · ${badge(p.status)}</p>
      <h1>${esc(p.name)}</h1>
      <p class="lede">${esc(p.blurb)}</p>
      <p class="hero-cta">${playable(p) ? `<a class="btn btn-red" href="${href(`?play=${p.slug}`)}#console">Play the cartridge</a>` : ''}${p.repo ? `<a class="btn" href="${p.repo}" target="_blank" rel="noopener">View repo</a>` : ''}</p>
    </div>
  </header>
  <div class="cs-grid">
    ${caseParts(p)}
    <aside class="cs-side">${loadout}</aside>
    <div class="prose">
      ${cs.problem ? `<h2>The problem</h2>${paras(cs.problem)}` : ''}
      ${cs.approach ? `<h2>The approach</h2>${paras(cs.approach)}` : ''}
      ${(cs.sections || []).map(sec => `<h2>${esc(sec.title)}</h2>${sec.paras ? paras(sec.paras) : ''}${sec.table ? dataTable(sec.table) : ''}${sec.figs ? `<div class="media-grid">${sec.figs.map(m => media(p, m)).join('')}</div>` : ''}${sec.points ? `<ul class="cs-points">${sec.points.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}${sec.link ? `<p class="cs-note"><a href="${sec.link.href}" target="_blank" rel="noopener">${esc(sec.link.text)}</a></p>` : ''}${sec.wide ? sec.wide.map(m => media(p, m)).join('') : ''}${sec.after ? paras(sec.after) : ''}`).join('')}
      ${cs.schematic ? `<h2>Schematic</h2>${media(p, cs.schematic)}` : ''}
      ${cs.code ? `<h2>Code</h2>${(Array.isArray(cs.code) ? cs.code : [{ code: cs.code }]).map(c => `${c.file ? `<h3 class="code-file">${esc(c.file)}</h3>` : ''}<pre class="code"><code>${esc(c.code.trim())}</code></pre>`).join('')}${cs.codeNote ? `<p class="cs-note">${esc(cs.codeNote)}</p>` : ''}` : ''}
      ${(cs.photos && cs.photos.length) || cs.video ? `<h2>${cs.video ? 'Photos and video' : 'Photos'}</h2>${cs.photos && cs.photos.length ? `<div class="media-grid">${cs.photos.map(m => media(p, m)).join('')}</div>` : ''}${cs.video ? video(cs.video) : ''}` : ''}
      ${cs.next ? `<h2>Next steps</h2>${paras(cs.next)}` : ''}
    </div>
  </div>
  <nav class="cs-nav" aria-label="More projects"><a href="${href(`projects/${prev.slug}/`)}">Previous: ${esc(prev.name)}</a><a href="${href('projects/')}">All projects</a><a href="${href(`projects/${next.slug}/`)}">Next: ${esc(next.name)}</a></nav>
</article>`;
  return page({ title: `${p.name} · Urfan Zeynalov`, description: `${p.name}: ${p.blurb}`, path: `projects/${p.slug}/`, current: 'projects/', body });
}

export function logIndexPage(posts) {
  const body = `<section class="wrap sec page-top">
  ${part('parts', 'left:560px;top:-30px;width:230px;transform:rotate(40deg)')}${part('bread', 'right:-150px;top:4px;width:520px;transform:rotate(-3deg)')}
  <div class="sec-head"><p class="kicker px">Build log</p><h1>Notes from the bench</h1><p class="sec-sub">Short dated posts on what I built, what broke and what I measured.</p></div>
  ${logList(posts)}
</section>`;
  return page({ title: 'Build log · Urfan Zeynalov', description: 'Build log by Urfan Zeynalov: short notes on embedded and robotics builds.', path: 'log/', current: 'log/', body });
}

export function logPostPage(post) {
  // pictures in a post become taped-up prints
  const html = post.html.replace(/<p>(<img [^>]*>)<\/p>/g, '<div class="print"><span class="print-in">$1</span></div>');
  const body = `<article class="wrap prose-page">
  ${proseParts(post.slug.endsWith('the-lab') ? ['bread', 'uln', 'jumpers'] : ['nema', 'gears'])}
  <p class="kicker px"><a href="${href('log/')}">Build log</a> · <time datetime="${post.date}">${post.date}</time></p>
  <h1>${esc(post.title)}</h1>
  <div class="prose">${html}</div>
  <p class="cs-nav"><a href="${href('log/')}">All posts</a></p>
</article>`;
  return page({ title: `${post.title} · Urfan Zeynalov`, description: post.summary || post.title, path: `log/${post.slug}/`, current: 'log/', body });
}

// keeps old project links working after a merge or rename
export const redirectPage = p => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(p.name)}</title>
<meta name="robots" content="noindex">
<meta http-equiv="refresh" content="0; url=${href(`projects/${p.slug}/`)}">
</head>
<body><p>This project moved: <a href="${href(`projects/${p.slug}/`)}">${esc(p.name)}</a></p></body>
</html>
`;

export function notFoundPage() {
  const body = `<section class="wrap nodisc">
  ${part('a4988', 'right:90px;top:460px;width:120px;transform:rotate(22deg)')}${part('parts', 'left:20px;top:420px;width:290px')}${part('pill', 'left:-30px;top:120px;width:300px;transform:rotate(-24deg)')}${part('jumpers', 'right:-60px;top:60px;width:330px')}
  <div class="nodisc-screen" role="img" aria-label="Console screen reading NO DISC">
    <p class="nd-big">NO DISC</p>
    <p class="nd-sub">ERROR 404 · CARTRIDGE NOT FOUND</p>
    <p class="nd-blink" aria-hidden="true">▮</p>
  </div>
  <h1 class="sr">Page not found</h1>
  <p class="lede">This page isn't in the console. Blow on the cartridge and try again, or head back.</p>
  <p class="hero-cta"><a class="btn btn-red" href="${href('')}#console">Back to the console</a><a class="btn" href="${href('projects/')}">All projects</a></p>
</section>`;
  return page({ title: 'No disc · Urfan Zeynalov', description: 'Page not found.', path: '404.html', body, bodyClass: 'is-404' });
}
