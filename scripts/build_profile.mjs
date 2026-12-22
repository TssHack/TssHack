// Renders every SVG in assets/ (dark + light) for the profile README.
//
//   node scripts/build_profile.mjs
//
// Inputs:  data/contributions.json  (written by fetch_contributions.py)
//          scripts/media/           (Tux, project screenshots)
//          data/languages.json      (refreshed here from the public GitHub API,
//                                    the cached copy is used when offline)
// No dependencies, Node 18+.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "assets");
const MEDIA = join(ROOT, "scripts", "media");
const USER = process.env.GH_USERNAME || "TssHack";
mkdirSync(OUT, { recursive: true });

// ───────────────────────────── profile data ─────────────────────────────

const PROFILE = {
  user: "ehsan",
  host: "debian",
  name: "Ehsan Fazli",
  role: "Full-stack developer at Arka Systems",
  place: "Tabriz, Iran",
  site: "ehsanfazli.ir",
  rows: [
    ["Languages", "JavaScript, TypeScript, Python, Dart"],
    ["Also", "Rust, Swift, Kotlin, Go, C++"],
    ["Web", "React, Next.js, Tailwind CSS"],
    ["Mobile", "Flutter, React Native, SwiftUI"],
    ["Linux", "GTK 4, libadwaita, GNOME Shell"],
    ["Boards", "ESP32, Raspberry Pi"],
  ],
};

const PROJECTS = [
  {
    id: "vispar",
    name: "Vispar",
    title: "Vispar: movie and series app for Android, iOS, web, Android TV and desktop, written in TypeScript",
    lines: ["Movie and series app for Android, iOS, web,", "Android TV and desktop."],
    lang: "TypeScript",
    meta: "Expo · Electron",
  },
  {
    id: "xdelta",
    name: "xdelta",
    title: "xdelta: a fast Linux client for Xray and sing-box, written in Rust with GTK 4 and libadwaita",
    lines: ["A fast, elegant Linux client for Xray", "and sing-box."],
    lang: "Rust",
    meta: "GTK 4 · libadwaita",
  },
  {
    id: "pi-gateway",
    name: "Pi-Gateway",
    title: "Pi-Gateway: single-binary Wi-Fi gateway, captive portal and VPN router for Raspberry Pi, written in C++",
    lines: ["Single-binary Wi-Fi gateway, captive portal", "and VPN router for Raspberry Pi."],
    lang: "C++",
    meta: "nftables · WireGuard",
  },
  {
    id: "catcal",
    name: "CatCal",
    title: "CatCal: native Persian (Jalali) calendar for iOS with widgets and a Tabriz Metro navigator, written in Swift",
    lines: ["Native Persian (Jalali) calendar for iOS with", "widgets and a Tabriz Metro navigator."],
    lang: "Swift",
    meta: "SwiftUI · WidgetKit",
  },
  {
    id: "farsimatrix",
    name: "FarsiMatrix",
    title: "FarsiMatrix: specialized English vocabulary in Persian with Leitner flashcards, an offline-first PWA in TypeScript",
    lines: ["Specialized English vocabulary in Persian:", "246K words, Leitner flashcards, offline PWA."],
    lang: "TypeScript",
    meta: "Next.js · PWA",
  },
  {
    id: "gnometicker",
    name: "GnomeTicker",
    title: "GnomeTicker: GNOME Shell extension that shows live gold and currency prices in the top bar, written in JavaScript",
    lines: ["GNOME Shell extension that puts live gold", "and currency prices in the top bar."],
    lang: "JavaScript",
    meta: "GNOME Shell",
  },
];

// GitHub linguist colours.
const LANG_COLOR = {
  JavaScript: "#f1e05a", TypeScript: "#3178c6", Python: "#3572A5", HTML: "#e34c26",
  CSS: "#663399", Dart: "#00B4AB", PHP: "#4F5D95", Kotlin: "#A97BFF", "C++": "#f34b7d",
  Rust: "#dea584", Swift: "#F05138", Go: "#00ADD8", Java: "#b07219", Shell: "#89e051",
  EJS: "#a91e50", C: "#555555",
};

// ──────────────────────────────── themes ────────────────────────────────

