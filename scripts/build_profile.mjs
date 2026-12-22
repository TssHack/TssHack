// Renders every SVG in assets/ (dark + light) for the profile README.
//
//   node scripts/build_profile.mjs
//
// Inputs:  data/contributions.json  (written by fetch_contributions.py)
//          scripts/media/           (Debian swirl, Tux, project screenshots)
//          data/languages.json      (refreshed here from the public GitHub API,
//                                    the cached copy is used when offline)
// No dependencies, Node 18+.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "assets");
const USER = process.env.GH_USERNAME || "TssHack";
mkdirSync(OUT, { recursive: true });

// ───────────────────────────── profile data ─────────────────────────────

const PROFILE = {
  user: "ehsan",
  host: "debian",
  name: "Ehsan Fazli",
  rows: [
    ["OS", "Debian GNU/Linux"],
    ["Role", "Full-stack Developer"],
    ["Work", "Arka Systems"],
    ["Location", "Tabriz, Iran"],
    ["Languages", "JavaScript, TypeScript, Python, Dart"],
    ["Also", "Rust, Swift, Kotlin, Go, C++"],
    ["Web", "React, Next.js, Tailwind CSS"],
    ["Mobile", "Flutter, React Native, SwiftUI"],
    ["Linux", "GTK 4, libadwaita, GNOME Shell"],
    ["Hardware", "ESP32, Raspberry Pi"],
    ["Website", "ehsanfazli.ir"],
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
    bg: "#1d1d20", bar: "#2b2b30", line: "#3c3c42", text: "#e6e6ea", muted: "#9a9aa3",
    key: "#ff6f9c", logo: "#e2185f", user: "#5fd68a", path: "#6cb6ff", btn: "#45454c", btnx: "#d0d0d6",
    heat: ["#2a2a2f", "#521730", "#86123f", "#c00f4e", "#ff4d88"],
    track: "#2a2a2f",
  },
  light: {
    bg: "#ffffff", bar: "#f0f0f2", line: "#d4d4da", text: "#24242a", muted: "#63636c",
    key: "#b80746", logo: "#d70a53", user: "#1a7f37", path: "#0b62c4", btn: "#dcdce1", btnx: "#4a4a52",
    heat: ["#ececf0", "#f8c9d8", "#ef8fae", "#de4079", "#b80746"],
    track: "#ececf0",
  },
};

const MONO = "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, 'DejaVu Sans Mono', 'Liberation Mono', monospace";
const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Cantarell, Helvetica, Arial, sans-serif";
const CW = 9; // advance of one 15px monospace glyph

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const ascii = (s) => /^[\x20-\x7e]*$/.test(s);
// Monospace text pinned to the 9px grid so it lines up in every fallback font.
const mono = (x, y, s, cls = "", cw = CW) => {
  const len = ascii(s) && s.length > 1 ? ` textLength="${+(s.length * cw).toFixed(1)}"` : "";
  return `<text${cls ? ` class="${cls}"` : ""} x="${x}" y="${y}"${len} xml:space="preserve">${esc(s)}</text>`;
};

// A GNOME-style terminal window: flat header bar, centred title, round close button.
function windowFrame(w, h, title, t) {
  const cx = w - 26;
  return `  <clipPath id="w"><rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="12"/></clipPath>
  <g clip-path="url(#w)">
    <rect width="${w}" height="${h}" fill="${t.bg}"/>
    <rect width="${w}" height="40" fill="${t.bar}"/>
    <rect y="39" width="${w}" height="1" fill="${t.line}"/>
  </g>
  <rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="12" fill="none" stroke="${t.line}"/>
  <rect x="16" y="10" width="20" height="20" rx="6" fill="${t.btn}"/>
  <path d="M26 15v10M21 20h10" stroke="${t.btnx}" stroke-width="1.6" stroke-linecap="round"/>
  <circle cx="${cx}" cy="20" r="10" fill="${t.btn}"/>
  <path d="M${cx - 3.5} 16.5l7 7M${cx + 3.5} 16.5l-7 7" stroke="${t.btnx}" stroke-width="1.6" stroke-linecap="round"/>
  <text class="title" x="${w / 2}" y="25" text-anchor="middle">${esc(title)}</text>`;
}