const THEMES = {
  dark: {
    bg: "#0f0f12", line: "#27272e", text: "#ededf2", muted: "#9292a0", faint: "#5d5d6a",
    key: "#ff6f9c", user: "#5fd68a", path: "#6cb6ff", glow: "#d70a53", glowOp: ".22", shadow: ".5",
    heat: ["#25252c", "#8a1741", "#c4124f", "#f02468", "#ff9dbd"],
    other: "#4a4a55",
  },
  light: {
    bg: "#ffffff", line: "#e2e2e9", text: "#1a1a20", muted: "#666672", faint: "#a2a2ae",
    key: "#c00848", user: "#1a7f37", path: "#0b62c4", glow: "#ff5c8a", glowOp: ".16", shadow: ".14",
    heat: ["#e8e8ee", "#f4a9c1", "#e85f8d", "#d70a53", "#8a0434"],
    other: "#c2c2cc",
  },
};

const MONO = "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, 'DejaVu Sans Mono', 'Liberation Mono', monospace";
const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Cantarell, Helvetica, Arial, sans-serif";
const CW = 7.8; // advance of one 13px monospace glyph

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const ascii = (s) => /^[\x20-\x7e]*$/.test(s);
const f1 = (n) => +n.toFixed(1);
// Monospace text pinned to a fixed grid so it lines up in every fallback font.
const mono = (x, y, s, cls = "") => {
  const len = ascii(s) && s.length > 1 ? ` textLength="${f1(s.length * CW)}"` : "";
  return `<text${cls ? ` class="${cls}"` : ""} x="${f1(x)}" y="${y}"${len} xml:space="preserve">${esc(s)}</text>`;
};
// "ehsan@debian:~$" in Debian's default bash colours. Returns [svg, x after it].
function prompt(x, y) {
  const uh = `${PROFILE.user}@${PROFILE.host}`;
  const svg = mono(x, y, uh, "u") + mono(x + uh.length * CW, y, ":", "m") + mono(x + (uh.length + 1) * CW, y, "~", "pa") + mono(x + (uh.length + 2) * CW, y, "$", "m");
  return [svg, x + (uh.length + 4) * CW];
}
const panel = (W, H, t) => `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="16" fill="${t.bg}" stroke="${t.line}"/>`;
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
const utc = (s) => new Date(s + "T00:00:00Z");

// ───────────────────────────────── hero ─────────────────────────────────
//
// The last year of contributions, bent into the Debian swirl: one dot per
// day, seven days across the stroke, a week per step along it. The oldest
// week sits at the tip of the tail and today is at the centre of the curl.

const TUX = readFileSync(join(MEDIA, "tux.svg"), "utf8").trim().replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");

function swirl(days, cx, cy) {
  const firstDow = utc(days[0].date).getUTCDay();
  const ncols = Math.floor((days.length - 1 + firstDow) / 7) + 1;

  // Spiral r = R0 + K*a, a in [0, A]; a = 0 is the centre, a = A the tail tip.
  const R0 = 45, K = 12.4, A = 1.22 * 2 * Math.PI, END = (62 * Math.PI) / 180;
  // Stroke weight along the swirl (f = 0 centre, 1 tail): thin, heavy, thin.
  const pitch = (f) => 5.2 + 5.2 * Math.pow(Math.sin(Math.PI * Math.pow(f, 0.72)), 0.85);

  // Walk the spiral so that weeks sit closer together where the stroke is thin.
  const N = 2400, arc = [0];
  for (let i = 1; i <= N; i++) arc.push(arc[i - 1] + (R0 + K * ((i - 0.5) / N) * A) * (A / N));
  const S = arc[N], g = [0];
  for (let i = 1; i <= N; i++) g.push(g[i - 1] + (arc[i] - arc[i - 1]) / pitch(arc[i] / S));
  const at = (target) => {
    let lo = 0, hi = N;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (g[mid] < target) lo = mid; else hi = mid; }
    return hi;
  };

  const cols = Array.from({ length: ncols }, () => []);
  days.forEach((d, i) => {
    const col = Math.floor((i + firstDow) / 7), row = (i + firstDow) % 7;
    const idx = at(g[N] * (1 - col / (ncols - 1)));
    const a = (idx / N) * A, w = pitch(arc[idx] / S);
    const ang = END + (A - a);
    const r = R0 + K * a + (row - 3) * w;
    cols[col].push(`<circle class="l${d.level}" cx="${f1(cx + r * Math.cos(ang))}" cy="${f1(cy + r * Math.sin(ang))}" r="${(w * 0.39).toFixed(2)}"/>`);
  });
  return cols.map((c, i) => `<g class="d" style="animation-delay:${(0.15 + (i / ncols) * 1.9).toFixed(2)}s">${c.join("")}</g>`).join("\n  ");
}