// "ehsan@debian:~$ " in Debian's default bash colours. Returns [svg, x after prompt].
function prompt(x, y) {
  const uh = `${PROFILE.user}@${PROFILE.host}`;
  const svg =
    mono(x, y, uh, "u") +
    mono(x + uh.length * CW, y, ":", "") +
    mono(x + (uh.length + 1) * CW, y, "~", "pa") +
    mono(x + (uh.length + 2) * CW, y, "$", "");
  return [svg, x + (uh.length + 4) * CW];
}

function baseStyle(t) {
  return `    text { font: 15px ${MONO}; fill: ${t.text}; }
    .k { fill: ${t.key}; font-weight: 600; }
    .m { fill: ${t.muted}; }
    .u { fill: ${t.user}; font-weight: 600; }
    .pa { fill: ${t.path}; font-weight: 600; }
    .title { font: 600 13px ${SANS}; fill: ${t.muted}; }
    .cursor { animation: blink 1.1s steps(1) infinite; }
    @keyframes blink { 50% { opacity: 0; } }`;
}

// ───────────────────────────────── hero ─────────────────────────────────

const MEDIA = join(ROOT, "scripts", "media");
const SWIRL = readFileSync(join(MEDIA, "debian-swirl.txt"), "utf8").trim(); // 87 x 108.4 units
const TUX = readFileSync(join(MEDIA, "tux.svg"), "utf8").trim().replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");

// Debian-red desktop wallpaper with a large, faint swirl. Same in both themes.
function wallpaper(W, H, swirlTransform) {
  return `<defs>
    <linearGradient id="wp" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#2b0412"/><stop offset=".55" stop-color="#a80a41"/><stop offset="1" stop-color="#e8205f"/></linearGradient>
    <radialGradient id="glow" cx=".78" cy=".55" r=".6"><stop stop-color="#ff5c8a" stop-opacity=".55"/><stop offset="1" stop-color="#ff5c8a" stop-opacity="0"/></radialGradient>
    <pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.1" fill="#fff" fill-opacity=".10"/></pattern>
    <clipPath id="frame"><rect width="${W}" height="${H}" rx="16"/></clipPath>
    <filter id="sh" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="14" stdDeviation="16" flood-color="#000" flood-opacity=".5"/></filter>
  </defs>
  <g clip-path="url(#frame)">
    <rect width="${W}" height="${H}" fill="url(#wp)"/>
    <rect width="${W}" height="${H}" fill="url(#glow)"/>
    <rect width="${W}" height="${H}" fill="url(#dots)"/>
    <path class="spin" d="${SWIRL}" transform="${swirlTransform}" fill="#fff" fill-opacity=".10"/>
  </g>`;
}

function tux(x, y, h) {
  const w = (h * 216) / 256;
  return `<ellipse cx="${x + w / 2}" cy="${y + h - 3}" rx="${w * 0.42}" ry="${h * 0.045}" fill="#000" fill-opacity=".35"/>
  <g class="bob"><svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 216 256">${TUX}</svg></g>`;
}