function stats(days) {
  const total = days.reduce((a, d) => a + d.count, 0);
  let longest = 0, run = 0;
  for (const d of days) { run = d.count > 0 ? run + 1 : 0; longest = Math.max(longest, run); }
  return { total, longest, active: days.filter((d) => d.count > 0).length };
}

function hero(t, data) {
  const W = 840, H = 440, cx = 206, cy = 190;
  const s = stats(data.days);
  const total = s.total.toLocaleString("en-US");
  const [p, cmdX] = prompt(440, 84);
  const kx = 440, vx = 532;
  const rows = PROFILE.rows
    .map(([k, v], i) => `<g class="in" style="animation-delay:${(0.5 + i * 0.07).toFixed(2)}s">${mono(kx, 244 + i * 23, k, "k")}${mono(vx, 244 + i * 23, v)}</g>`)
    .join("\n  ");
  const tw = (72 * 216) / 256;
  const desc = `${PROFILE.role}, ${PROFILE.place}. ${PROFILE.rows.map(([k, v]) => `${k}: ${v}`).join("; ")}.`;

  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t d">
  <title id="t">${esc(PROFILE.name)}: ${total} contributions in the last year, drawn as the Debian swirl</title>
  <desc id="d">${esc(desc)} The swirl is made of one dot per day; the oldest week is at the tip of the tail and today is at the centre. Longest streak ${plural(s.longest, "day")}, ${plural(s.active, "active day")}.</desc>
  <style>
    text { font: 13px ${MONO}; fill: ${t.text}; }
    .k { fill: ${t.key}; }
    .m { fill: ${t.muted}; }
    .u { fill: ${t.user}; font-weight: 600; }
    .pa { fill: ${t.path}; font-weight: 600; }
    .name { font: 700 46px ${SANS}; letter-spacing: -.5px; fill: ${t.text}; }
    .role { font: 16px ${SANS}; fill: ${t.text}; }
    .sub { font: 14px ${SANS}; fill: ${t.muted}; }
    .cap { font: 12px ${MONO}; fill: ${t.muted}; }
    .cap2 { font: 11px ${MONO}; fill: ${t.faint}; }
    .l0 { fill: ${t.heat[0]}; } .l1 { fill: ${t.heat[1]}; } .l2 { fill: ${t.heat[2]}; } .l3 { fill: ${t.heat[3]}; } .l4 { fill: ${t.heat[4]}; }
    .d { animation: dot .5s ease-out both; }
    .in { animation: in .45s ease-out both; }
    .cursor { animation: blink 1.1s steps(1) infinite; }
    .glow { animation: breathe 7s ease-in-out infinite; }
    .bob { animation: bob 3.4s ease-in-out infinite; }
    @keyframes dot { from { opacity: 0; } }
    @keyframes in { from { opacity: 0; transform: translateY(5px); } }
    @keyframes blink { 50% { opacity: 0; } }
    @keyframes breathe { 0%, 100% { opacity: .6; } 50% { opacity: 1; } }
    @keyframes bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }
    @media (prefers-reduced-motion: reduce) { .d, .in, .cursor, .glow, .bob { animation: none; } }
  </style>
  <defs>
    <radialGradient id="g"><stop stop-color="${t.glow}" stop-opacity="${t.glowOp}"/><stop offset="1" stop-color="${t.glow}" stop-opacity="0"/></radialGradient>
    <clipPath id="c"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="15"/></clipPath>
  </defs>
  ${panel(W, H, t)}
  <g clip-path="url(#c)"><circle class="glow" cx="${cx}" cy="${cy}" r="230" fill="url(#g)"/></g>
  ${swirl(data.days, cx, cy)}
  <text class="cap" x="${cx}" y="388" text-anchor="middle"><tspan class="k" font-weight="600">${total}</tspan> contributions in the last year</text>
  <text class="cap2" x="${cx}" y="408" text-anchor="middle">one dot per day · a year ago at the tail, today at the centre</text>
  ${p}
  ${mono(cmdX, 84, "whoami")}
  <rect class="cursor" x="${f1(cmdX + 6.5 * CW)}" y="72" width="7.8" height="15" fill="${t.muted}"/>
  <text class="name in" x="438" y="140">${esc(PROFILE.name)}</text>
  <text class="role in" style="animation-delay:.2s" x="440" y="172">${esc(PROFILE.role)}</text>
  <text class="sub in" style="animation-delay:.3s" x="440" y="195">${esc(PROFILE.place)} · ${esc(PROFILE.site)}</text>
  <rect class="in" style="animation-delay:.4s" x="440" y="214" width="36" height="2" rx="1" fill="${t.glow}"/>
  ${rows}
  <ellipse cx="${f1(770 + tw / 2)}" cy="${H - 12}" rx="${f1(tw * 0.42)}" ry="3.5" fill="#000" fill-opacity="${t.shadow}"/>
  <g class="bob"><svg x="770" y="${H - 84}" width="${f1(tw)}" height="72" viewBox="0 0 216 256">${TUX}</svg></g>
</svg>
`;
}

// ────────────────────────────── languages ───────────────────────────────

function languages(t, data) {
  const W = 840, H = 132, X0 = 28, BW = W - 56;
  const top = data.languages.slice(0, 7);
  const otherN = data.counted - top.reduce((a, l) => a + l.repos, 0);
  const segs = [...top.map((l) => ({ name: l.name, n: l.repos, c: LANG_COLOR[l.name] || t.other })), ...(otherN > 0 ? [{ name: "Other", n: otherN, c: t.other }] : [])];
  const GAP = 3, usable = BW - GAP * (segs.length - 1);
  let x = X0;
  const bar = segs
    .map((s, i) => {
      const w = Math.max(4, (s.n / data.counted) * usable);
      const r = `<rect class="seg" style="animation-delay:${(0.1 + i * 0.07).toFixed(2)}s" x="${f1(x)}" y="56" width="${f1(w)}" height="10" rx="5" fill="${s.c}"/>`;
      x += w + GAP;
      return r;
    })
    .join("");
  const step = BW / segs.length;
  const legend = segs
    .map((s, i) => {
      const lx = X0 + i * step;
      const pct = (s.n / data.counted) * 100;
      return `<circle cx="${f1(lx + 4)}" cy="92" r="4" fill="${s.c}"/><text class="n" x="${f1(lx + 14)}" y="96">${esc(s.name)}</text><text class="p" x="${f1(lx + 14)}" y="113">${pct < 10 ? pct.toFixed(1) : Math.round(pct)}%</text>`;
    })
    .join("");
  const [p, cmdX] = prompt(X0, 34);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t d">
  <title id="t">Languages across ${data.counted} public repositories</title>
  <desc id="d">${esc(data.languages.map((l) => `${l.name}: ${l.repos}`).join("; "))}</desc>
  <style>
    text { font: 13px ${MONO}; fill: ${t.text}; }
    .m { fill: ${t.muted}; } .u { fill: ${t.user}; font-weight: 600; } .pa { fill: ${t.path}; font-weight: 600; }
    .n { font: 600 12.5px ${SANS}; fill: ${t.text}; }
    .p { font: 12px ${MONO}; fill: ${t.muted}; }
    .r { font: 12px ${MONO}; fill: ${t.faint}; }
    .seg { transform-box: fill-box; transform-origin: left center; animation: grow .6s cubic-bezier(.2,.7,.2,1) both; }
    @keyframes grow { from { transform: scaleX(0); opacity: 0; } }
    @media (prefers-reduced-motion: reduce) { .seg { animation: none; } }
  </style>
  ${panel(W, H, t)}
  ${p}
  ${mono(cmdX, 34, "ls ~/repos | sort-by language")}
  <text class="r" x="${W - X0}" y="34" text-anchor="end">primary language · ${data.counted} public repos</text>
  ${bar}
  ${legend}
</svg>
`;
}

// ───────────────────────────── project cards ────────────────────────────