function hero(t) {
  const W = 840, H = 530, cw = 8.4;
  const wx = 28, wy = 56, ww = 704, wh = 440;
  const logo = readFileSync(join(ROOT, "scripts", "debian-logo.txt"), "utf8").replace(/\r/g, "").split("\n").filter((l) => l.trim());
  const uh = `${PROFILE.user}@${PROFILE.host}`;
  const m = (x, y, s, cls) => mono(x, y, s, cls, cw);
  const promptAt = (x, y) =>
    m(x, y, uh, "u") + m(x + uh.length * cw, y, ":", "") + m(x + (uh.length + 1) * cw, y, "~", "pa") + m(x + (uh.length + 2) * cw, y, "$", "");
  const cmd = "fastfetch";
  const cmdX = 22 + (uh.length + 4) * cw;
  const cmdW = Math.ceil(cmd.length * cw) + 4;

  const logoSvg = logo
    .map((line, i) => {
      const lead = line.length - line.trimStart().length;
      return `<g class="in" style="animation-delay:${(0.9 + i * 0.03).toFixed(2)}s">${m(22 + lead * cw, 106 + i * 16, line.trim(), "lg")}</g>`;
    })
    .join("\n    ");

  const ix = 270, vx = 364;
  let info = `<g class="in" style="animation-delay:1.10s">${m(ix, 106, PROFILE.user, "k")}${m(ix + PROFILE.user.length * cw, 106, "@", "m")}${m(ix + (PROFILE.user.length + 1) * cw, 106, PROFILE.host, "k")}</g>
    <line class="in" style="animation-delay:1.14s" x1="${ix}" x2="${ix + uh.length * cw}" y1="117" y2="117" stroke="${t.line}" stroke-width="1.5"/>`;
  PROFILE.rows.forEach(([k, v], i) => {
    const y = 142 + i * 22;
    info += `\n    <g class="in" style="animation-delay:${(1.2 + i * 0.07).toFixed(2)}s">${m(ix, y, k, "k")}${m(vx, y, v)}</g>`;
  });
  const sw = ["#d70a53", "#f5793a", "#f3c13a", "#3fbf6f", "#35b8c9", "#3f86e8", "#9b7df0", t.muted];
  const blocks = sw.map((c, i) => `<rect x="${ix + i * 26}" y="378" width="20" height="12" rx="3" fill="${c}"/>`).join("");
  const desc = PROFILE.rows.map(([k, v]) => `${k}: ${v}`).join("; ");
  const cx = ww - 26;

  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t d">
  <title id="t">${esc(PROFILE.name)}, Full-stack Developer</title>
  <desc id="d">A Debian desktop: a terminal running fastfetch next to the Debian swirl, with Tux standing beside it. ${esc(desc)}.</desc>
  <style>
    text { font: 14px ${MONO}; fill: ${t.text}; }
    .k { fill: ${t.key}; font-weight: 600; }
    .m { fill: ${t.muted}; }
    .u { fill: ${t.user}; font-weight: 600; }
    .pa { fill: ${t.path}; font-weight: 600; }
    .lg { fill: ${t.logo}; font-weight: 700; }
    .title { font: 600 13px ${SANS}; fill: ${t.muted}; }
    .bar { font: 600 12.5px ${SANS}; fill: #fff; }
    .say { font: 600 12px ${MONO}; fill: #2b0412; }
    .in { animation: in .35s ease-out both; }
    .cover { animation: type .8s steps(${cmd.length}) .2s both; }
    .cursor { animation: blink 1.1s steps(1) infinite; }
    .bob { animation: bob 3.2s ease-in-out infinite; }
    .pop { animation: pop .4s cubic-bezier(.2,1.4,.4,1) 2.4s both; transform-box: fill-box; transform-origin: 30% 100%; }
    .spin { animation: breathe 9s ease-in-out infinite; }
    @keyframes in { from { opacity: 0; transform: translateY(4px); } }
    @keyframes type { from { transform: translateX(0); } to { transform: translateX(${cmdW}px); } }
    @keyframes blink { 50% { opacity: 0; } }
    @keyframes bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }
    @keyframes pop { from { opacity: 0; transform: scale(.4); } }
    @keyframes breathe { 0%, 100% { fill-opacity: .07; } 50% { fill-opacity: .15; } }
    @media (prefers-reduced-motion: reduce) { .in, .cover, .cursor, .bob, .pop, .spin { animation: none; } }
  </style>
  ${wallpaper(W, H, "translate(455 34) scale(4.55)")}
  <g clip-path="url(#frame)">
    <rect width="${W}" height="30" fill="#000" fill-opacity=".42"/>
    <text class="bar" x="16" y="19.5">Activities</text>
    <path d="${SWIRL}" transform="translate(385 7.5) scale(.14)" fill="#fff"/>
    <text class="bar" x="402" y="19.5">debian</text>
    <g fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"><path d="M757 13.5a9 9 0 0 1 12 0M760 17a5 5 0 0 1 6 0"/><circle cx="763" cy="20.3" r=".9" fill="#fff"/><path d="M781 12.5v6M785 10v11M789 13.5v4"/><rect x="800" y="10.5" width="20" height="10" rx="2.5"/><path d="M822.5 13.5v4"/></g>
    <rect x="802.5" y="13" width="11" height="5" rx="1" fill="#fff"/>
  </g>
  <g transform="translate(${wx} ${wy})">
    <rect width="${ww}" height="${wh}" rx="12" fill="${t.bg}" filter="url(#sh)"/>
    <path d="M0 12a12 12 0 0 1 12-12h${ww - 24}a12 12 0 0 1 12 12v26H0z" fill="${t.bar}"/>
    <rect y="38" width="${ww}" height="1" fill="${t.line}"/>
    <rect x=".5" y=".5" width="${ww - 1}" height="${wh - 1}" rx="12" fill="none" stroke="${t.line}"/>
    <rect x="14" y="9" width="20" height="20" rx="6" fill="${t.btn}"/>
    <path d="M24 14v10M19 19h10" stroke="${t.btnx}" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="${cx}" cy="19" r="10" fill="${t.btn}"/>
    <path d="M${cx - 3.5} 15.5l7 7M${cx + 3.5} 15.5l-7 7" stroke="${t.btnx}" stroke-width="1.6" stroke-linecap="round"/>
    <text class="title" x="${ww / 2}" y="24" text-anchor="middle">${esc(uh)}: ~</text>
    ${promptAt(22, 70)}
    ${m(cmdX, 70, cmd)}
    <rect class="cover" x="${cmdX - 2}" y="55" width="${cmdW}" height="21" fill="${t.bg}" style="transform:translateX(${cmdW}px)"/>
    ${logoSvg}
    ${info}
    <g class="in" style="animation-delay:2.05s">${blocks}</g>
    ${promptAt(22, 416)}
    <rect class="cursor" x="${cmdX}" y="403" width="8.4" height="17" fill="${t.text}"/>
  </g>
  ${tux(704, 356, 150)}
  <g class="pop"><path d="M752 304h70a9 9 0 0 1 9 9v12a9 9 0 0 1-9 9h-44l-10 12 1-12h-17a9 9 0 0 1-9-9v-12a9 9 0 0 1 9-9z" fill="#fff"/>
  <text class="say" x="787" y="323.5" text-anchor="middle">apt moo</text></g>
</svg>
`;
}

// ──────────────────────────────── footer ────────────────────────────────

function footer(t) {
  const W = 840, H = 130;
  const [p, cmdX] = prompt(150, 58);
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t">
  <title id="t">Thanks for stopping by. Tux waves from a Debian-red banner.</title>
  <style>
    text { font: 15px ${MONO}; fill: #fff; }
    .u { fill: #9dffc0; font-weight: 600; } .pa { fill: #a9d4ff; font-weight: 600; }
    .o { fill: #ffd3e1; }
    .cursor { animation: blink 1.1s steps(1) infinite; }
    .bob { animation: bob 3.2s ease-in-out infinite; }
    .spin { animation: breathe 9s ease-in-out infinite; }
    @keyframes blink { 50% { opacity: 0; } }
    @keyframes bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
    @keyframes breathe { 0%, 100% { fill-opacity: .08; } 50% { fill-opacity: .16; } }
    @media (prefers-reduced-motion: reduce) { .cursor, .bob, .spin { animation: none; } }
  </style>
  ${wallpaper(W, H, "translate(640 -60) scale(2.6)")}
  ${tux(36, 14, 104)}
  ${p}
  ${mono(cmdX, 58, 'echo "Thanks for stopping by"')}
  ${mono(150, 84, "Thanks for stopping by", "o")}
  <rect class="cursor" x="${150 + 23 * CW}" y="70" width="9" height="18" fill="#fff"/>
</svg>
`;
}

// ─────────────────────────────── activity ───────────────────────────────

function activityStats(days) {
  const total = days.reduce((a, d) => a + d.count, 0);
  let longest = 0, run = 0;
  for (const d of days) { run = d.count > 0 ? run + 1 : 0; longest = Math.max(longest, run); }
  let i = days.length - 1, current = 0;
  if (i >= 0 && days[i].count === 0) i--; // today may simply not be over yet
  for (; i >= 0 && days[i].count > 0; i--) current++;
  const best = days.reduce((a, d) => (d.count > a.count ? d : a), days[0]);
  const active = days.filter((d) => d.count > 0).length;
  return { total, longest, current, best, active };
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const utc = (s) => new Date(s + "T00:00:00Z");
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;

function activity(t, data) {
  const W = 840, H = 300;
  const days = data.days;
  const s = activityStats(days);
  const X0 = 68, Y0 = 120, STEP = 14;
  const firstDow = utc(days[0].date).getUTCDay();

  const cols = new Map();
  const months = [];
  let lastMonth = -1, lastLabelCol = -9;
  days.forEach((d, i) => {
    const col = Math.floor((i + firstDow) / 7);
    const row = (i + firstDow) % 7;
    if (!cols.has(col)) cols.set(col, []);
    cols.get(col).push(`<rect class="l${d.level}" x="${X0 + col * STEP}" y="${Y0 + row * STEP}" width="11" height="11" rx="2.5"/>`);
    const m = utc(d.date).getUTCMonth();
    if (m !== lastMonth) {
      if (lastMonth !== -1 && col - lastLabelCol >= 3 && (row === 0 ? col : col + 1) < 52) {
        const c = row === 0 ? col : col + 1;
        months.push(`<text x="${X0 + c * STEP}" y="111">${MONTHS[m]}</text>`);
        lastLabelCol = c;
      }
      lastMonth = m;
    }
  });
  const grid = [...cols.entries()]
    .map(([c, cells]) => `<g class="in" style="animation-delay:${(0.2 + c * 0.012).toFixed(2)}s">${cells.join("")}</g>`)
    .join("\n  ");

  const bd = utc(s.best.date);
  const bestTxt = `${s.best.count} on ${MONTHS[bd.getUTCMonth()]} ${bd.getUTCDate()}, ${bd.getUTCFullYear()}`;
  const statLine = `current streak ${plural(s.current, "day")} · longest ${plural(s.longest, "day")} · best day ${bestTxt} · ${plural(s.active, "active day")}`;
  const lx = W - 30 - 30 - 5 * STEP - 8;
  const legend =
    `<text x="${lx - 8}" y="251" text-anchor="end">Less</text>` +
    [0, 1, 2, 3, 4].map((l) => `<rect class="l${l}" x="${lx + l * STEP}" y="241" width="11" height="11" rx="2.5"/>`).join("") +
    `<text x="${lx + 5 * STEP + 6}" y="251">More</text>`;
  const [p, cmdX] = prompt(28, 76);
  const totalTxt = s.total.toLocaleString("en-US");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t d">
  <title id="t">${totalTxt} contributions in the last year</title>
  <desc id="d">${esc(statLine)}</desc>
  <style>
${baseStyle(t)}
    .s { font-size: 12px; fill: ${t.muted}; }
    .s text, text.s { font-size: 12px; fill: ${t.muted}; }
    .l0 { fill: ${t.heat[0]}; } .l1 { fill: ${t.heat[1]}; } .l2 { fill: ${t.heat[2]}; } .l3 { fill: ${t.heat[3]}; } .l4 { fill: ${t.heat[4]}; }
    .in { animation: in .4s ease-out both; }
    @keyframes in { from { opacity: 0; transform: translateY(6px); } }
    @media (prefers-reduced-motion: reduce) { .in, .cursor { animation: none; } }
  </style>
${windowFrame(W, H, `${PROFILE.user}@${PROFILE.host}: ~/contributions`, t)}
  ${p}
  ${mono(cmdX, 76, "./contributions.sh --last-year")}
  <g class="s">${months.join("")}
  <text x="28" y="${Y0 + STEP + 10}">Mon</text><text x="28" y="${Y0 + 3 * STEP + 10}">Wed</text><text x="28" y="${Y0 + 5 * STEP + 10}">Fri</text>
  ${legend}</g>
  ${grid}
  <text x="28" y="252"><tspan class="k">${totalTxt}</tspan> contributions in the last year</text>
  <text class="s" x="28" y="276">${esc(statLine)}</text>
</svg>
`;
}

// ────────────────────────────── languages ───────────────────────────────

function languages(t, data) {
  const W = 840;
  const top = data.languages.slice(0, 8);
  const rest = data.languages.slice(8).map((l) => l.name);
  const max = top[0].repos;
  const ROW = 28, Y0 = 118, BX = 168, BW = 560;
  const H = Y0 + top.length * ROW + 66;
  const [p, cmdX] = prompt(28, 76);

  const rows = top
    .map((l, i) => {
      const y = Y0 + i * ROW;
      const w = Math.max(6, Math.round((l.repos / max) * BW));
      const c = LANG_COLOR[l.name] || t.muted;
      const d = (0.25 + i * 0.08).toFixed(2);
      return `<circle cx="34" cy="${y - 5}" r="5" fill="${c}"/>${mono(48, y, l.name)}
  <rect x="${BX}" y="${y - 12}" width="${BW}" height="12" rx="6" fill="${t.track}"/>
  <rect class="bar" style="animation-delay:${d}s" x="${BX}" y="${y - 12}" width="${w}" height="12" rx="6" fill="${c}"/>
  <text class="m" x="${W - 30}" y="${y}" text-anchor="end">${plural(l.repos, "repo")}</text>`;
    })
    .join("\n  ");

  const fy = Y0 + top.length * ROW + 14;
  const also = rest.length ? `also: ${rest.join(", ")}` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t d">
  <title id="t">Languages across ${data.counted} public repositories</title>
  <desc id="d">${esc(data.languages.map((l) => `${l.name}: ${l.repos}`).join("; "))}</desc>
  <style>
${baseStyle(t)}
    .s { font-size: 12px; fill: ${t.muted}; }
    .bar { transform-box: fill-box; transform-origin: left center; animation: grow .7s cubic-bezier(.2,.7,.2,1) both; }
    @keyframes grow { from { transform: scaleX(0); } }
    @media (prefers-reduced-motion: reduce) { .bar, .cursor { animation: none; } }
  </style>
${windowFrame(W, H, `${PROFILE.user}@${PROFILE.host}: ~/repos`, t)}
  ${p}
  ${mono(cmdX, 76, "./languages.sh --by-repo")}
  ${rows}
  <text class="s" x="28" y="${fy}">Primary language of ${data.counted} public, non-fork repositories.</text>
  <text class="s" x="28" y="${fy + 20}">${esc(also)}</text>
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
    .shot { transform-box: fill-box; transform-origin: 50% 40%; animation: drift 16s ease-in-out infinite alternate; }
    @keyframes drift { to { transform: scale(1.07); } }
    @media (prefers-reduced-motion: reduce) { .shot { animation: none; } }
  </style>
  <defs>
    <clipPath id="c"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12"/></clipPath>
    <clipPath id="i"><rect width="${W}" height="${IH}"/></clipPath>
    <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient>
    <linearGradient id="rule" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#d70a53"/><stop offset="1" stop-color="#ff5c8a"/></linearGradient>
  </defs>
  <g clip-path="url(#c)">
    <rect width="${W}" height="${H}" fill="${t.bg}"/>
    <g clip-path="url(#i)"><image class="shot" width="${W}" height="${IH}" preserveAspectRatio="xMidYMid slice" href="data:image/jpeg;base64,${img}"/></g>
    <rect width="${W}" height="${IH}" fill="url(#fade)"/>
    <rect y="${IH}" width="${W}" height="3" fill="url(#rule)"/>
  </g>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12" fill="none" stroke="${t.line}"/>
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

for (const [name, t] of Object.entries(THEMES)) {
  writeFileSync(join(OUT, `hero-${name}.svg`), hero(t));
  writeFileSync(join(OUT, `activity-${name}.svg`), activity(t, contributions));
  writeFileSync(join(OUT, `languages-${name}.svg`), languages(t, langData));
  writeFileSync(join(OUT, `footer-${name}.svg`), footer(t));
  for (const p of PROJECTS) writeFileSync(join(OUT, `${p.id}-${name}.svg`), card(t, p));
}
console.log(`wrote ${Object.keys(THEMES).length * (4 + PROJECTS.length)} files to assets/`);