// Each card shows a real screenshot from the project's own repository
// (scripts/media/<id>.jpg, 820x328) under a Debian-red rule.
function card(t, p) {
  const W = 410, H = 276, IH = 164;
  const img = readFileSync(join(MEDIA, `${p.id}.jpg`)).toString("base64");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t">
  <title id="t">${esc(p.title)}</title>
  <style>
    text { font: 14px ${SANS}; fill: ${t.muted}; }
    .n { font-size: 18px; font-weight: 700; fill: ${t.text}; }
    .l { font-size: 13px; fill: ${t.text}; }
    .shot { transform-box: fill-box; transform-origin: 50% 40%; animation: drift 18s ease-in-out infinite alternate; }
    @keyframes drift { to { transform: scale(1.06); } }
    @media (prefers-reduced-motion: reduce) { .shot { animation: none; } }
  </style>
  <defs>
    <clipPath id="c"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="13"/></clipPath>
    <clipPath id="i"><rect width="${W}" height="${IH}"/></clipPath>
    <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".4"/></linearGradient>
    <linearGradient id="rule" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#d70a53"/><stop offset="1" stop-color="#ff7aa5"/></linearGradient>
  </defs>
  <g clip-path="url(#c)">
    <rect width="${W}" height="${H}" fill="${t.bg}"/>
    <g clip-path="url(#i)"><image class="shot" width="${W}" height="${IH}" preserveAspectRatio="xMidYMid slice" href="data:image/jpeg;base64,${img}"/></g>
    <rect width="${W}" height="${IH}" fill="url(#fade)"/>
    <rect y="${IH}" width="${W}" height="2" fill="url(#rule)"/>
  </g>
  <rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="14" fill="none" stroke="${t.line}"/>
  <text class="n" x="20" y="196">${esc(p.name)}</text>
  <text x="20" y="218">${esc(p.lines[0])}</text>
  <text x="20" y="237">${esc(p.lines[1] || "")}</text>
  <circle cx="26" cy="256" r="5" fill="${LANG_COLOR[p.lang] || t.muted}"/>
  <text class="l" x="38" y="260.5">${esc(p.lang)}</text>
  <text class="l" x="${W - 20}" y="260.5" text-anchor="end" style="fill:${t.muted}">${esc(p.meta)}</text>
</svg>
`;
}

// ─────────────────────────── language statistics ────────────────────────

async function refreshLanguages() {
  const file = join(ROOT, "data", "languages.json");
  try {
    const headers = { Accept: "application/vnd.github+json", "User-Agent": "profile-readme" };
    if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    const repos = [];
    for (let page = 1; page <= 10; page++) {
      const r = await fetch(`https://api.github.com/users/${USER}/repos?per_page=100&type=owner&page=${page}`, { headers });
      if (!r.ok) throw new Error(`GitHub API ${r.status}`);
      const batch = await r.json();
      repos.push(...batch);
      if (batch.length < 100) break;
    }
    const own = repos.filter((r) => !r.fork && r.language);
    const count = {};
    for (const r of own) count[r.language] = (count[r.language] || 0) + 1;
    const langs = Object.entries(count)
      .map(([name, n]) => ({ name, repos: n }))
      .sort((a, b) => b.repos - a.repos || a.name.localeCompare(b.name));
    const data = { username: USER, counted: own.length, languages: langs };
    if (existsSync(file) && JSON.stringify(JSON.parse(readFileSync(file, "utf8"))) === JSON.stringify(data)) return data;
    writeFileSync(file, JSON.stringify(data, null, 2) + "\n");
    return data;
  } catch (e) {
    if (!existsSync(file)) throw e;
    console.warn(`languages: using cached data (${e.message})`);
    return JSON.parse(readFileSync(file, "utf8"));
  }
}

// ───────────────────────────────── main ─────────────────────────────────

const contributions = JSON.parse(readFileSync(join(ROOT, "data", "contributions.json"), "utf8"));
const langData = await refreshLanguages();

let n = 0;
for (const [name, t] of Object.entries(THEMES)) {
  writeFileSync(join(OUT, `hero-${name}.svg`), hero(t, contributions));
  writeFileSync(join(OUT, `languages-${name}.svg`), languages(t, langData));
  for (const p of PROJECTS) writeFileSync(join(OUT, `${p.id}-${name}.svg`), card(t, p));
  n += 2 + PROJECTS.length;
}
console.log(`wrote ${n} files to assets/`);
