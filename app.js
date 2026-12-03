/* v2.8.2 (2026-12-03): 관제탑 접속 통계를 설정 › «앱 · 계정» 칸으로 옮김(관제탑 주인에게만 보임), 떠 있는 단추 숨김(data-menu) */
// 말씀암송 선포구절 — 화면과 동작
import * as B from "./backend.js";
import { applyLang, isAr, langMode, LANGS, AD, LAYOUTS, layoutMode, isBi, rtlNow } from "./i18n.js";

const $app = document.getElementById("app");
const VERSION = "2.8.2";
const VERSION_DATE = "2026.12.03";
const VOLS = ["1", "2", "3"];
const VOL_NAME = { "1": "제1권", "2": "제2권", "3": "제3권 · 성벽기도" };
const VOL_SHORT = { "1": "1권", "2": "2권", "3": "3권" };
// 올려 둔 본문에 남아 있는 '주니어' 이름을 화면에서는 'n단계 · 제n권'으로 (본문 파일을 다시 올리지 않아도 됨)
const fixName = (s) => String(s || "")
  .replace(/^(?:주니어|말씀 선포)\s*(\d+)\s*단계$/, "$1단계").replace(/^Junior\s*Step\s*(\d+)$/i, "$1단계")
  .replace(/^(?:주니어|말씀 선포)\s*(\d+)권?/, "제$1권").replace(/주니어\s*/g, "").replace(/Junior\s*/gi, "");
// 소제목 숫자 빼기 (예전에 올린 본문: "성막 · 1. 문" → "성막 · 문")
const fixGroup = (g) => g ? String(g).replace(/·\s*\d+\.\s*/, "· ") : g;
const VOL_COVER = {
  "1": "linear-gradient(180deg,#E6F0EB 0 48%,#BFD6CB 48% 62%,#86B09E 62% 76%,#4A876F 76% 88%,#1E3932 88%)",
  "2": "linear-gradient(180deg,#DCE8E3 0 44%,#B9CEC5 44% 60%,#7FA898 60% 74%,#006241 74% 88%,#16302A 88%)",
  "3": "linear-gradient(180deg,#E3EEE9 0 40%,#C3D8CE 40% 56%,#8DB4A3 56% 70%,#4F8A73 70% 84%,#1E3932 84%)"
};
const VOL_TAB = { "1": "#2F5D4E", "2": "#1F4A44", "3": "#16302A" };
// 책자 표지 그대로 (능선 다섯 겹 · 문장 · 제목 · 권 표시) — 책자 표지 파일과 같은 식으로 그림
const RIDGE = {
  "1": [[0.0209, 0.0623, 0.1848, 2.0199, 2.0221, 4.367], [0.0208, 0.0544, 0.1524, 2.0777, 1.0558, 3.9803], [0.0281, 0.0676, 0.1708, 2.1265, 2.7312, 0.9083], [0.0251, 0.0519, 0.1433, 6.1787, 2.1441, 6.166], [0.0231, 0.0704, 0.1702, 1.1257, 4.4912, 1.6302]],
  "2": [[0.0287, 0.0469, 0.1977, 1.5001, 2.9279, 5.6559], [0.0184, 0.0603, 0.1329, 6.0553, 6.2073, 1.0817], [0.0142, 0.0589, 0.1615, 4.8844, 2.1593, 3.7176], [0.0149, 0.0485, 0.1263, 3.4385, 3.5455, 3.8871], [0.0288, 0.0523, 0.1474, 2.9173, 5.9598, 1.9366]],
  "3": [[0.02, 0.0518, 0.1928, 3.0511, 0.5484, 4.7247], [0.0134, 0.0481, 0.1259, 3.9577, 5.308, 3.8505], [0.016, 0.0738, 0.1897, 2.0673, 1.7247, 4.2447], [0.0295, 0.0765, 0.1901, 4.5096, 1.4351, 3.8615], [0.0197, 0.0655, 0.159, 1.2982, 5.6566, 0.226]]
};
const RIDGE_C = { "1": "#00704A", "2": "#006241", "3": "#1E3932" };
const ridgePaths = {};
function ridgeOf(vol) {
  if (ridgePaths[vol]) return ridgePaths[vol];
  const W = 154, H = 216, cols = ["#BFD6CB", "#86B09E", "#4A876F", RIDGE_C[vol] || "#00704A", "#1E3932"];
  return (ridgePaths[vol] = (RIDGE[vol] || RIDGE["1"]).map((p, i) => {
    const base = H * (0.56 + 0.1 * i), amp = H * (0.2 - 0.035 * i), pts = [];
    for (let j = 0; j <= 60; j++) {
      const x = W * j / 60;
      const y = base - amp * (0.55 + 0.3 * Math.sin(x * p[0] + p[3]) + 0.12 * Math.sin(x * p[1] + p[4]) + 0.04 * Math.sin(x * p[2] + p[5]));
      pts.push(x.toFixed(1) + "," + y.toFixed(1));
    }
    return `<path d="M${pts.join(" L")} L${W},${H} L0,${H} Z" fill="${cols[i]}"/>`;
  }).join(""));
}
let coverSeq = 0;
// 표지 한 장 (SVG 하나라 크기를 바꿔도 모양이 그대로). 559 × 793 = 책자 앞표지 148 × 210mm 비율
function coverSvg(vol) {
  const id = "cvsky" + (++coverSeq);
  // 2.7.2: 오른쪽→왼쪽 화면에서도 표지 글자 자리는 그대로(direction=ltr) · 아랍어 화면이면 아랍어 제목
  const arT = isAr() && rtlNow();
  const t1 = arT ? "آيات للحفظ" : "말씀암송", t2 = arT ? "والإعلان" : "선포구절", badge = arT ? "الجزء " + AD(vol) : `제${esc(vol)}권`;
  const fam = arT ? "'Amiri', serif" : "'AmsongCover', 'MaruBuri', sans-serif";
  return `<svg class="cvsvg" viewBox="0 0 559 793" preserveAspectRatio="xMidYMid slice" aria-hidden="true" direction="ltr" data-noi18n>
    <rect width="559" height="793" fill="#E9EFEA"/>
    <image href="img/cover${esc(vol)}.jpg" x="0" y="0" width="559" height="793" preserveAspectRatio="xMidYMax slice"/>
    <image href="icons/crest.png" x="42" y="42" width="49" height="50"/>
    <g font-family="${fam}" font-weight="700" fill="#1E3932" text-anchor="end">
      <text x="517" y="185" font-size="${arT ? 52 : 48}" letter-spacing="${arT ? 0 : -1.4}">${t1}</text>
      <text x="517" y="${arT ? 245 : 238}" font-size="${arT ? 52 : 48}" letter-spacing="${arT ? 0 : -1.4}">${t2}</text>
    </g>
    <rect x="${arT ? 437 : 447}" y="259" width="${arT ? 80 : 70}" height="25" rx="2" fill="#00704A"/>
    <text x="${arT ? 477 : 482}" y="277" font-family="${fam}" font-weight="700" font-size="15" fill="#FFFFFF" text-anchor="middle">${badge}</text>
  </svg>`;
}
// 진도 동그라미
function ringSvg(pct) {
  const r = 18, c = 2 * Math.PI * r, d = Math.max(pct ? 1.5 : 0, c * pct / 100);
  return `<svg class="ring" viewBox="0 0 42 42" aria-hidden="true"><circle cx="21" cy="21" r="${r}" fill="none" class="ring-bg" stroke-width="3"/>
    ${pct ? `<circle cx="21" cy="21" r="${r}" fill="none" class="ring-on" stroke-width="3" stroke-dasharray="${d.toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 21 21)" stroke-linecap="round"/>` : ""}
    <text x="21" y="25" text-anchor="middle" class="ring-t">${pct}%</text></svg>`;
}
const MODES = [
  { id: "read", label: "읽기" },
  { id: "hide", label: "가리기" },
  { id: "say", label: "선포" },
  { id: "rec", label: "녹음 채점" }
];
const modesNow = () => isAr() ? MODES.filter((m) => m.id !== "rec") : MODES;   // 아랍어 화면에서는 녹음 채점 숨김(나중에)
const MODE_TAB = { read: "#2F5D4E", hide: "#28554A", say: "#1F4A44", rec: "#16302A" };
const MARKS = ["miss", "skip", "hes"];
// 가리는 방법 (고른 방법은 기기에 기억)
const HIDES = [["first", "낱말 첫 글자"], ["verse", "절 첫 글자"], ["all", "모두 가리기"], ["weak", "자주 틀린 곳만"]];
const hideNow = () => { const h = pref("hide", "first"); return HIDES.some((x) => x[0] === h) ? h : "first"; };
// 형광펜 · 밑줄 색 (겹쳐 쓸 수 있음: 한 낱말에 형광펜 하나 + 밑줄 하나)
const HL = [["y", "노랑"], ["g", "연두"], ["b", "하늘"], ["p", "분홍"], ["o", "주황"]];
const UL = [["r", "빨강"], ["b", "파랑"], ["g", "초록"], ["k", "검정"]];
const MARK_LABEL = { miss: "틀림", skip: "빠뜨림", hes: "머뭇거림" };

// ───────── 상태
const S = {
  user: null, allow: null, admin: false, userDoc: {},
  books: {}, stages: {}, marks: {}, weak: null,
  view: {}, cleanup: null
};

// ───────── 작은 도구
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const refHtml = (r) => esc(r).replace(/Ⓐ/g, '<span class="jang" title="전장">Ⓐ</span>');
const pref = (k, d) => { try { return localStorage.getItem("amsong." + k) ?? d; } catch (e) { return d; } };
const setPref = (k, v) => { try { localStorage.setItem("amsong." + k, v); } catch (e) {} };
const ICON = {
  back: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>', menu: '<path d="M4 6h16M4 12h16M4 18h10"/>',
  check: '<path d="M5 12l4 4 10-10"/>', gear: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
  screen: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M21.5 20a6.5 6.5 0 0 0-4-6"/>',
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  pen: '<path d="M4 20l4.5-1L19 8.5 15.5 5 5 15.5z"/><path d="M13.5 7l3.5 3.5"/>',
  eraser: '<path d="M8 20h12"/><path d="M4.5 15.5l9-9 5 5-8.5 8.5H8.5z"/><path d="M9.5 10.5l5 5"/>',
  note: '<path d="M5 4h14v11l-5 5H5z"/><path d="M14 20v-5h5"/><path d="M8.5 9h7M8.5 12.5h4"/>',
  trash: '<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  zoom: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5M11 8.5v5M8.5 11h5"/>',
  refresh: '<path d="M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  head: '<path d="M4 18v-5a8 8 0 0 1 16 0v5"/><path d="M20 19a2 2 0 0 1-2 2h-1v-6h3zM4 19a2 2 0 0 0 2 2h1v-6H4z"/>',
  play: '<path d="M8 5.5v13l11-6.5z"/>', pause: '<rect x="6.5" y="5" width="4" height="14" rx="1"/><rect x="13.5" y="5" width="4" height="14" rx="1"/>',
  prev: '<path d="M18 6l-8 6 8 6zM6 6v12"/>', skip: '<path d="M6 6l8 6-8 6zM18 6v12"/>',
  rep1: '<path d="M17 2l3 3-3 3"/><path d="M4 11V9a4 4 0 0 1 4-4h12"/><path d="M7 22l-3-3 3-3"/><path d="M20 13v2a4 4 0 0 1-4 4H4"/><path d="M11 10h1v4"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
  chevd: '<path d="M6 9l6 6 6-6"/>', chevu: '<path d="M6 15l6-6 6 6"/>', chevr: '<path d="M9 6l6 6-6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', dots: '<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20.5 20.5l-4.3-4.3"/>',
  inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5h13L22 12v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6z"/>',
  chart: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
  logs: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
  wave: '<path d="M3 12h1M7 8v8M11 5v14M15 8v8M19 10v4"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M17 8l-5-5-5 5M12 3v12"/>',
  usersplus: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M19 8v6M16 11h6"/>',
  tag: '<path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.2"/>',
  dl: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5M12 15V3"/>',
  filter: '<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
  type: '<path d="M4 7V5h16v2M9 19h6M12 5v14"/>', star: '<path d="M12 3l2.6 5.5 6 .8-4.4 4.2 1.1 6L12 16.6 6.7 19.5l1.1-6L3.4 9.3l6-.8z"/>',
  book: '<path d="M2 5h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H2zM22 5h-7a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h8z"/>',
  gauge: '<path d="M12 14l4-4"/><path d="M3.3 19a10 10 0 1 1 17.4 0"/>', phone: '<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>', sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>'
};
const DIR_ICONS = new Set(["back", "next", "prev", "skip", "chevr"]);   // 오른쪽→왼쪽 화면에서 좌우를 뒤집는 아이콘
const icon = (n, cls = "i") => `<svg class="${cls}${DIR_ICONS.has(n) ? " dir" : ""}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[n]}</svg>`;

function toast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg; t.classList.add("on");
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("on"), 2200);
}

// 화면 모드: 책상(바탕) · 종이 · 글자 색을 함께 바꿈. 기기마다 따로 기억
const THEMES = [
  { id: "cream", label: "크림 북", desc: "밝은 책상 · 밝은 종이", desk: "#EFE8D9", paper: "#FBF8F1", ink: "#1E3932" },
  { id: "dark", label: "초록 책상", desc: "어두운 초록 바탕 · 밝은 종이", desk: "#132A24", paper: "#F4EEE2", ink: "#1E3932" },
  { id: "night", label: "밤 읽기", desc: "바탕도 종이도 어둡게 · 글자는 밝게", desk: "#0C1311", paper: "#1B2420", ink: "#E8E2D2" },
  { id: "warm", label: "따뜻한 종이", desc: "누런 종이 · 갈색 글자 · 눈이 편하게", desk: "#E3D5B8", paper: "#F3E7CE", ink: "#3E3122" },
  { id: "contrast", label: "선명하게", desc: "흰 종이 · 검은 굵은 글자", desk: "#E6E8E6", paper: "#FFFFFF", ink: "#000000" },
  { id: "auto", label: "기기 설정 따라", desc: "낮에는 크림 북, 밤(어두운 모드)에는 밤 읽기", desk: "#EFE8D9", paper: "#1B2420", ink: "#E8E2D2" },
];
// 본문 글자 크기: 책자 그대로(1)가 가장 크고 기본. 예전에 '크게'를 골랐던 기기도 책자 그대로로
const SIZES = [["1", "책자 그대로"], ["0.92", "조금 작게"], ["0.85", "작게"], ["0.78", "더 작게"], ["0.7", "아주 작게"]];
const sizeNow = () => { const v = pref("size", "1"); return SIZES.some((x) => x[0] === v) ? v : (Number(v) > 1 ? "1" : v === "0.9" ? "0.92" : "1"); };
const THEME_BAR = { cream: "#EFE8D9", dark: "#132A24", night: "#0C1311", warm: "#E3D5B8", contrast: "#E6E8E6" };
function applyTheme() {
  let t = pref("theme", "cream");
  if (t === "auto") t = matchMedia("(prefers-color-scheme: dark)").matches ? "night" : "cream";
  if (!THEME_BAR[t]) t = "cream";
  document.documentElement.setAttribute("data-theme", t);
  document.getElementById("themeColor").setAttribute("content", THEME_BAR[t]);
  document.documentElement.style.setProperty("--fs-scale", sizeNow());
  document.documentElement.classList.toggle("stars", pref("stars", "on") !== "off");
}
const curTheme = () => document.documentElement.getAttribute("data-theme");
// 별빛 배경: 반짝이는 별 + 가끔 떨어지는 별똥별 (교사 선교사 로그인 하늘과 같은 방식, 더 잔잔하게)
// 한 번만 만들어 두고 화면을 바꿔도 그대로 — 움직임은 투명도·위치만 바꿔서 폰에서도 가볍게
function buildSky() {
  const sky = document.getElementById("sky");
  if (!sky || sky.childElementCount) return;
  const small = Math.min(window.innerWidth, window.innerHeight) < 600;
  let h = '<div class="way"></div><div class="glow"></div>';
  const n = small ? 42 : 70;
  for (let i = 0; i < n; i++) {
    const x = (Math.random() * 100).toFixed(2), y = (Math.pow(Math.random(), 1.35) * 100).toFixed(2), r = Math.random();
    const sz = r > 0.93 ? 2.6 : r > 0.75 ? 1.8 : 1.15, big = r > 0.955;
    const tw = (2.6 + Math.random() * 3.6).toFixed(2), dl = (Math.random() * 5).toFixed(2);
    const o1 = (0.1 + Math.random() * 0.22).toFixed(2), o2 = (0.65 + Math.random() * 0.35).toFixed(2);
    h += `<span class="st${big ? " big" : ""}" style="left:${x}%;top:${y}%;width:${sz}px;height:${sz}px;--tw:${tw}s;--dl:${dl}s;--o1:${o1};--o2:${o2}"></span>`;
  }
  // 별똥별: 한 줄기가 2초쯤 지나가고 한동안 쉼 → 화면 어딘가에서 몇 초에 한 번씩
  [{ x: -4, y: -3, d: 11, dl: 1.2, tail: 180, dx: 600, dy: 248 }, { x: 36, y: -6, d: 13, dl: 5.5, tail: 150, dx: 520, dy: 215 },
   { x: 66, y: 2, d: 12, dl: 9.4, tail: 200, dx: 640, dy: 265 }, { x: 14, y: 30, d: 14, dl: 13.6, tail: 140, dx: 480, dy: 198 }]
    .forEach((c) => { h += `<span class="sh" style="left:${c.x}%;top:${c.y}%;--sd:${c.d}s;--sdl:${c.dl}s;--tail:${c.tail}px;--dx:${c.dx}px;--dy:${c.dy}px"></span>`; });
  sky.innerHTML = h;
}
// 폰에서 본문을 읽는 중에는 종이가 화면을 거의 다 덮으므로 별을 멈춰 둠 (넘길 때 매끄럽게)
function skyQuiet() {
  const r = location.hash.replace(/^#\/?/, "").split("/")[0];
  const quiet = (r === "p" && !wide()) || r === "t" || (S.ctx && S.ctx.mode === "rec" && r === "p");
  document.documentElement.classList.toggle("sky-quiet", !!quiet);
}

// 머리줄의 화면 모드 단추 → 작은 고르기 창
function closeThemePop() { const p = document.getElementById("themePop"); if (p) p.remove(); }
function openThemePop() {
  if (document.getElementById("themePop")) return closeThemePop();
  const cur = pref("theme", "cream");
  const el = document.createElement("div");
  el.id = "themePop";
  el.innerHTML = `<div class="tp-back" data-act="themeclose"></div>
    <div class="tp" role="dialog" aria-label="화면 모드 고르기">
      <div class="tp-h"><b>화면 모드</b><button class="iconbtn" type="button" data-act="themeclose" aria-label="닫기">${icon("close")}</button></div>
      ${THEMES.map((t) => `<button class="tp-opt" type="button" data-pref="theme" data-val="${t.id}" aria-pressed="${t.id === cur}">
        <span class="tp-sw" style="background:${t.desk}"><i style="background:${t.paper};color:${t.ink}">${isAr() ? "أ" : "가"}</i></span>
        <span class="tp-tx"><b>${t.label}</b><small>${t.desc}</small></span>${t.id === cur ? icon("check", "i tp-ck") : ""}</button>`).join("")}
    </div>`;
  document.body.appendChild(el);
}

// ───────── 데이터
async function book(vol) {
  if (!S.books[vol]) {
    const b = await B.getBook(vol);
    if (b) { b.title = fixName(b.title); (b.stages || []).forEach((x) => { x.label = fixName(x.label); }); }
    S.books[vol] = b;
  }
  return S.books[vol];
}
// 아랍어 본문 (2.7): 반다이크 번역(1865, 저작권 없음)을 앱 파일 ar/ar{권}.json 에 담아 둠 · 처음 쓸 때 받아 기기에 보관
const AR = {};
async function arData(vol) {
  if (!(vol in AR)) { try { const r = await fetch(`ar/ar${vol}.json`); AR[vol] = r.ok ? (await r.json()).p : null; } catch (e) { AR[vol] = null; } }
  return AR[vol];
}
// 언어에 맞춘 단계: 아랍어면 본문 주소 · 줄을 아랍어로, '아랍어 + 한국어'면 한국어 줄을 작게 아래에
function localize(raw, a) {
  const mode = langMode();
  if (!raw || mode === "ko" || !a) return raw;
  return { ...raw, passages: (raw.passages || []).map((p) => {
    const x = a[p.id]; if (!x) return p;
    return { ...p, ref: x.r, refKo: p.ref, lead: p.lead, after: p.after, topic: p.topic, note: p.note,
      verses: (p.verses || []).map((v) => { const al = x.v[String(v.n)]; return al ? { ...v, lines: al, gloss: mode === "arko" ? v.lines : [] } : v; }) };
  }) };
}
S.stagesRaw = {};
async function stage(vol, num) {
  const k = vol + "_" + num;
  if (!S.stages[k]) {
    if (!S.stagesRaw[k]) {
      const st = await B.getStage(vol, num);
      if (st) { st.label = fixName(st.label); (st.passages || []).forEach((p) => { p.group = fixGroup(p.group); }); }
      S.stagesRaw[k] = st;
    }
    S.stages[k] = localize(S.stagesRaw[k], isAr() ? await arData(String(vol)) : null);
  }
  return S.stages[k];
}
async function marksOf(pid) {
  if (!(pid in S.marks)) {
    try { S.marks[pid] = await B.getMarks(S.user.uid, pid); } catch (e) { S.marks[pid] = null; }
  }
  return S.marks[pid];
}
// 채점 기록은 화면을 기다리게 하지 않음: 있으면 바로 쓰고, 없으면 받아 온 뒤 필요할 때만 다시 그림
function marksNow(pid) {
  if (pid in S.marks) return S.marks[pid];
  if (!S._marksLoading) S._marksLoading = {};
  if (!S._marksLoading[pid]) {
    S._marksLoading[pid] = marksOf(pid).then((m) => {
      delete S._marksLoading[pid];
      if (m && (m.sessions || m.total) && S.ctx && S.ctx.p.id === pid && location.hash.startsWith("#/p/")) render();
    });
  }
  return null;
}
const canVol = (v) => S.admin || (S.allow && (S.allow.vols || []).includes(v));
const memorized = (pid) => !!(S.userDoc.memorized && S.userDoc.memorized[pid]);
const memCount = (vol) => Object.keys(S.userDoc.memorized || {}).filter((k) => k.startsWith("v" + vol + "s")).length;
const memCountStage = (vol, num) => Object.keys(S.userDoc.memorized || {}).filter((k) => k.startsWith(`v${vol}s${num}p`)).length;

// ───────── 형광펜 · 밑줄 · 메모
const PEN = { on: false, tool: pref("penTool", "hl:y") };
const NOTES = {};          // 본문 id → { hl, ul, memo, info }
const noteSaveT = {};
function notesNow(pid) {
  if (NOTES[pid]) return NOTES[pid];
  const mine = NOTES[pid] = { hl: {}, ul: {}, memo: {}, info: null };
  B.getNotes(S.user.uid, pid).then((d) => {
    if (!d) return;
    // 받아 오기 전에 이미 표시한 것이 있으면 그것을 위에 덮음
    mine.hl = { ...(d.hl || {}), ...mine.hl };
    mine.ul = { ...(d.ul || {}), ...mine.ul };
    mine.memo = { ...(d.memo || {}), ...mine.memo };
    const has = Object.keys(mine.hl).length || Object.keys(mine.ul).length || Object.keys(mine.memo).length;
    const shown = S.ctx && (S.ctx.visible || [S.ctx.p.id]).includes(pid);
    if (has && shown && S.ctx.mode === "read" && S.view.memoEdit == null) { if (S.ctx.book) render(); else refreshVerses(); }
  }).catch(() => {});
  return mine;
}
function saveNotes(pid) {
  clearTimeout(noteSaveT[pid]);
  noteSaveT[pid] = setTimeout(() => flushNotes(pid), 700);
}
function flushNotes(pid) {
  clearTimeout(noteSaveT[pid]); delete noteSaveT[pid];
  const n = NOTES[pid]; if (!n) return;
  B.setNotes(S.user.uid, pid, { ...n, ...(n.info || {}) }).catch(() => toast("표시를 저장하지 못했어요. 인터넷 연결을 확인해 주세요."));
}
document.addEventListener("visibilitychange", () => { if (document.hidden) Object.keys(noteSaveT).forEach(flushNotes); });
const findP = (pid) => (S.ctx && S.ctx.st && S.ctx.st.passages.find((x) => x.id === pid)) || null;
function notesFor(pid) {
  const n = notesNow(pid), p = findP(pid) || (S.ctx && S.ctx.p);
  if (p) n.info = { ref: p.ref, vol: S.ctx.vol, num: S.ctx.num, no: p.no };
  return n;
}
const curNotes = () => notesFor(S.ctx.p.id);
// 본문 부분만 다시 그림 (화면 전체를 다시 그리지 않아 빠름)
function refreshVerses() {
  const c = S.ctx; if (!c || c.mode !== "read") return;
  if (c.book) { render(); return; } // 펼친 책: 쪽을 다시 나눠 그림
  const box = document.querySelector(".verses[data-read]"); if (!box) return;
  box.outerHTML = versesBox(c.p, c.weak, notesNow(c.p.id));
  fitAll();
  const ta = document.querySelector(".memo-edit textarea");
  if (ta) { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }
}
function refreshPenBar() {
  const bar = document.querySelector(".pen-bar, .pen-row"); if (!bar) return;
  const hint = document.querySelector(".pb-hint"); if (hint) hint.remove();
  bar.outerHTML = penBar();
}

// 낱말을 누르거나 쭉 그어서 표시 (손가락 · 펜 · 마우스)
let drag = null;
const paintSel = () => {
  const lo = Math.min(drag.a, drag.b), hi = Math.max(drag.a, drag.b);
  drag.all.forEach((x, i) => x.classList.toggle("sel", i >= lo && i <= hi));
};
document.addEventListener("pointerdown", (e) => {
  if (!PEN.on || !S.ctx || S.ctx.mode !== "read") return;
  if (e.pointerType === "mouse" && e.button !== 0) return;
  const w = e.target.closest(".verses.pen [data-w]"); if (!w) return;
  if (PEN.tool === "memo") {
    e.preventDefault();
    const box = w.closest("[data-pid]");
    S.view.memoEdit = (box ? box.dataset.pid : S.ctx.p.id) + ":" + w.dataset.w.split("-")[0];
    refreshVerses(); return;
  }
  const all = [...document.querySelectorAll(".verses.pen [data-w]")];
  drag = { all, a: all.indexOf(w), b: all.indexOf(w), id: e.pointerId };
  paintSel();
});
document.addEventListener("pointermove", (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  const el = document.elementFromPoint(e.clientX, e.clientY);
  const w = el && el.closest && el.closest(".verses.pen [data-w]");
  if (!w) return;
  const i = drag.all.indexOf(w);
  if (i >= 0 && i !== drag.b) { drag.b = i; paintSel(); }
});
document.addEventListener("pointerup", (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  const d = drag; drag = null;
  const lo = Math.min(d.a, d.b), hi = Math.max(d.a, d.b);
  // 본문마다 나눠서 (펼친 두 쪽에 걸쳐 그었을 때)
  const by = {};
  d.all.slice(lo, hi + 1).forEach((x) => {
    const box = x.closest("[data-pid]"), pid = box ? box.dataset.pid : S.ctx.p.id;
    (by[pid] = by[pid] || []).push(x.dataset.w);
  });
  const [kind, col] = PEN.tool.split(":");
  const all = Object.entries(by).flatMap(([pid, ks]) => ks.map((k) => [notesFor(pid), k]));
  if (kind === "erase") all.forEach(([n, k]) => { delete n.hl[k]; delete n.ul[k]; });
  else {
    // 이미 모두 같은 색이면 지우고, 아니면 칠함
    const mapOf = (n) => (kind === "hl" ? n.hl : n.ul);
    if (all.every(([n, k]) => mapOf(n)[k] === col)) all.forEach(([n, k]) => delete mapOf(n)[k]);
    else all.forEach(([n, k]) => { mapOf(n)[k] = col; });
  }
  Object.keys(by).forEach(saveNotes);
  refreshVerses();
});
document.addEventListener("pointercancel", () => {
  if (drag) { drag.all.forEach((x) => x.classList.remove("sel")); drag = null; }
});

// 단어 단위로 나누기 (줄 바꿈은 책 그대로)
const words = (line) => line.split(" ").filter((w) => w.length);
const weakSet = (m) => {
  const out = new Set();
  if (m && m.words) for (const [k, v] of Object.entries(m.words)) if ((v.n || 0) >= 2) out.add(k);
  return out;
};

// ───────── 길 찾기
function parseHash() {
  const h = location.hash.replace(/^#\/?/, "");
  const [path, qs] = h.split("?");
  const parts = path.split("/").filter(Boolean);
  const q = Object.fromEntries(new URLSearchParams(qs || ""));
  return { parts, q };
}
const go = (h) => { if (location.hash === h) render(); else location.hash = h; };
window.addEventListener("hashchange", () => { S.drawer = false; render(); });

// ───────── 머리줄 (책상 위)
const themeBtn = () => `<button class="iconbtn" type="button" data-act="theme" aria-label="화면 모드 (밝게 · 어둡게 · 밤 읽기)">${icon("screen")}</button>`;
function topBar(title, back, extra = "") {
  return `<header class="top">
    ${back ? `<a class="iconbtn" href="${back}" aria-label="뒤로">${icon("back")}</a>` : ""}
    <div class="t">${title}</div>
    ${extra}
    ${themeBtn()}
  </header>`;
}

// ───────── 책 모양 틀
// 책상 위에 놓인 책 한 권(초록 표지 + 종이). tabs가 있으면 종이 위에 책갈피 색인을 붙임
const tome = (inner, tabs = "") =>
  `${tabs}<div class="tome${tabs ? " tabbed" : ""}"><div class="leaf paperink">${inner}</div></div>`;
const deskPage = (top, body) => `<div class="desk">${top}<main class="desk-main">${body}</main></div>`;
// 넓은 화면(패드 가로 · 컴퓨터): 좌우가 같은 두 쪽 펼친 책 (왼쪽 구절표 · 오른쪽 본문)
// 쪽마다 따로 넘겨 보고, 아래 바깥쪽 모서리에 책처럼 쪽 표시
// 서재 · 단계 · 본문 세 화면 모두 같은 크기 · 같은 자리 (색인 줄 자리는 색인이 없어도 비워 둠)
const openBook = (top, left, right, tabs = "", folioL = "", folioR = "", cls = "") => `<div class="desk ob-desk${cls ? " " + cls : ""}">${top}
  <div class="ob-wrap"><div class="ob-tabs">${tabs}</div>
    <div class="ob"><div class="ob-stack" aria-hidden="true"></div><div class="ob-pages">
      <aside class="ob-l paperink" aria-label="왼쪽 쪽"><div class="ob-scroll" data-keep="l">${left}</div><div class="folio">${folioL}</div></aside>
      <div class="ob-gutter" aria-hidden="true"></div>
      <section class="ob-r paperink"><div class="ob-scroll" data-keep="r">${right}</div><div class="folio">${folioR}</div></section>
    </div></div>
  </div></div>`;

// ───────── 화면: 로그인 · 대기
function viewLogin() {
  $app.innerHTML = `<main class="gate cover-gate photo-gate">
    <picture class="pg-bg" aria-hidden="true"><source srcset="img/start.webp" type="image/webp"><img src="img/start.jpg" alt="" decoding="async"></picture>
    <div class="gate-t">
      <small>DANIEL AMATZ</small>
      <h1>말씀암송<br>선포구절</h1>
      <p>제1권 · 제2권 · 제3권 성벽기도</p>
    </div>
    <div class="actions">
      <button class="btn google" type="button" data-act="signin">
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.8 6C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z"/><path fill="#FBBC05" d="M10.5 28.7A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.8-4.7l-7.8-6A24 24 0 0 0 0 24c0 3.9.9 7.5 2.7 10.7l7.8-6z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.7l-7.8 6C6.6 42.6 14.6 48 24 48z"/></svg>
        구글 계정으로 들어가기
      </button>
      <span class="gate-note">구글 계정으로 들어온 뒤 이름을 적어 열람 요청을 보내 주세요</span>
      <a class="gate-link" href="#/install">홈 화면에 앱으로 설치하는 법 ›</a>
      <div class="gate-lang" role="group" aria-label="언어" data-noi18n>${LANGS.map(([id, label]) => `<button type="button" data-pref="lang" data-val="${id}" aria-pressed="${id === langMode()}">${label}</button>`).join("")}</div>
    </div>
  </main>`;
}

// ───────── 이 기기 알아보기 (설치 안내 · 알림)
function envInfo() {
  const ua = navigator.userAgent || "";
  const ipad = /iPad/.test(ua) || (navigator.platform === "MacIntel" && (navigator.maxTouchPoints || 0) > 1);
  const ios = ipad || /iPhone|iPod/.test(ua), android = /Android/i.test(ua);
  let app = false; try { app = !!(matchMedia("(display-mode: standalone)").matches || navigator.standalone); } catch (e) {}
  const inApp = /KAKAOTALK|NAVER\(inapp|Instagram|FBAN|FBAV|Line\/|DaumApps|everytimeApp|; wv\)/i.test(ua);
  const vm = /OS (\d+)[_.](\d+)/.exec(ua), iosVer = ios && vm ? Number(vm[1]) + Number(vm[2]) / 100 : 0;
  const browser = /KAKAOTALK/i.test(ua) ? "카카오톡 안 브라우저" : /NAVER\(inapp/i.test(ua) ? "네이버 앱 안 브라우저" : inApp ? "앱 안 브라우저"
    : /SamsungBrowser/i.test(ua) ? "삼성 인터넷" : /Whale/i.test(ua) ? "웨일" : /Edg\//.test(ua) ? "엣지" : /CriOS|Chrome/i.test(ua) ? "크롬" : /FxiOS|Firefox/i.test(ua) ? "파이어폭스" : /Safari/i.test(ua) ? "사파리" : "브라우저";
  const kind = ios ? (ipad ? "ipad" : "iphone") : android ? "android" : "pc";
  const name = kind === "iphone" ? "아이폰" : kind === "ipad" ? "아이패드" : kind === "android" ? "안드로이드" : /Mac/.test(ua) ? "맥" : /Win/.test(ua) ? "윈도우" : "컴퓨터";
  const pushable = typeof window.Notification === "function" && "serviceWorker" in navigator && "PushManager" in window;
  return { ios, ipad, android, app, inApp, iosVer, browser, kind, name, pushable, label: name + " · " + (app ? "홈 화면 앱" : browser) };
}
// 안드로이드 · 컴퓨터 크롬: 브라우저가 주는 '앱 설치' 창을 기억해 두었다가 단추로 띄움
let BIP = null;
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); BIP = e; document.querySelectorAll("[data-act='install']").forEach((b) => { b.hidden = false; }); });
window.addEventListener("appinstalled", () => { BIP = null; setPref("installed", "1"); });

// ───────── 화면: 홈 화면에 설치하는 법 (로그인 전에도 볼 수 있음)
function viewInstall() {
  const E = envInfo(), url = location.origin + location.pathname.replace(/index\.html$/, "");
  const tab = S.instTab || (E.ios ? "ios" : E.android ? "android" : "pc");
  const step = (n, t, d = "") => `<li><span class="no">${n}</span><span><b>${t}</b>${d ? `<small>${d}</small>` : ""}</span></li>`;
  const panes = {
    ios: `<ol class="steps">${step(1, "<b>사파리</b>로 앱 주소를 엽니다", "카톡에서 열렸다면 오른쪽 아래 ··· → '다른 브라우저로 열기' (또는 주소 복사 → 사파리에 붙여 넣기)")}
      ${step(2, "아래쪽(아이패드는 위쪽) <b>공유 단추</b>를 누릅니다", "네모 위로 화살표가 나온 모양 ⬆︎")}
      ${step(3, "목록을 내려 <b>'홈 화면에 추가'</b>를 누릅니다", "안 보이면 맨 아래 '동작 편집'에서 추가할 수 있어요")}
      ${step(4, "오른쪽 위 <b>'추가'</b>를 누르면 끝", "홈 화면에 금빛 '말' 아이콘 <b>말씀선포</b>가 생겨요")}</ol>
      <p class="tip">아이폰 · 아이패드는 <b>홈 화면에 추가한 앱</b>에서만 아침 알림을 받을 수 있어요. (iOS 16.4 이상)</p>`,
    android: `<ol class="steps">${step(1, "<b>크롬</b>(또는 삼성 인터넷)으로 앱 주소를 엽니다", "카톡에서 열렸다면 오른쪽 위 ⋮ → '다른 브라우저로 열기'")}
      ${step(2, "아래 <b>[앱 설치]</b> 단추를 누르거나, 오른쪽 위 <b>⋮ 메뉴</b>를 누릅니다", "삼성 인터넷은 아래쪽 ≡ 메뉴")}
      ${step(3, "<b>'앱 설치'</b> 또는 <b>'홈 화면에 추가'</b>를 누릅니다", "삼성 인터넷: '현재 페이지 추가' → '홈 화면'")}
      ${step(4, "<b>'설치'</b>를 누르면 끝", "홈 화면(앱 목록)에 <b>말씀선포</b>가 생겨요")}</ol>`,
    pc: `<ol class="steps">${step(1, "<b>크롬</b>이나 <b>엣지</b>로 앱 주소를 엽니다")}
      ${step(2, "아래 <b>[앱 설치]</b> 단추를 누르거나, 주소창 오른쪽 끝의 <b>설치 아이콘</b>(화면에 화살표)을 누릅니다", "맥 사파리는 메뉴 '파일 → Dock에 추가'")}
      ${step(3, "<b>'설치'</b>를 누르면 끝", "바탕화면 · Dock · 시작 메뉴에서 앱처럼 열려요")}</ol>`
  };
  const body = `<div class="page-h"><span class="kicker">설치 안내</span><h1>홈 화면에 앱으로 담기</h1>
      <div class="meta">앱스토어 없이 1분이면 끝 · 용량 부담 없이 늘 새 버전으로 열려요</div></div>
    ${E.app ? `<div class="ok-box"><b>이미 앱으로 열려 있어요</b> 이 기기에는 설치가 끝났어요.</div>` : ""}
    ${E.inApp ? `<div class="ok-box warn"><b>지금은 ${esc(E.browser)}예요</b> 이 안에서는 설치가 안 돼요. ${E.ios ? "오른쪽 아래 ··· → '다른 브라우저로 열기'(사파리)" : "오른쪽 위 ⋮ → '다른 브라우저로 열기'(크롬)"}로 연 다음 따라 해 주세요.</div>` : ""}
    <div class="inst-url"><span>${esc(url)}</span><button class="btn ghost small" type="button" data-act="copyurl">주소 복사</button></div>
    <button class="btn inst-btn" type="button" data-act="install" ${BIP ? "" : "hidden"}>${icon("next")} 이 기기에 앱 설치</button>
    <div class="adm-tabs inst-tabs" role="tablist">${[["ios", "아이폰 · 아이패드"], ["android", "안드로이드"], ["pc", "컴퓨터"]].map(([k, l]) =>
      `<button class="adm-tab" type="button" role="tab" data-act="insttab" data-v="${k}" aria-selected="${tab === k}">${l}${(k === "ios" && E.ios) || (k === "android" && E.android) || (k === "pc" && !E.ios && !E.android) ? " <small>· 이 기기</small>" : ""}</button>`).join("")}</div>
    ${panes[tab]}
    <div class="faq"><b>설치하면 무엇이 좋아요?</b><p>주소를 칠 필요 없이 아이콘으로 바로 열리고, 화면이 앱처럼 꽉 차고, 아침 알림을 받을 수 있어요. 외운 기록은 계정에 남아서 지웠다가 다시 설치해도 그대로예요.</p>
      <b>아이콘이 예전 모양이에요</b><p>홈 화면의 앱을 길게 눌러 지운 다음 위 순서대로 다시 추가하면 새 아이콘으로 바뀌어요.</p></div>`;
  const back = S.user ? "#/settings" : "#/";
  $app.innerHTML = deskPage(topBar("<b>설치 안내</b>", back), tome(body));
}

// ───────── 화면: 승인 대기 — 열람 요청 보내기
async function viewPending() {
  const rid = rendering;
  if (S.myReq === undefined) S.myReq = await B.getMyRequest(S.user.email);
  if (rid !== rendering) return;
  const R = S.myReq, editing = S.reqEdit || !R;
  $app.innerHTML = `<main class="gate">${tome(`
    <span class="kicker">${R && !editing ? "요청 보냄" : "열람 요청"}</span>
    <h1>${R && !editing ? "열람 요청을<br>보냈어요" : "아직 열람 허용이<br>되지 않았어요"}</h1>
    ${R && !editing ? `<p>관리자가 허용하면 바로 볼 수 있어요. 허용된 뒤 [다시 확인]을 눌러 주세요.</p>
      <div class="mail"><b>${esc(R.name || "")}</b> · ${esc(S.user.email)}${R.note ? `<br><small>${esc(R.note)}</small>` : ""}<br><small>${ago(R.at)} 보냄</small></div>
      <div class="actions"><button class="btn" type="button" data-act="recheck">다시 확인</button>
        <button class="btn ghost" type="button" data-act="reqedit">요청 고치기</button>
        <button class="btn ghost" type="button" data-act="signout">다른 계정으로 들어가기</button></div>`
    : `<p>이름을 적어 열람 요청을 보내면, 관리자가 확인하고 허용해 드려요.</p>
      <form class="req-form" id="reqForm">
        <label>이름<input type="text" name="name" required maxlength="60" value="${esc((R && R.name) || S.user.name || "")}" placeholder="홍길동"></label>
        <label>한 줄 소개 (선택)<input type="text" name="note" maxlength="200" value="${esc((R && R.note) || "")}" placeholder="예: 3학년 김하늘 엄마 · 찬양팀"></label>
        <div class="mail">${esc(S.user.email)}</div>
        <div class="actions"><button class="btn" type="submit">열람 요청 보내기</button>
          ${R ? '<button class="btn ghost" type="button" data-act="reqcancel">그대로 두기</button>' : ""}
          <button class="btn ghost" type="button" data-act="signout">다른 계정으로 들어가기</button></div>
      </form>`}
    <a class="gate-link" href="#/install">홈 화면에 앱으로 설치하는 법 ›</a>`)}
  </main>`;
  const f = document.getElementById("reqForm");
  if (f) f.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = f.name.value.trim(); if (!name) return;
    try { await B.requestAccess(S.user, name, f.note.value); S.myReq = { name, note: f.note.value.trim(), at: Date.now() }; S.reqEdit = false; toast("열람 요청을 보냈어요"); render(); }
    catch (err) { toast("보내지 못했어요. 잠시 뒤 다시 해 주세요"); }
  });
}

// ───────── 아침 알림 받기 (이 기기)
const tokKey = (t) => { let h = 2166136261; t = String(t || ""); for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return "d" + (h >>> 0).toString(36) + t.length.toString(36); };
const pushOnHere = () => { try { return pref("pushOn", "") === "1" && Notification.permission === "granted" && !!(S.myPush && S.myPush.devices && S.myPush.devices[pref("pushKey", "")]); } catch (e) { return false; } };
async function pushLoad() {
  if (S.pushCfg === undefined) S.pushCfg = await B.getConfig("push");
  if (S.myPush === undefined) S.myPush = await B.getMyPush(S.user.uid);
}
const alarmTxt = (cfg) => ((cfg && cfg.alarms) || []).filter((a) => a.on !== false).map((a) => {
  const d = a.days || [], days = d.length === 7 ? "매일" : d.join() === "1,2,3,4,5" ? "월~금" : d.map((k) => DAYS[k]).join("·");
  return `${days} ${a.time}`; }).join(" · ");
async function pushEnable() {
  const E = envInfo(), cfg = S.pushCfg;
  if (E.inApp) return toast(`${E.browser}에서는 알림을 받을 수 없어요. 사파리나 크롬으로 열어 주세요`);
  if (E.ios && !E.app) { toast("아이폰은 홈 화면에 추가한 앱에서 켤 수 있어요"); return go("#/install"); }
  if (!E.pushable) return toast("이 브라우저는 알림을 받을 수 없어요");
  if (!cfg || !cfg.vapidKey) return toast("관리자가 아직 알림을 준비하지 않았어요");
  const btn = document.querySelector('[data-act="pushon"]'); if (btn) { btn.disabled = true; btn.textContent = "켜는 중…"; }
  try {
    const perm = await Notification.requestPermission();      // 누른 그때 바로 물어야 아이폰에서도 창이 떠요
    if (perm !== "granted") { toast(perm === "denied" ? "알림이 막혀 있어요. 기기 설정에서 이 앱의 알림을 허용해 주세요" : "알림 허용을 눌러 주세요"); return viewSettings(); }
    const reg = await navigator.serviceWorker.register("sw.js");
    await navigator.serviceWorker.ready;
    const token = await B.pushGetToken(cfg.vapidKey, reg);
    if (!token) throw new Error("no-token");
    const key = tokKey(token);
    await B.savePushDevice(S.user, key, { t: token, label: E.label, kind: E.kind });
    setPref("pushOn", "1"); setPref("pushKey", key);
    S.myPush = S.myPush || { devices: {} }; S.myPush.devices = { ...(S.myPush.devices || {}), [key]: { t: token, label: E.label, kind: E.kind, at: Date.now() } };
    toast("이 기기에서 아침 알림을 받아요");
  } catch (e) {
    console.error(e);
    toast("알림을 켜지 못했어요" + (e && e.code ? " (" + e.code + ")" : ""));
  }
  viewSettings();
}
async function pushDisable(key) {
  const mine = !key || key === pref("pushKey", "");
  key = key || pref("pushKey", "");
  try {
    if (key) await B.removePushDevice(S.user, key);
    if (mine) { await B.pushDeleteToken(); setPref("pushOn", ""); }
    if (S.myPush && S.myPush.devices) delete S.myPush.devices[key];
    toast(mine ? "이 기기 알림을 껐어요" : "그 기기를 뺐어요");
  } catch (e) { toast("끄지 못했어요"); }
  viewSettings();
}

// ───────── 접속 기록 (관리자 통계용) — 같은 기기에서 20분 안에 다시 열면 한 번으로
function logVisitOnce() {
  try {
    const k = "lastLog." + S.user.uid, last = Number(pref(k, "0"));
    if (Date.now() - last < 20 * 60000) return;
    setPref(k, String(Date.now()));
    const E = envInfo();
    B.logVisit(S.user, { kind: E.kind, app: E.app, mem: Object.keys(S.userDoc.memorized || {}).length }).catch(() => {});
  } catch (e) {}
}
const VIEWED = new Set();
function logViewOnce(p) {
  if (!p || VIEWED.has(p.id)) return;
  VIEWED.add(p.id);
  B.logView(S.user, String(p.ref || "").replace(/Ⓐ/g, ""), Object.keys(S.userDoc.memorized || {}).length).catch(() => {});
}

// ───────── 사용 현황 (관리자 통계용 · 2.4) — '목자의 삶'과 같은 방식
//  화면을 열 때마다 서버에 쓰면 쓰기 횟수가 금세 한도에 닿으므로, 기기 메모리에 모았다가
//  1분마다 · 화면을 덮을 때 한 번에 '더하기'로 올림 (먼저 읽지 않음 → 읽기 한도도 아낌)
//  사람 한 명의 하루치가 칸 하나: amsong_usage/{uid}_{날짜}
//  본문 글 · 형광펜 · 메모 글 · 녹음 · 위치는 모으지 않음 (화면 이름 · 누른 횟수 · 사용 분 · 시간대 · 기기 · 오류 종류만)
const USG = { screens: {}, acts: {}, hours: {}, errs: {}, stg: {}, opens: 1, mins: 0, loadMs: 0, loaded: false, cur: "", key: "", dirty: false, lastAct: Date.now(), hiddenAt: 0, errSeen: new Set() };
const usgOn = () => !!(S.user && (S.allow || S.admin));
const kstHour = () => String(new Date(Date.now() + 9 * 3600e3).getUTCHours());
function uBump(kind, k) {
  if (kind === "screen") { USG.cur = k; if (!USG.loaded) { USG.loaded = true; USG.loadMs = Math.round(performance.now()); } }
  if (!usgOn() || !k) return;
  const m = kind === "screen" ? USG.screens : kind === "stg" ? USG.stg : USG.acts;
  m[k] = (m[k] || 0) + 1; USG.dirty = true;
}
// 오류 — 메일 · 주소 · 긴 번호는 지우고 '어느 화면에서 어떤 오류'인지만 셈
function uErr(e) {
  let k = String((e && (e.code || e.message)) || e || "").trim(); if (!k) return;
  k = k.replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, "@").replace(/https?:\/\/\S+/g, "주소").replace(/[A-Za-z0-9]{16,}/g, "#")
    .replace(/[.\/`\[\]~*\\]/g, "·").replace(/^_+|_+$/g, "").replace(/\s+/g, " ").slice(0, 70).trim();
  if (!k) return;
  k = `${USG.cur || "앱"} | ${k}`;
  if (!USG.errSeen.has(k) && USG.errSeen.size >= 15) k = "앱 | 그 밖의 오류";   // 하루 칸이 넘치지 않게
  USG.errSeen.add(k);
  USG.errs[k] = (USG.errs[k] || 0) + 1; USG.dirty = true;
}
["pointerdown", "keydown", "wheel", "touchstart"].forEach((ev) => window.addEventListener(ev, () => { USG.lastAct = Date.now(); }, { passive: true, capture: true }));
// 실제로 손을 댄 분만 '사용 시간'으로 — 켜 두기만 한 시간은 세지 않음 (1분 안에 손댄 적 있으면 1분)
setInterval(() => {
  if (document.hidden || !usgOn() || Date.now() - USG.lastAct > 60000) return;
  const h = kstHour(); USG.mins++; USG.hours[h] = (USG.hours[h] || 0) + 1; USG.dirty = true;
}, 60000);
window.addEventListener("error", (e) => { if (e && e.message) uErr({ message: e.message }); });
window.addEventListener("unhandledrejection", (e) => { uErr(e && e.reason); });
function usgEnv() {
  const E = envInfo(), ua = navigator.userAgent || "", w = Math.min(screen.width || 0, screen.height || 0);
  const device = E.ipad ? "패드" : (E.ios || E.android) ? (w && w >= 600 ? "패드" : "폰") : "컴퓨터";
  const os = E.ios ? "iOS" : E.android ? "안드로이드" : /CrOS/.test(ua) ? "크롬북" : /Mac/.test(ua) ? "맥" : /Win/.test(ua) ? "윈도우" : "기타";
  return { device, os, br: E.browser.replace(" 브라우저", ""), pwa: !!E.app };
}
async function flushUsage() {
  sessSave(document.hidden);
  if (!USG.dirty || !usgOn()) return;
  const P = { screens: USG.screens, acts: USG.acts, hours: USG.hours, errs: USG.errs, stg: USG.stg, opens: USG.opens, mins: USG.mins, loadMs: USG.loadMs };
  USG.screens = {}; USG.acts = {}; USG.hours = {}; USG.errs = {}; USG.stg = {}; USG.opens = 0; USG.mins = 0; USG.loadMs = 0; USG.dirty = false;
  try {
    const nm = (S.allow && S.allow.name) || S.user.name || "";
    await B.addUsage(S.user, B.kstDay(), { name: nm, ver: VERSION, ...usgEnv() }, P);
  } catch (e) {
    // 못 올려도 앱은 그대로 — 다음 번에 다시 모아서 올림 (오류 칸은 다시 넣지 않음: 오류 때문에 사용 기록까지 막히지 않게)
    ["screens", "acts", "hours", "stg"].forEach((k) => { Object.entries(P[k]).forEach(([x, v]) => { USG[k][x] = (USG[k][x] || 0) + v; }); });
    USG.opens += P.opens; USG.mins += P.mins; USG.loadMs = USG.loadMs || P.loadMs; USG.dirty = true;
  }
}
setInterval(flushUsage, 60000);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) { USG.hiddenAt = Date.now(); flushUsage(); return; }
  // 30분 넘게 덮어 뒀다가 다시 열면 '한 번 더 연 것'으로
  if (USG.hiddenAt && Date.now() - USG.hiddenAt > 30 * 60000) { USG.opens++; USG.dirty = true;
    SESS.cur = null; sessStart(); sessPush(SCREEN_NAME[USG.cur] || USG.cur || "다시 엶"); }
  USG.lastAct = Date.now();
});
window.addEventListener("pagehide", flushUsage);
// 지금 화면의 이름 (같은 화면을 다시 그릴 때는 세지 않음 · 본문은 보는 방식까지)
function usgScreen(parts, q) {
  const [r, , b2] = parts;
  const k = !r ? "lib" : r === "b" ? "book" : r === "s" ? "stage"
    : r === "p" ? "p_" + (MODES.some((m) => m.id === q.m) ? q.m : pref("mode", "read"))
    : r === "x" ? "x_" + (b2 || "") : r === "l" ? "list" : r === "t" ? "tab" : r;
  const key = location.hash.split("?")[0] + "|" + k;
  if (key !== USG.key) { USG.key = key; uBump("screen", k); if (r === "p") uBump("stg", parts[1] + "_" + parts[2]);
    sessStart(); sessPush(sessLabel(parts, k)); }
}
// 누른 기능 (횟수만)
function usgClick(t) {
  const d = t.dataset;
  const k = d.act === "memo" ? (memorized(d.pid || (S.ctx && S.ctx.p && S.ctx.p.id)) ? "memoOff" : "memoOn")
    : d.act === "bkprev" || d.act === "bknext" ? "bkflip"
    : d.act && ACT_NAME[d.act] ? d.act
    : d.pref ? "pref_" + d.pref : d.hide ? "hideWay" : d.line ? "lineOpen" : d.tok ? "recMark" : d.say ? "sayStep"
    : d.tool ? "penTool" : d.memo ? "memoOpen" : d.pin ? "tabPin" : "";
  if (k) { uBump("act", k); if (FLOW_ACT[k]) sessPush(FLOW_ACT[k]); }
}
// ───────── 접속 기록 (2.4.5 · 수퍼 관리자만 보는 '로그') — '목자의 삶' 48단계 방식 + 본문 주소까지
//  들어와서 나갈 때까지 한 칸: 들어온 · 나간 시각, 머문 시간, 기기 · 버전, 본 화면 순서(예: 3권 11단계 · 느헤미야 4:8-22 · 가리기)
//  화면 이름과 본문 주소 · 누른 기능 이름만 — 형광펜 · 메모 글, 녹음, 위치는 남기지 않음
const SESS = { cur: null };
const FLOW_ACT = { memoOn: "✓ 외웠어요", recsave: "● 녹음 채점 저장", memosave: "✎ 메모 저장", install: "앱 설치", pushon: "알림 켬", pushoff: "알림 끔" };
function sessStart() {
  if (SESS.cur || !usgOn()) return;
  const t = Date.now(); SESS.cur = { id: `${S.user.uid}_${t}`, start: t, flow: [], dirty: true, savedAt: 0 };
}
function sessPush(label) {
  const c = SESS.cur; if (!c || !label) return;
  label = String(label).slice(0, 60);
  if (c.flow[c.flow.length - 1] === label) return;
  if (c.flow.length < 80) c.flow.push(label); else c.flow[79] = "… (더 있음)";
  c.dirty = true;
}
function sessSave(force) {
  const c = SESS.cur; if (!c || !usgOn()) return;
  if (!force && !c.dirty && Date.now() - c.savedAt < 120000) return;
  if (!force && !c.dirty && Date.now() - USG.lastAct > 60000) return;   // 켜 두기만 했으면 나간 시각을 늘리지 않음
  const nm = (S.allow && S.allow.name) || S.user.name || "";
  c.dirty = false; c.savedAt = Date.now();
  B.saveSession(S.user, c.id, { name: nm, start: c.start, ver: VERSION, ...usgEnv(), flow: c.flow }).catch(() => { c.dirty = true; });
}
// 화면 → 로그에 남길 한 줄 (본문은 몇 권 몇 단계 어느 본문을 어떤 방식으로)
function sessLabel(parts, k) {
  const [r, a, b2, c] = parts;
  const short = { p_read: "읽기", p_hide: "가리기", p_say: "선포", p_rec: "녹음 채점" };
  if (r === "p") { const st = S.stages[a + "_" + b2], p = st && (st.passages || []).find((x) => x.no === Number(c));
    return `${a}권 ${b2}단계 · ${p ? p.ref.replace(/Ⓐ/g, "") : c + "번"} · ${short[k] || "본문"}`; }
  if (r === "s") return `${a}권 ${b2}단계 구절표`;
  if (r === "b") return `${a}권 펼침`;
  if (r === "l") return `${a}권 ${b2}단계 회개 기도`;
  return SCREEN_NAME[k] || k;
}

const SCREEN_NAME = { lib: "서재", book: "책 펼침", stage: "단계 구절표", p_read: "본문 · 읽기", p_hide: "본문 · 가리기", p_say: "본문 · 선포", p_rec: "본문 · 녹음 채점",
  x_prayer: "암송 기도문", x_slogans: "개념 구호", x_names: "하나님의 이름", x_testimony: "성벽 기도 간증", list: "회개 기도", tab: "성막 그림", settings: "설정", admin: "관리" };
const SCREEN_SKIP = new Set(["admin"]);   // 개선 힌트에서 빼는 화면 (관리자만 여는 곳)
const ACT_NAME = { memoOn: "외웠어요 표시", memoOff: "외웠어요 풀기", pen: "형광펜 · 밑줄 열기", penTool: "펜 바꿈", penclear: "표시 모두 지움",
  memoOpen: "메모 열기", memosave: "메모 저장", memodel: "메모 지움", hideWay: "가리는 방법 바꿈", lineOpen: "가린 줄 열기", openall: "가린 곳 모두 열기",
  sayStep: "선포 넘기기", recstart: "녹음 시작", recMark: "채점 표시", recsave: "채점 저장", recagain: "다시 녹음", bkflip: "책 쪽 넘김", swipe: "밀어서 넘기기",
  libflip: "서재 쪽 넘김", tabpic: "성막 그림 고르기", tabPin: "성막 번호 누름", tvz: "성막 그림 확대", tabnums: "성막 번호 켜고 끔",
  pref_theme: "화면 색 바꿈", pref_size: "글자 크기 바꿈", pref_mode: "기본 보기 방식 바꿈", pref_stars: "별 배경 바꿈", pref_replist: "회개 목록 보기 바꿈",
  theme: "화면 색 고르기 열기", install: "앱 설치", pushon: "알림 켬", pushoff: "알림 끔", drawer: "구절표 서랍 열기" };
const actName = (k) => ACT_NAME[k] || (k.startsWith("pref_") ? "설정 바꿈 · " + k.slice(5) : k);

// 책장 위 작은 안내 띠: 설치 → (설치했으면) 알림 켜기 — 닫으면 다시 안 보임
function shelfNudge() {
  const E = envInfo();
  if (!E.app && !E.inApp && pref("nudgeInstall", "") !== "x") return `<div class="nudge"><span><b>홈 화면에 설치</b>하면 앱처럼 바로 열리고 아침 알림도 받을 수 있어요</span><a class="btn small" href="#/install">설치 안내</a><button class="iconbtn" type="button" data-act="nudgex" data-v="nudgeInstall" aria-label="닫기">${icon("close")}</button></div>`;
  if ((E.app || !E.ios) && E.pushable && S.pushCfg && S.pushCfg.vapidKey && alarmTxt(S.pushCfg) && !pushOnHere() && pref("nudgePush", "") !== "x")
    return `<div class="nudge"><span><b>아침 알림</b> ${esc(alarmTxt(S.pushCfg))} — 이 기기로 받아 볼까요?</span><a class="btn small" href="#/settings">켜기</a><button class="iconbtn" type="button" data-act="nudgex" data-v="nudgePush" aria-label="닫기">${icon("close")}</button></div>`;
  return "";
}

// 안내 한 장 (본문 없음 · 오류)
function notePage(back, title, msg, action = "") {
  $app.innerHTML = deskPage(topBar("", back), tome(`<div class="note-page">
    <h1 class="ptitle">${title}</h1><p class="muted">${msg}</p>${action ? `<div class="tools">${action}</div>` : ""}</div>`));
}

// ───────── 화면: 서재
// ───────── 화면: 서재 — 펼친 책 (패드·컴퓨터: 두 쪽 펼침 / 폰: 한 쪽씩 넘기기)
// 가로로 넓은 화면(패드 가로·컴퓨터·폰 가로)만 두 쪽 펼침, 세로 화면은 한 쪽씩
const spreadMode = () => wide();
const LIB = { vol: null, pg: Number(pref("libPg", "0")) || 0, wpic: 0 };
// 폰에서 책 한 권의 쪽: 3권은 '성막 그림'이 맨 앞
const libPages = (vol) => vol === "3" && canVol("3") ? ["tab", "stages", "cont"] : ["stages", "cont"];
const LIB_PG_NAME = { tab: "성막 그림", stages: "단계 · 진도", cont: "지금 외우는 본문" };

async function libData(vol) {
  const b = await book(vol);
  if (!b) return null;
  const sts = await Promise.all(b.stages.map((s) => stage(vol, s.num).catch(() => null)));
  const stages = b.stages.map((s, k) => {
    const st = sts[k];
    const next = st ? st.passages.find((p) => !memorized(p.id)) : null;
    return { ...s, done: memCountStage(vol, s.num), next, st };
  });
  // 이 책에서 이어서 외울 본문: 이 책의 지난 위치 → 없으면 아직 안 외운 첫 본문
  const lb = (S.userDoc.lastByVol || {})[vol] || (S.userDoc.last && S.userDoc.last.vol === vol ? S.userDoc.last : null);
  let cont = null;
  if (lb) {
    const s = stages.find((x) => x.num === lb.num);
    const p = s && s.st && s.st.passages.find((x) => x.no === lb.no);
    if (p) cont = { st: s.st, p };
  }
  if (!cont) {
    const s = stages.find((x) => x.next) || stages[0];
    if (s && s.st) cont = { st: s.st, p: s.next || s.st.passages[0] };
  }
  return { b, stages, cont, done: memCount(vol) };
}

function libContPage(vol, D) {
  if (!D.cont) return `<div class="pg-kick">이어서 외우기</div><p class="pg-muted">본문을 불러오지 못했어요.</p>`;
  const { st, p } = D.cont;
  const lines = [];
  // 빈 공간이 남지 않도록 들어가는 만큼 보여 주고, 넘치는 아래쪽은 흐리게
  p.verses.forEach((v) => v.lines.forEach((l, i) => { if (lines.length < 40) lines.push({ n: i === 0 ? v.n : "", l }); }));
  const href = `#/p/${vol}/${st.num}/${p.no}`;
  return `<div class="pg-kick"><b>이어서 외우기</b> · ${esc(st.label)}${p.group ? " · " + esc(p.group) : ""}</div>
    <div class="pg-refrow"><span class="pg-ref">${refHtml(p.ref)}</span>${p.topic ? `<span class="pg-topic">${esc(p.topic)}</span>` : ""}</div>
    <div class="pg-lines" data-fit>${lines.map((x) => `<div class="pg-line"><span class="vn">${x.n ?? ""}</span><span class="ln">${esc(x.l)}</span></div>`).join("")}</div>
    <div class="pg-more">${p.verses.length}절 · 이어서 외우기를 누르면 본문 화면으로 가요</div>
    ${libAfter(vol, st, p)}
    <a class="pg-go only-spread" href="${href}">이어서 외우기 ${icon("next")}</a>`;
}

// 본문이 짧아 남는 자리에: 선포 상자 + 이 단계의 다음 본문
function libAfter(vol, st, p) {
  const decl = p.after.filter((a) => a.kind === "decl").map((a) => `<div class="pg-decl ns">${a.lines.map(esc).join("<br>")}</div>`).join("");
  const i = st.passages.findIndex((x) => x.no === p.no);
  const nexts = st.passages.slice(i + 1, i + 4);
  const list = nexts.length ? `<div class="pg-sub">이어지는 본문</div>${nexts.map((x) =>
    `<a class="pg-next" href="#/p/${vol}/${st.num}/${x.no}"><span>${refHtml(x.ref)}</span><small>${x.verses.length}절${memorized(x.id) ? " · 외움" : ""}</small></a>`).join("")}` : "";
  return decl || list ? `<div class="pg-after">${decl}${list}</div>` : "";
}

function libStagesPage(vol, D) {
  const weak = (S.weak || []).filter((w) => w.vol === vol).slice(0, 3);
  return `<div class="pg-head"><span><b class="pg-name">${esc(D.b.title)}</b><small>${esc(D.b.range)} · 본문 ${D.b.total}개</small></span>
      <span class="pg-count"><b>${D.done}</b> / ${D.b.total}</span></div>
    <div class="pg-stages">${D.stages.map((s) => {
      const w = s.count ? Math.round((s.done / s.count) * 100) : 0;
      const nxt = s.next ? `다음 ${refHtml(s.next.ref)}` : "모두 외웠어요";
      return `<a class="pg-stage" href="#/s/${vol}/${s.num}"><span class="ps-main"><span class="ps-t">${esc(s.label)} <small>· ${nxt}</small></span>
        <span class="ps-bar"><i style="width:${w}%"></i></span></span><span class="ps-n">${s.done}/${s.count}</span>${icon("next")}</a>`;
    }).join("")}</div>
    ${weak.length ? `<div class="pg-sub">자주 틀리는 본문</div>${weak.map((w) =>
      `<a class="pg-weak" href="#/p/${w.vol}/${w.num}/${w.no}?m=hide"><b>${refHtml(w.ref)}</b><span class="wk-n">표시 ${w.total}곳</span></a>`).join("")}` : ""}
    <div class="pg-sub">함께 읽기</div>
    <div class="pg-extras"><a href="#/x/${vol}/prayer">암송 기도문</a><a href="#/x/${vol}/slogans">개념 구호</a>${D.b.names ? `<a href="#/x/${vol}/names">하나님의 이름</a>` : ""}${D.b.testimony ? `<a href="#/x/${vol}/testimony">${esc(D.b.testimony.title)}</a>` : ""}</div>`;
}

// 서재 머리줄 (책장 · 책 한 권 화면 같이 씀)
const libTop = (back) => `<header class="top lib-top">
      ${back ? `<a class="iconbtn lib-back" href="#/" aria-label="서재로">${icon("back")}</a>` : ""}
      <span class="lib-brand"><small>다니엘 아마츠</small><b>말씀암송 선포구절</b></span>
      <span style="display:flex;margin-left:auto">${S.admin ? `<a class="iconbtn" href="#/admin" aria-label="열람 허용 관리">${icon("users")}</a>` : ""}
      <a class="iconbtn" href="#/settings" aria-label="설정">${icon("gear")}</a>
      ${themeBtn()}</span>
    </header>`;
async function myVols() {
  const vols = [];
  for (const v of VOLS) if (canVol(v)) { try { if (await book(v)) vols.push(v); } catch (e) {} }
  return vols;
}
function loadWeak() {
  if (S.weak !== null) return;
  S.weak = [];
  B.weakList(S.user.uid, 8).then((w) => { S.weak = w; if (w.length && /^#\/b\//.test(location.hash)) render(); }).catch(() => {});
}
function viewNoBooks(top) {
  $app.innerHTML = `<div class="lib">${top}<div class="book1"><div class="paper paperink"><div class="page-in">
      <div class="pg-kick"><b>내 책</b></div><p class="pg-muted">${S.admin ? "본문이 아직 없어요. 관리 화면에서 본문 파일을 올려 주세요." : "볼 수 있는 책이 아직 없어요. 관리자에게 문의해 주세요."}</p>
      ${S.admin ? `<a class="pg-go" href="#/admin">관리 화면으로 ${icon("next")}</a>` : ""}</div></div></div></div>`;
}

// ───────── 화면: 서재 (책장) — 책자 표지 그대로 세 권 · 진도 동그라미 · 이어서 외우기
async function viewLibrary() {
  const rid = rendering;
  const vols = await myVols();
  if (rid !== rendering) return;
  const top = libTop(false);
  if (!vols.length) return viewNoBooks(top);
  // 이어서 외우기: 마지막으로 본 본문 → 없으면 첫 책의 아직 안 외운 첫 본문
  const lastV = S.userDoc.last && vols.includes(S.userDoc.last.vol) ? S.userDoc.last.vol : (vols.includes(pref("libVol", "")) ? pref("libVol", "") : vols[0]);
  const D = await libData(lastV).catch(() => null);
  if (rid !== rendering) return;
  const books = vols.map((v) => {
    const b = S.books[v], n = memCount(v), pct = b && b.total ? Math.round((n / b.total) * 100) : 0;
    return `<a class="shelf-b" href="#/b/${v}" aria-label="${esc(VOL_NAME[v])} 펼치기 · 외운 본문 ${n} / ${b ? b.total : 0}">
      <span class="bk3"><span class="bk3-in">
        <span class="bk3-face">${coverSvg(v)}</span>
        <span class="bk3-spine"><span>말씀암송 선포구절 · 제${v}권</span></span>
        <span class="bk3-pages"></span>
        <span class="bk3-back"></span>
      </span></span>
      <span class="shelf-info">${ringSvg(pct)}<span class="shelf-tx"><b>제${v}권</b><small>${v === "3" ? "성벽기도 · " : ""}${b && b.range ? esc(b.range) : ""}</small><small>외운 본문 ${n} / ${b ? b.total : 0}</small></span></span>
      <span class="shelf-go" aria-hidden="true">${icon("next")}</span>
    </a>`;
  }).join("");
  const c = D && D.cont;
  const cont = c ? `<a class="shelf-cont" href="#/p/${lastV}/${c.st.num}/${c.p.no}">
      <span class="sc-tx"><small>이어서 외우기</small><b>${refHtml(c.p.ref)}</b><span>${esc(VOL_NAME[lastV])} · ${esc(c.st.label)}${c.p.topic ? " · " + esc(c.p.topic) : ""}</span></span>
      <span class="sc-go">펼치기 ${icon("next")}</span></a>` : "";
  $app.innerHTML = `<div class="lib shelf">${top}
    <main class="shelf-main">
      <h1 class="shelf-h">어떤 말씀을 외울까요?</h1>
      ${shelfNudge()}
      <div class="shelf-row n${vols.length}">${books}</div>
      <p class="shelf-hint">책을 누르면 단계와 진도가 펼쳐져요</p>
      ${cont}
      <a class="shelf-ver" href="#/settings" aria-label="지금 버전 ${VERSION} · 설정 열기"><span>말씀선포</span><b>버전 ${VERSION}</b><span>${VERSION_DATE}</span></a>
    </main></div>`;
}

// ───────── 화면: 책 한 권 — 펼친 책 (패드·컴퓨터: 두 쪽 펼침 / 폰: 한 쪽씩 넘기기)
async function viewBookPage(vol, fresh) {
  const rid = rendering;
  const vols = await myVols();
  if (rid !== rendering) return;
  loadWeak();
  const top = libTop(true);
  if (!vols.length) return viewNoBooks(top);
  if (!vols.includes(vol)) return go("#/");
  LIB.vol = vol; setPref("libVol", vol);
  // 책장에서 새로 펼치면 맨 앞 쪽부터 (3권은 성막 그림, 1·2권은 단계 · 진도)
  const pages = libPages(vol);
  if (fresh) { LIB.pg = 0; setPref("libPg", "0"); LIB.wpic = LIB.nextPic !== undefined ? LIB.nextPic : vol === "3" && pages[0] === "tab" ? 1 : 0; LIB.nextPic = undefined; }
  if (LIB.pg >= pages.length) LIB.pg = 0;
  const D = await libData(vol);
  if (rid !== rendering) return; // 그새 다른 화면으로 갔으면 그리지 않음
  const tabs = vols.map((v) => {
    const b = S.books[v], pct = b && b.total ? Math.round((memCount(v) / b.total) * 100) : 0;
    const label = VOL_SHORT[v];
    return `<button class="btab" type="button" role="tab" data-libvol="${v}" aria-selected="${v === vol}" aria-label="${esc(VOL_NAME[v])} · 외움 ${pct}%" style="--tabc:${VOL_TAB[v]}">
      <b>${label}</b><span>${spreadMode() ? "" : "외움 "}${pct}%</span></button>`;
  }).join("");
  const contHref = D && D.cont ? `#/p/${vol}/${D.cont.st.num}/${D.cont.p.no}` : "#/";
  if (spreadMode()) {
    // 본문 화면과 같은 펼친 책 — 책 고르기 색인은 왼쪽 쪽 위에
    const nav = `<nav class="tabs-top mode-tabs book-tabs" role="tablist" aria-label="책 고르기">${tabs}</nav>`;
    if (vol === "3" && LIB.wpic && pages[0] === "tab") {
      const P = tabSpreadView(LIB.wpic === 2 ? "pins0" : "set", LIB.pinSel || 1);
      if (LIB.wpic === 2) tabFirstPassage(P.it).then((fp) => { const g = document.getElementById("tpGo"); if (g && fp) g.innerHTML = `<a class="btn tp-go" href="#/p/3/${fp.num}/${fp.no}">이 말씀 외우러 가기 · ${esc(fp.label)} ${icon("next")}</a>`; });
      return;
    }
    const left = D ? `<div class="ob-back ob-runhead">${esc(VOL_NAME[vol])} · 단계와 진도</div>${libStagesPage(vol, D)}` : "";
    const right = D ? `<div class="page-in lib-cont">${libContPage(vol, D)}</div>` : "";
    const t3 = vol === "3" && pages[0] === "tab";
    $app.innerHTML = openBook(top, `<div class="page-in">${left}</div>`, right, t3 ? tabBookTabs(0) : nav, esc(VOL_NAME[vol]), "이어서 외우기", t3 ? "lib-ob tab-ob" : "lib-ob");
  } else {
    const cur = pages[LIB.pg], nxt = pages[(LIB.pg + 1) % pages.length];
    const body = !D ? "" : cur === "tab" ? libTabPage() : cur === "cont" ? libContPage(vol, D) : libStagesPage(vol, D);
    $app.innerHTML = `<div class="lib">${top}
      <div class="tabs-top" role="tablist" aria-label="책 고르기">${tabs}</div>
      <div class="book1"><div class="paper paperink" id="libPages">
        <div class="page-in${cur === "tab" ? " pg-tab" : ""}">
          <div class="pg-body">${body}</div>
          <div class="pg-actions">
            <button class="pg-flip" type="button" data-act="libflip">${LIB.pg === pages.length - 1 ? "↖ " + LIB_PG_NAME[nxt] : LIB_PG_NAME[nxt] + " ↗"}</button>
            <a class="pg-go" href="${contHref}">이어서 외우기 ${icon("next")}</a>
          </div>
          <div class="pg-dots" aria-hidden="true">${pages.map((x, k) => `<i class="${k === LIB.pg ? "on" : ""}"></i>`).join("")}</div>
        </div>
      </div></div></div>`;
  }
  fitAll();
}

// ───────── 3권 성막 그림 (책자의 두 그림 · 번호로 보기 · 기구 하나씩 크게)
// 그림 파일은 tab/ 폴더: 처음엔 작은 그림, 크게 볼 때만 큰 그림을 내려받음 (앱이 처음 켜질 때 느려지지 않게)
const TAB_ITEMS = [
  // n, 열쇠, 이름, 자리, 예수님 말씀, 성경, 본문 소제목, 전경 그림 위 점(%) · 바깥 번호표 자리(px, 390×250 기준), 책자 기구 그림 자리(mm), 책자 전경 번호표(mm)
  { n: 1, key: "gate", name: "문", place: "뜰 · 동쪽", line: "예수님은 문이십니다", ref: "요 10:9 · 시 100", group: "문", sx: 84.64, sy: 74.21, lx: 360, ly: 196, r: [270, 99.84, 28, 24.32], b: [260.4, 132, 16] },
  { n: 2, key: "altar", name: "번제단", place: "뜰", line: "예수님은 하나님의 어린양이시며, 그분이 흘리신 피를 믿음으로 우리는 구원받습니다", ref: "벧전 1:19 · 롬 3:25", group: "번제단", sx: 74.22, sy: 59.08, lx: 360, ly: 120, r: [225, 85.21, 42, 41.58], b: [260.4, 110, 20] },
  { n: 3, key: "laver", name: "물두멍", place: "뜰", line: "예수님은 우리를 정결케 하시는 생명수이십니다", ref: "렘 2:13 · 요일 1:9", group: "물두멍", sx: 57.62, sy: 56.64, lx: 238, ly: 16, r: [181, 96.09, 34, 31.81], b: [166.53, 42, 20] },
  { n: 4, key: "table", name: "떡상", place: "성소", line: "예수님은 생명의 떡이십니다", ref: "요 6:47-51", group: "떡상", sx: 40.39, sy: 37.89, lx: 180, ly: 16, r: [100.36, 73, 31.27, 26], b: [135.55, 42, 16] },
  { n: 5, key: "lamp", name: "금촛대", place: "성소", line: "예수님은 세상의 빛이십니다", ref: "요 8:12", group: "금촛대", sx: 40.39, sy: 48.04, lx: 22, ly: 176, r: [102.88, 118.5, 26.24, 25], b: [42.65, 114, 20] },
  { n: 6, key: "incense", name: "금향단", place: "성소", line: "예수님은 우리를 위해 간구하시는 대제사장이십니다", ref: "히 7:24-26", group: "금향단", sx: 32.88, sy: 39.55, lx: 22, ly: 132, r: [77.5, 97.89, 21, 24.22], b: [42.65, 98, 20] },
  { n: 7, key: "veil", name: "휘장", place: "성소와 지성소 사이", line: "예수님의 몸은 휘장입니다", ref: "히 10:19-22", group: "", sx: 28.12, sy: 29.30, lx: 122, ly: 16, r: [52, 97.51, 20, 20.99], b: [105.55, 42, 16] },
  { n: 8, key: "ark", name: "언약궤 · 속죄소", place: "지성소", line: "속죄소에 뿌려진 예수님의 보혈, 하나님 아버지의 우편에 앉아계신 예수님", ref: "히 9:11-12 · 엡 1:19-21 · 골 3:1-3", group: "", sx: 19.53, sy: 32.71, lx: 22, ly: 88, r: [15, 95.54, 38, 24.92], b: [33.3, 82, 30] }
];
const TAB_PIC = {
  1: { name: "기구 그림", sub: "여덟 기구가 말하는 예수님", s: "tab/set1_s.jpg", m: "tab/set1_m.jpg", hr: "tab/set1.jpg", ar: 308 / 216 },
  2: { name: "성막 전경", sub: "광야에 세워진 성막을 한눈에", s: "tab/set2_s.jpg", m: "tab/set2_m.jpg", hr: "tab/set2.jpg", ar: 308 / 216 },
  3: { name: "전경 그림만", sub: "", s: "tab/scene_m.jpg", m: "tab/scene_m.jpg", hr: "tab/scene.jpg", ar: 1.5 }
};
const tabItem = (n) => TAB_ITEMS[Math.min(8, Math.max(1, Number(n) || 1)) - 1];
const tabImg = (it, big) => `tab/${it.key}${big ? "" : "_s"}.webp`;
// 본문 소제목(예: '성소 · 금촛대')으로 기구 찾기
const tabOfPassage = (vol, p) => {
  if (vol !== "3" || !p || !p.group) return null;
  const g = String(p.group).split("·").pop().trim();
  return TAB_ITEMS.find((it) => it.group && it.group === g) || null;
};
// 기구 → 그 기구 본문이 처음 나오는 곳 (3권 11~16단계)
async function tabFirstPassage(it) {
  if (!it.group || !canVol("3")) return null;
  const b = await book("3").catch(() => null);
  if (!b) return null;
  for (const s of b.stages) {
    const st = await stage("3", s.num).catch(() => null);
    const p = st && st.passages.find((x) => x.group && String(x.group).split("·").pop().trim() === it.group);
    if (p) return { num: st.num, no: p.no, label: st.label };
  }
  return null;
}

// 폰: 3권을 펼치면 먼저 보이는 '성막 그림' 쪽
function libTabPage() {
  const card = (k, link, btn, dark) => `<a class="tp-card" href="${link}">
      <img src="${TAB_PIC[k].s}" alt="성막 ${TAB_PIC[k].name}" loading="lazy" width="800" height="561">
      <span class="tp-cap"><span><b>${k} · ${TAB_PIC[k].name}</b><small>${TAB_PIC[k].sub}</small></span><span class="tp-btn${dark ? " dark" : ""}">${btn}</span></span></a>`;
  return `<div class="pg-kick"><b>제3권 · 성벽기도</b> · 11~16단계</div>
    <h2 class="tp-h">은혜의 성전 — 성막 그림</h2>
    <p class="pg-muted tp-p">3권은 성막을 따라 외워요. 두 그림을 먼저 보고 시작해요. 그림을 누르면 크게 볼 수 있어요.</p>
    ${card(1, "#/t/zoom/1", `크게 보기 ${icon("zoom")}`)}
    ${card(2, "#/t/pins/1", `번호로 보기 ${icon("next")}`, true)}
    <a class="tp-more" href="#/t/item/1">${icon("zoom")} 기구 하나씩 크게 보기</a>`;
}

// ── 패드 · 컴퓨터: 3권 성막 그림도 다른 화면과 똑같은 펼친 책 두 쪽 (바깥 크기 같게, 안을 그림과 글로 채움)
// 위쪽 색인: 왼쪽 쪽 위 = 책 고르기, 오른쪽 쪽 위 = 1 기구 그림 · 2 성막 전경 · 단계 · 진도
function tabBookTabs(cur) {
  const vols = VOLS.filter((v) => canVol(v) && S.books[v]).map((v) => {
    const b = S.books[v], pct = b && b.total ? Math.round((memCount(v) / b.total) * 100) : 0;
    return `<button class="btab" type="button" role="tab" data-libvol="${v}" aria-selected="${v === "3"}" aria-label="${esc(VOL_NAME[v])} · 외움 ${pct}%" style="--tabc:${VOL_TAB[v]}"><b>${VOL_SHORT[v]}</b><span>${pct}%</span></button>`;
  }).join("");
  const pic = [[1, "1 · 기구 그림"], [2, "2 · 성막 전경"], [0, "단계 · 진도"]].map(([k, l]) =>
    `<button class="btab" type="button" role="tab" data-act="tabpic" data-v="${k}" aria-selected="${cur === k}" style="--tabc:${k === 0 ? "#16302A" : k === 1 ? "#2F5D4E" : "#1F4A44"}"><b>${l}</b></button>`).join("");
  return `<div class="tab-tabs"><nav class="tabs-top mode-tabs book-tabs" role="tablist" aria-label="책 고르기">${vols}</nav><nav class="tabs-top mode-tabs pic-tabs" role="tablist" aria-label="3권 성막 그림">${pic}</nav></div>`;
}
const tabHead = (k, title, sub) => `<div class="tw-head"><span class="tw-kick">성막 · 예수 그리스도</span><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ""}</div>`;
// 1 · 기구 그림: 왼쪽 = 책자 그림(기구에 손을 올리면 그 기구가 떠오름), 오른쪽 = 여덟 기구 목록 (읽기 좋은 큰 글자)
function tabSetPages() {
  const hot = TAB_ITEMS.map((it) => { const [x, y, w, h] = it.r;
    return `<a class="tp-hot box" href="#/t/item/${it.n}" data-n="${it.n}" style="left:${x / 3.08}%;top:${y / 2.16}%;width:${w / 3.08}%;height:${h / 2.16}%" aria-label="${esc(it.name)} 크게 보기"></a>`; }).join("");
  // 손을 올리면 그 기구가 제자리에서 크게 커져 나옴 (그림 안에서 넘치지 않게 자리 맞춤, 단위 mm · 책자 308×216)
  const pop = TAB_ITEMS.map((it) => { const [x, y, w, h] = it.r, cap = 34;
    const sc = Math.min(4.2, 124 / h, 156 / w), bw = w * sc, bh = h * sc, cx = x + w / 2, cy = y + h / 2;
    const L = Math.max(8, Math.min(308 - 8 - bw, cx - bw / 2)), T = Math.max(8, Math.min(216 - 8 - bh - cap, cy - bh / 2 - cap / 2));
    return `<div class="tp-pop" data-n="${it.n}" aria-hidden="true" style="left:${(L / 3.08).toFixed(2)}%;top:${(T / 2.16).toFixed(2)}%;width:${(bw / 3.08).toFixed(2)}%;height:${(bh / 2.16).toFixed(2)}%;--s:${(1 / sc).toFixed(3)};transform-origin:${((cx - L) / bw * 100).toFixed(1)}% ${((cy - T) / bh * 100).toFixed(1)}%">
      <img src="${tabImg(it)}" data-big="${tabImg(it, true)}" alt=""></div>`; }).join("");
  const left = `${tabHead(1, "예수 그리스도 안에 있는 은혜의 성전", "예수님의 몸이 성전입니다. (요 2:19-21)")}
    <div class="tw-pic"><img src="${TAB_PIC[1].m}" alt="성막 기구 그림 — 책자 그대로" width="2000" height="1403"><i class="tp-scrim" aria-hidden="true"></i>${pop}<div class="tp-popcap" aria-hidden="true"><b></b><span></span></div>${hot}
      <a class="tpic-zoom" href="#/t/zoom/1">${icon("zoom")} 크게 보기</a></div>
    <p class="tw-tip">기구에 손가락(마우스)을 올리거나 누르면 그 기구를 크게 볼 수 있어요</p>
    <blockquote class="tw-quote">그러므로 우리는 긍휼하심을 받고 때를 따라 돕는 은혜를 얻기 위하여 은혜의 보좌 앞에 담대히 나아갈 것이니라<cite>히 4:16</cite></blockquote>`;
  const right = `<div class="tw-listh"><b>여덟 기구와 예수님</b><span>문에서 지성소까지 · 누르면 크게</span></div>
    <div class="tw-list">${TAB_ITEMS.map((it) => `<a class="tw-row" href="#/t/item/${it.n}" data-n="${it.n}">
      <span class="tw-th"><img src="${tabImg(it)}" alt="" loading="lazy"></span>
      <span class="tw-tx"><small><i>${it.n}</i><strong>${esc(it.name)}</strong>${esc(it.place)}<em>${esc(it.ref)}</em></small><b>${esc(it.line)}</b></span></a>`).join("")}</div>`;
  return { left, right };
}
// 2 · 성막 전경: 왼쪽 = 전경 그림(번호는 그림 바깥), 오른쪽 = 고른 기구의 말씀 · 외울 단계 · 여덟 기구 고르기
function tabFig(sel, nums) {
  return `<svg class="tp-fig" viewBox="0 0 390 250" role="group" aria-label="성막 전경 — 번호를 눌러 기구 보기">
    <defs><clipPath id="tpClip"><rect x="45" y="36" width="300" height="200" rx="6"/></clipPath></defs>
    <image href="tab/scene_m.jpg" x="45" y="36" width="300" height="200" preserveAspectRatio="xMidYMid slice" clip-path="url(#tpClip)"/>
    ${nums ? TAB_ITEMS.map((x) => { const on = x.n === sel, dx = 45 + x.sx * 3, dy = 36 + x.sy * 2, c = on ? "#C2410C" : "#1E3932";
      return `<g aria-hidden="true"><line x1="${x.lx}" y1="${x.ly}" x2="${dx}" y2="${dy}" stroke="#FFFFFF" stroke-width="2.2" opacity=".8"/>
        <line x1="${x.lx}" y1="${x.ly}" x2="${dx}" y2="${dy}" stroke="${c}" stroke-width="1" stroke-dasharray="3 2"/>
        <circle cx="${dx}" cy="${dy}" r="${on ? 5 : 3.6}" fill="#FFFFFF"/><circle cx="${dx}" cy="${dy}" r="${on ? 3.2 : 2.1}" fill="${c}"/></g>`; }).join("")
      + TAB_ITEMS.map((x) => { const on = x.n === sel;
      return `<g class="tp-pin" data-pin="${x.n}" role="button" tabindex="0" aria-label="${x.n} ${esc(x.name)}" aria-pressed="${on}"><circle cx="${x.lx}" cy="${x.ly}" r="16" fill="transparent"/>
        <circle class="pc" cx="${x.lx}" cy="${x.ly}" r="13" fill="${on ? "#C2410C" : "#1E3932"}" stroke="#FFFFFF" stroke-width="2"/><text x="${x.lx}" y="${x.ly + 4.3}" text-anchor="middle">${x.n}</text></g>`; }).join("") : ""}
  </svg>`;
}
function tabPinsPages(sel) {
  const it = tabItem(sel), i = it.n - 1, prev = TAB_ITEMS[(i + 7) % 8], next = TAB_ITEMS[(i + 1) % 8];
  const nums = pref("tabNums", "1") !== "0";
  const left = `${tabHead(2, "성막 전경 — 번호를 눌러 보기", "광야에 세워진 성막 · 문에서 지성소까지")}
    <div class="tw-fig">${tabFig(it.n, nums)}<a class="tpic-zoom" href="#/t/zoom/3">${icon("zoom")} 크게 보기</a></div>
    <div class="tw-figbar"><button class="chip small" type="button" data-act="tabnums">${nums ? "번호 끄기" : "번호 켜기"}</button>
      <span>책자 그림 그대로: <a href="#/t/zoom/2">성막 전경</a> · <a href="#/t/zoom/1">기구 그림</a></span></div>
    <div class="tw-pickh">여덟 기구 고르기 <span>그림의 번호를 눌러도 돼요</span></div>
    <div class="tw-pick" role="group" aria-label="기구 고르기">${TAB_ITEMS.map((x) => `<button type="button" data-pin="${x.n}" aria-pressed="${x.n === it.n}"><img src="${tabImg(x)}" alt="" loading="lazy"><span><i>${x.n}</i>${esc(x.name.split(" · ")[0])}</span></button>`).join("")}</div>`;
  const right = `<div class="tw-detail">
      <a class="tw-big" href="#/t/item/${it.n}" aria-label="${esc(it.name)} 크게 보기"><img src="${tabImg(it, true)}" alt=""><i>${icon("zoom")}</i></a>
      <span class="tw-place"><i>${it.n}</i>${esc(it.place)}</span>
      <h2 class="tw-name">${esc(it.name)}</h2>
      <p class="tw-line">${esc(it.line)}</p>
      <span class="tw-ref">${esc(it.ref)}</span>
      <div id="tpGo" class="tw-go">${it.group ? "" : `<p class="tp-none">그림에서 함께 보는 기구예요. 3권 단계에는 이 기구의 본문이 따로 없어요.</p>`}</div>
      <div class="tw-pn"><button class="linkbtn" type="button" data-pin="${prev.n}">‹ ${esc(prev.name)}</button><button class="linkbtn" type="button" data-pin="${next.n}">${esc(next.name)} ›</button></div>
    </div>`;
  return { left, right, it, prev, next };
}
// 기구 하나: 왼쪽 = 크게 (두 손가락 · 휠 · ±), 오른쪽 = 말씀 · 외울 단계 · 다른 기구
function tabItemPages(n) {
  const it = tabItem(n), i = it.n - 1, prev = TAB_ITEMS[(i + 7) % 8], next = TAB_ITEMS[(i + 1) % 8];
  const left = `<div class="tw-zoom"><div class="tv-stage tw-stage" id="tvStage"><img id="tvImg" src="${tabImg(it)}" data-ar="1" alt="${esc(it.name)}" draggable="false"></div>
      <div class="tw-zctl"><button type="button" data-act="tvz" data-v="0.66" aria-label="작게">−</button><button type="button" class="pct" data-act="tvz" data-v="0" id="tvPct">100%</button><button type="button" data-act="tvz" data-v="1.5" aria-label="크게">+</button></div>
      <p class="tw-tip">두 손가락으로 벌리거나 두 번 톡 · 마우스 휠 · 끌어서 옮기기</p></div>`;
  const right = `<div class="tw-detail">
      <span class="tw-place"><i>${it.n}</i>${esc(it.place)}</span>
      <h2 class="tw-name">${esc(it.name)}</h2>
      <p class="tw-line">${esc(it.line)}</p>
      <span class="tw-ref">${esc(it.ref)}</span>
      <div id="tvGo" class="tw-go"></div>
      <a class="tw-link" href="#/t/pins/${it.n}">${icon("next")} 성막 전경에서 이 기구 보기</a>
    </div>
    <div class="tw-pick" role="group" aria-label="기구 고르기">${TAB_ITEMS.map((x) => `<a href="#/t/item/${x.n}" data-nav="replace" aria-current="${x.n === it.n}"><img src="${tabImg(x)}" alt="" loading="lazy"><span><i>${x.n}</i>${esc(x.name.split(" · ")[0])}</span></a>`).join("")}</div>`;
  return { left, right, it, prev, next };
}
function tabSpreadView(mode, n) {
  const top = mode === "set" || mode === "pins0" ? libTop(true) : topBar(`3권 · <b>성막 그림</b>`, tabBack());
  const cur = mode === "item" ? 1 : mode === "set" ? 1 : 2;
  const P = mode === "set" ? tabSetPages() : mode === "item" ? tabItemPages(n) : tabPinsPages(n);
  const fl = mode === "set" ? "성막 그림 1 / 2" : mode === "item" ? `기구 ${P.it.n} / 8` : "성막 그림 2 / 2";
  const fr = mode === "set" ? `<button class="linkbtn" type="button" data-act="tabpic" data-v="2">다음 쪽 · 성막 전경 ›</button>`
    : mode === "item" ? `<a class="linkbtn" href="#/t/item/${P.prev.n}" data-nav="replace">‹ ${esc(P.prev.name)}</a><span class="sep">·</span><a class="linkbtn" href="#/t/item/${P.next.n}" data-nav="replace">${esc(P.next.name)} ›</a>`
    : `<button class="linkbtn" type="button" data-act="tabpic" data-v="0">다음 쪽 · 단계 · 진도 ›</button>`;
  $app.innerHTML = openBook(top, `<div class="tw-page">${P.left}</div>`, `<div class="tw-page">${P.right}</div>`, tabBookTabs(cur), fl, fr, "tab-ob tw-" + mode);
  // 그림의 기구 · 오른쪽 목록에 손(마우스)을 올리면 왼쪽 그림에서 그 기구가 크게 커져 나옴
  const pic = $app.querySelector(".tw-pic");
  if (pic) {
    const show = (n, on) => {
      const p = pic.querySelector(`.tp-pop[data-n="${n}"]`); if (!p) return;
      if (on) { const im = p.querySelector("img"); if (im.dataset.big) { const b = new Image(); b.onload = () => { im.src = b.src; }; b.src = im.dataset.big; im.dataset.big = ""; } }
      p.classList.toggle("on", on); pic.classList.toggle("popping", !!pic.querySelector(".tp-pop.on"));
      if (on) { const it = tabItem(n), c = pic.querySelector(".tp-popcap"); c.querySelector("b").textContent = `${it.n} · ${it.name}`; c.querySelector("span").textContent = it.line; }
    };
    const fine = matchMedia("(hover: hover)").matches;
    $app.querySelectorAll(".tp-hot[data-n], .tw-row[data-n]").forEach((el) => {
      if (fine) { el.addEventListener("pointerenter", () => show(el.dataset.n, true)); el.addEventListener("pointerleave", () => show(el.dataset.n, false)); }
      el.addEventListener("focus", () => show(el.dataset.n, true)); el.addEventListener("blur", () => show(el.dataset.n, false));
    });
  }
  return P;
}

// ── 크게 보기: 두 손가락으로 벌리기 · 두 번 톡 · 끌어서 옮기기 · 마우스 휠 · +/− 단추
function zoomer(box, img, max, onScale) {
  const Z = { s: 1, x: 0, y: 0, b: null };
  const pts = new Map(); let g = null, tap = { t: 0, x: 0, y: 0 }, moved = 0;
  const base = () => {
    const bw = box.clientWidth, bh = box.clientHeight, ar = (img.naturalWidth && img.naturalHeight) ? img.naturalWidth / img.naturalHeight : Number(img.dataset.ar) || 1.4;
    let w = bw, h = bw / ar; if (h > bh) { h = bh; w = bh * ar; }
    return { bw, bh, w, h };
  };
  const clamp = () => {
    const b = Z.b, W = b.w * Z.s, H = b.h * Z.s;
    Z.x = W <= b.bw ? (b.bw - W) / 2 : Math.min(0, Math.max(b.bw - W, Z.x));
    Z.y = H <= b.bh ? (b.bh - H) / 2 : Math.min(0, Math.max(b.bh - H, Z.y));
  };
  const apply = () => { img.style.transform = `translate3d(${Z.x}px,${Z.y}px,0) scale(${Z.s})`; onScale && onScale(Z.s); };
  const at = (ns, cx, cy) => {
    ns = Math.min(max, Math.max(1, ns));
    Z.x = cx - (cx - Z.x) * (ns / Z.s); Z.y = cy - (cy - Z.y) * (ns / Z.s); Z.s = ns; clamp(); apply();
  };
  const layout = () => {
    const old = Z.b; Z.b = base();
    img.style.width = Z.b.w + "px"; img.style.height = Z.b.h + "px";
    if (!old) { Z.x = (Z.b.bw - Z.b.w) / 2; Z.y = (Z.b.bh - Z.b.h) / 2; }
    clamp(); apply();
  };
  const rel = (e) => { const r = box.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  box.addEventListener("pointerdown", (e) => {
    box.setPointerCapture && box.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, rel(e)); moved = 0;
    if (pts.size === 2) { const [a, c] = [...pts.values()]; g = { d: Math.hypot(a[0] - c[0], a[1] - c[1]) || 1, s: Z.s, m: [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2], x: Z.x, y: Z.y }; }
    else if (pts.size === 1) { const p = rel(e); g = { p, x: Z.x, y: Z.y }; }
  });
  box.addEventListener("pointermove", (e) => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, rel(e));
    if (pts.size >= 2 && g && g.d) {
      const [a, c] = [...pts.values()], d = Math.hypot(a[0] - c[0], a[1] - c[1]), m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2];
      const ns = Math.min(max, Math.max(1, g.s * d / g.d));
      Z.x = m[0] - (g.m[0] - g.x) * (ns / g.s); Z.y = m[1] - (g.m[1] - g.y) * (ns / g.s); Z.s = ns; clamp(); apply(); moved = 9;
    } else if (g && g.p) {
      const p = rel(e), dx = p[0] - g.p[0], dy = p[1] - g.p[1]; moved = Math.max(moved, Math.abs(dx) + Math.abs(dy));
      if (Z.s > 1) { Z.x = g.x + dx; Z.y = g.y + dy; clamp(); apply(); }
    }
  });
  const end = (e) => {
    if (!pts.has(e.pointerId)) return;
    const p = pts.get(e.pointerId); pts.delete(e.pointerId);
    if (pts.size === 1) { const q = [...pts.values()][0]; g = { p: q, x: Z.x, y: Z.y }; return; }
    g = null;
    if (moved < 8 && e.type === "pointerup") {
      const now = Date.now();
      if (now - tap.t < 320 && Math.abs(p[0] - tap.x) < 30 && Math.abs(p[1] - tap.y) < 30) { at(Z.s > 1.05 ? 1 : 2.5, p[0], p[1]); tap.t = 0; }
      else tap = { t: now, x: p[0], y: p[1] };
    }
  };
  box.addEventListener("pointerup", end); box.addEventListener("pointercancel", end);
  box.addEventListener("wheel", (e) => { e.preventDefault(); const [cx, cy] = rel(e); at(Z.s * (e.deltaY < 0 ? 1.18 : 1 / 1.18), cx, cy); }, { passive: false });
  if (img.complete) layout(); else img.addEventListener("load", layout, { once: true });
  return {
    layout, zoom: (f) => { const b = Z.b || base(); at(f === 0 ? 1 : Z.s * f, b.bw / 2, b.bh / 2); },
    swap: (src) => { const hi = new Image(); hi.onload = () => { img.src = src; }; hi.src = src; }
  };
}
window.addEventListener("resize", () => { if (S.zoom) setTimeout(() => S.zoom && S.zoom.layout(), 60); });

// ── 화면: #/t/zoom/1|2|3 — 책자 그림 크게 보기
// ── 화면: #/t/item/1~8 — 기구 하나씩 크게 보기
// ── 화면: #/t/pins/1~8 — 성막 전경에서 번호로 보기
const tabBack = () => S.tabFrom || "#/b/3";
function viewTabZoom(k) {
  const P = TAB_PIC[k] || TAB_PIC[1];
  k = TAB_PIC[k] ? Number(k) : 1;
  $app.innerHTML = `<div class="tv">
    <header class="tv-top"><a class="tv-x" href="${tabBack()}" data-act="tabclose" aria-label="닫기">${icon("close")}</a>
      <div class="tv-seg" role="group" aria-label="그림 고르기">${[1, 2, 3].map((n) => `<a href="#/t/zoom/${n}" data-nav aria-pressed="${n === k}">${n === 3 ? "그림만" : TAB_PIC[n].name}</a>`).join("")}</div>
      <span class="tv-sp"></span></header>
    <div class="tv-stage" id="tvStage"><img id="tvImg" src="${P.m}" data-ar="${P.ar}" alt="성막 ${P.name}" draggable="false"></div>
    <div class="tv-ctl"><button type="button" data-act="tvz" data-v="0.66" aria-label="작게">−</button><button type="button" class="pct" data-act="tvz" data-v="0" id="tvPct">100%</button><button type="button" data-act="tvz" data-v="1.5" aria-label="크게">+</button></div>
    <p class="tv-hint">두 손가락으로 벌리거나 두 번 톡 · 끌어서 옮기기${matchMedia("(hover: hover)").matches ? " · 마우스 휠" : ""}</p>
  </div>`;
  const img = document.getElementById("tvImg");
  S.zoom = zoomer(document.getElementById("tvStage"), img, 5, (s) => { const e = document.getElementById("tvPct"); if (e) e.textContent = Math.round(s * 100) + "%"; });
  S.zoom.swap(P.hr);
}
async function viewTabItem(n) {
  if (spreadMode()) {
    const P = tabSpreadView("item", n);
    S.zoom = zoomer(document.getElementById("tvStage"), document.getElementById("tvImg"), 4, (s) => { const e = document.getElementById("tvPct"); if (e) e.textContent = Math.round(s * 100) + "%"; });
    S.zoom.swap(tabImg(P.it, true));
    const rid = rendering, fp = await tabFirstPassage(P.it);
    if (rid === rendering && fp) { const g = document.getElementById("tvGo"); if (g) g.innerHTML = `<a class="btn tp-go" href="#/p/3/${fp.num}/${fp.no}">이 말씀 외우러 가기 · ${esc(fp.label)} ${icon("next")}</a>`; }
    return;
  }
  const it = tabItem(n), i = it.n - 1, prev = TAB_ITEMS[(i + 7) % 8], next = TAB_ITEMS[(i + 1) % 8];
  $app.innerHTML = `<div class="tv tv-item">
    <header class="tv-top"><a class="tv-x" href="${tabBack()}" data-act="tabclose" aria-label="닫기">${icon("close")}</a><span class="tv-pos">${it.n} / 8 · ${esc(it.place)}</span><span class="tv-sp"></span></header>
    <div class="tv-stage" id="tvStage"><img id="tvImg" src="${tabImg(it)}" data-ar="1" alt="${esc(it.name)}" draggable="false">
      <a class="tv-nav l" href="#/t/item/${prev.n}" data-nav aria-label="앞 기구 · ${esc(prev.name)}">${icon("back")}</a>
      <a class="tv-nav r" href="#/t/item/${next.n}" data-nav aria-label="다음 기구 · ${esc(next.name)}">${icon("next")}</a></div>
    <div class="tv-ctl"><button type="button" data-act="tvz" data-v="0.66" aria-label="작게">−</button><button type="button" class="pct" data-act="tvz" data-v="0" id="tvPct">100%</button><button type="button" data-act="tvz" data-v="1.5" aria-label="크게">+</button></div>
    <section class="tv-cap"><b>${esc(it.name)}</b><p>${esc(it.line)}</p><span>${esc(it.ref)}</span><span id="tvGo"></span></section>
    <nav class="tv-strip" aria-label="기구 고르기">${TAB_ITEMS.map((x) => `<a href="#/t/item/${x.n}" data-nav aria-current="${x.n === it.n}" aria-label="${x.n} ${esc(x.name)}"><img src="${tabImg(x)}" alt="" loading="lazy"></a>`).join("")}</nav>
  </div>`;
  const img = document.getElementById("tvImg");
  S.zoom = zoomer(document.getElementById("tvStage"), img, 4, (s) => { const e = document.getElementById("tvPct"); if (e) e.textContent = Math.round(s * 100) + "%"; });
  S.zoom.swap(tabImg(it, true));
  const rid = rendering, fp = await tabFirstPassage(it);
  if (rid === rendering && fp) { const g = document.getElementById("tvGo"); if (g) g.innerHTML = `<a class="tv-go" href="#/p/3/${fp.num}/${fp.no}">이 말씀 외우러 가기 · ${esc(fp.label)}</a>`; }
}
async function viewTabPins(n) {
  if (spreadMode()) {
    const P = tabSpreadView("pins", n); LIB.pinSel = P.it.n;
    const rid = rendering, fp = await tabFirstPassage(P.it);
    if (rid === rendering && fp) { const g = document.getElementById("tpGo"); if (g) g.innerHTML = `<a class="btn tp-go" href="#/p/3/${fp.num}/${fp.no}">이 말씀 외우러 가기 · ${esc(fp.label)} ${icon("next")}</a>`; }
    return;
  }
  const it = tabItem(n), i = it.n - 1, prev = TAB_ITEMS[(i + 7) % 8], next = TAB_ITEMS[(i + 1) % 8];
  const nums = pref("tabNums", "1") !== "0";
  const fig = `<svg class="tp-fig" viewBox="0 0 390 250" role="group" aria-label="성막 전경 — 번호를 눌러 기구 보기">
    <defs><clipPath id="tpClip"><rect x="45" y="36" width="300" height="200" rx="6"/></clipPath></defs>
    <image href="tab/scene_m.jpg" x="45" y="36" width="300" height="200" preserveAspectRatio="xMidYMid slice" clip-path="url(#tpClip)"/>
    ${nums ? TAB_ITEMS.map((x) => { const on = x.n === it.n, dx = 45 + x.sx * 3, dy = 36 + x.sy * 2, c = on ? "#C2410C" : "#1E3932";
      return `<g class="tp-l${on ? " on" : ""}" aria-hidden="true"><line x1="${x.lx}" y1="${x.ly}" x2="${dx}" y2="${dy}" stroke="#FFFFFF" stroke-width="2.2" opacity=".8"/>
        <line x1="${x.lx}" y1="${x.ly}" x2="${dx}" y2="${dy}" stroke="${c}" stroke-width="1" stroke-dasharray="3 2"/>
        <circle cx="${dx}" cy="${dy}" r="${on ? 5 : 3.6}" fill="#FFFFFF"/><circle cx="${dx}" cy="${dy}" r="${on ? 3.2 : 2.1}" fill="${c}"/></g>`; }).join("")
      + TAB_ITEMS.map((x) => { const on = x.n === it.n;
      return `<g class="tp-pin" data-pin="${x.n}" role="button" tabindex="0" aria-label="${x.n} ${esc(x.name)}" aria-pressed="${on}"><circle cx="${x.lx}" cy="${x.ly}" r="16" fill="transparent"/>
        <circle cx="${x.lx}" cy="${x.ly}" r="13" fill="${on ? "#C2410C" : "#1E3932"}" stroke="#FFFFFF" stroke-width="2"/><text x="${x.lx}" y="${x.ly + 4.3}" text-anchor="middle">${x.n}</text></g>`; }).join("") : ""}
  </svg>`;
  $app.innerHTML = deskPage(topBar(`<b>성막 전경</b> · 번호로 보기`, tabBack(), `<button class="chip small" type="button" data-act="tabnums">${nums ? "번호 끄기" : "번호 켜기"}</button>`), tome(`
    <div class="tp-pins">
      <div class="tp-figbox">${fig}<a class="tp-zoom" href="#/t/zoom/3" aria-label="그림 크게 보기">${icon("zoom")}</a></div>
      <section class="tp-detail">
        <div class="tp-dh"><a class="tp-thumb" href="#/t/item/${it.n}" aria-label="${esc(it.name)} 그림 크게 보기"><img src="${tabImg(it)}" alt=""><i>${icon("zoom")}</i></a>
          <span><small>${it.n} · ${esc(it.place)}</small><b>${esc(it.name)}</b><em>그림을 누르면 크게 보여요</em></span></div>
        <p class="tp-line">${esc(it.line)}</p><span class="tp-ref">${esc(it.ref)}</span>
        <div id="tpGo">${it.group ? "" : `<p class="tp-none">그림에서 함께 보는 기구예요. 3권 단계에는 이 기구의 본문이 따로 없어요.</p>`}</div>
        <div class="tp-pn"><a href="#/t/pins/${prev.n}" data-nav>‹ ${esc(prev.name)}</a><a href="#/t/pins/${next.n}" data-nav>${esc(next.name)} ›</a></div>
      </section>
    </div>
    <p class="muted tp-note">책자 그림 그대로 보려면 <a href="#/t/zoom/2">성막 전경 크게 보기</a> · <a href="#/t/zoom/1">기구 그림 크게 보기</a></p>`));
  const rid = rendering, fp = await tabFirstPassage(it);
  if (rid === rendering && fp) { const g = document.getElementById("tpGo"); if (g) g.innerHTML = `<a class="btn tp-go" href="#/p/3/${fp.num}/${fp.no}">이 말씀 외우러 가기 · ${esc(fp.label)} ${icon("next")}</a>`; }
}
async function viewTab(kind, n) {
  if (!canVol("3")) return go("#/");
  if (kind === "zoom") return viewTabZoom(Number(n) || 1);
  if (kind === "item") return viewTabItem(n);
  return viewTabPins(n);
}
// 본문 위 작은 기구 그림 (3권 · 그 기구의 본문일 때)
function tabStrip(vol, p) {
  const it = tabOfPassage(vol, p);
  if (!it) return "";
  return `<a class="tp-strip" href="#/t/pins/${it.n}"><img src="${tabImg(it)}" alt="" loading="lazy"><span><small>${esc(it.place)} · ${it.n} ${esc(it.name)}</small><b>${esc(it.line)}</b><small>${esc(it.ref)}</small></span><em>그림에서 ${icon("next")}</em></a>`;
}

// 책 바꾸기 · 쪽 넘기기: 효과 없이 바로 바뀜 (폰에서 멈칫거리지 않게)
function libTurn(change) { change(); render(); }
// 책의 한 줄이 한 줄로 보이도록 글자 크기 자동 맞춤 (최소 82%)
function fitAll() {
  document.querySelectorAll("[data-fit]").forEach((box) => {
    box.style.removeProperty("--fit");
    const lines = [...box.querySelectorAll(".ln")];
    if (!lines.length) return;
    box.classList.add("measuring");
    let ratio = 1;
    for (const l of lines) { if (l.scrollWidth > l.clientWidth + 1) ratio = Math.min(ratio, l.clientWidth / l.scrollWidth); }
    box.classList.remove("measuring");
    if (ratio < 1) box.style.setProperty("--fit", String(Math.max(0.82, Math.floor(ratio * 100) / 100)));
    box.classList.toggle("clip", box.scrollHeight > box.clientHeight + 2);
  });
}

// ───────── 화면: 책 (단계 목록)
// 책장에서 책을 누르면: 그 책의 '단계 · 진도' 쪽 (폰은 옆으로 넘기면 '지금 외우는 본문' 쪽)
async function viewBook(vol, fresh) {
  if (!canVol(vol)) return go("#/");
  return viewBookPage(vol, fresh);
}

function viewEmpty(back) {
  notePage(back, "본문이 아직 없어요",
    S.admin ? "관리 화면에서 본문 파일을 올려 주세요." : "관리자가 본문을 올리면 볼 수 있어요.",
    S.admin ? '<a class="btn" href="#/admin">관리 화면으로</a>' : "");
}

// ───────── 단계 구절표 (책과 같은 녹색 상자 · 소주제)
function stageList(vol, st, curNo) {
  let out = "", lastg = null, lastt = null;
  for (const p of st.passages) {
    if (p.group && p.group !== lastg) { out += `<span class="g-head">${esc(p.group)}</span>`; lastg = p.group; lastt = null; }
    if (p.topic && p.topic !== lastt) { out += `<span class="t-head">${esc(p.topic)}</span>`; lastt = p.topic; }
    if (p.sub) out += `<span class="s-head">[${esc(p.sub)}]</span>`;
    const on = memorized(p.id), cur = p.no === curNo;
    out += `<a class="srow" href="#/p/${vol}/${st.num}/${p.no}" ${cur ? 'aria-current="true"' : ""}>
      <span class="no">${p.no}</span><span class="ref">${refHtml(p.ref)}${p.note ? `<small>${esc(p.note)}</small>` : ""}</span>
      <span class="nv">${p.verses.length}절</span>
      <span class="ck${on ? " on" : ""}" aria-label="${on ? "외움" : "아직"}">${on ? icon("check") : ""}</span></a>`;
  }
  const bk = S.books[vol], testi = bk && bk.testimony && bk.stages && bk.stages[bk.stages.length - 1].num === st.num;
  if ((st.lists || []).length || testi) out += `<span class="g-head">부록</span>`;
  (st.lists || []).forEach((l, k) => {
    out += `<span class="t-head">${esc(l.title)}</span><a class="srow" href="#/l/${vol}/${st.num}/${k + 1}">
      <span class="no"></span><span class="ref">회개 기도</span><span class="nv"></span><span></span></a>`;
  });
  if (testi) out += `<a class="srow" href="#/x/${vol}/testimony"><span class="no"></span><span class="ref">${esc(bk.testimony.title)}</span><span class="nv"></span><span></span></a>`;
  return `<div class="slist">${out}</div>`;
}

function stageHead(vol, st, b) {
  const nverse = st.passages.reduce((a, p) => a + p.verses.length, 0);
  return `<div class="page-h"><span class="kicker">${st.lang === "en" ? "STEP" : "단계 구절"}</span><h1>${esc(st.label)}</h1>
    <div class="meta">${esc(VOL_SHORT[vol])} · 본문 ${st.passages.length}개 · ${nverse}절 · 외운 본문 ${memCountStage(vol, st.num)}</div></div>`;
}

// 두 쪽 펼친 책은 가로로 넓은 화면(패드 가로 · 컴퓨터)에서만. 폰 · 패드 세로는 한 쪽씩 세로로 길게
const wide = () => matchMedia("(min-width: 900px) and (orientation: landscape) and (min-height: 560px)").matches;

async function viewStage(vol, num) {
  if (!canVol(vol)) return go("#/");
  const rid = rendering;
  const [b, st] = await Promise.all([book(vol), stage(vol, num)]);
  if (rid !== rendering) return; // 그새 다른 화면으로 갔으면 그리지 않음
  if (!b || !st) return viewEmpty("#/b/" + vol);
  if (wide()) {
    // 패드 가로 · 컴퓨터: 펼친 책 — 왼쪽 구절표 + 오른쪽 시작 안내
    const first = st.passages.find((p) => !memorized(p.id)) || st.passages[0];
    const done = memCountStage(vol, num), w = st.passages.length ? Math.round((done / st.passages.length) * 100) : 0;
    const right = `<div class="ob-intro">
        <div class="crumb">${esc(VOL_NAME[vol])}</div>
        <h1 class="ptitle">${esc(st.label)}</h1>
        <div class="intro-prog"><span class="ps-bar"><i style="width:${w}%"></i></span><span>외운 본문 <b>${done}</b> / ${st.passages.length}</span></div>
        <p class="muted">왼쪽 구절표에서 본문을 고르거나, 아직 외우지 않은 본문부터 시작하세요.</p>
        <div class="tools"><a class="btn" href="#/p/${vol}/${num}/${first.no}">${refHtml(first.ref)}부터 외우기 ${icon("next")}</a></div>
      </div>`;
    $app.innerHTML = openBook(topBar(`${esc(VOL_SHORT[vol])} · <b>${esc(st.label)}</b>`, "#/b/" + vol), leftPage(vol, st, null), right, "",
      `${esc(VOL_NAME[vol])}`, `${esc(st.label)}`);
    return;
  }
  $app.innerHTML = deskPage(topBar(`${esc(VOL_SHORT[vol])} · <b>${esc(st.label)}</b>`, "#/b/" + vol),
    tome(`${stageHead(vol, st, b)}${stageList(vol, st, null)}`));
}

// 펼친 책의 왼쪽 쪽: 단계 구절표
function leftPage(vol, st, curNo) {
  return `<a class="ob-back" href="#/b/${vol}">${icon("back")}<span>${esc(VOL_SHORT[vol])} · 단계 목록</span></a>
    ${stageHead(vol, st)}${stageList(vol, st, curNo)}`;
}

// ───────── 본문 화면
function neighbors(b, st, no) {
  const i = st.passages.findIndex((p) => p.no === no);
  const prev = i > 0 ? { vol: st.vol, num: st.num, no: st.passages[i - 1].no, ref: st.passages[i - 1].ref } : null;
  let next = i < st.passages.length - 1 ? { vol: st.vol, num: st.num, no: st.passages[i + 1].no, ref: st.passages[i + 1].ref } : null;
  if (!next) {
    const si = b.stages.findIndex((s) => s.num === st.num);
    const ns = b.stages[si + 1];
    if (ns) next = { vol: st.vol, num: ns.num, no: 1, ref: ns.label + " 시작" };
  }
  return { prev, next };
}

function crumbOf(st, p) {
  return [st.label, p.group].filter(Boolean).map(esc).join(" · ");
}

const subLead = (p) => (p.sub ? `<div class="sub-band">[${esc(p.sub)}]</div>` : "")
  + (p.lead || []).map((a) => `<div class="pnote-box ns lead">${a.lines.map(esc).join("<br>")}</div>`).join("");
const glossHtml = (v) => (v.gloss || []).map((g) => `<span class="gloss ns">${esc(g)}</span>`).join("");
function headHtml(st, p) {
  return `${tabStrip(String(st.vol || (S.ctx && S.ctx.vol) || ""), p)}<div class="crumb">${crumbOf(st, p)}</div>
    ${p.topic ? `<span class="band">${esc(p.topic)}</span>` : ""}${subLead(p)}
    <h1 class="ptitle">${refHtml(p.ref)}${p.note ? `<span class="pnote">${esc(p.note)}</span>` : ""}</h1>`;
}

// 본문 뒤 글: 선포(decl) · 안내(note) · 선포가 붙은 안내 상자(say) · 마침 표시(end)
function afterBox(a) {
  const t = a.lines.map(esc).join("<br>");
  if (a.kind === "decl") return `<div class="decl ns">${t}</div>`;
  if (a.kind === "end") return `<div class="endmark"><span>${t}</span></div>`;
  return `<div class="pnote-box ns${a.kind === "say" ? " say" : ""}">${t}</div>`;
}
function afterHtml(p) {
  return p.after.map(afterBox).join("");
}

function versesRead(p, weak, nt) {
  return versesBox(p, weak, nt) + `<div class="closing">— ${refHtml(p.ref)}</div>`;
}

// 낱말마다 형광펜(h-색) · 밑줄(u-색)을 붙이고, 이웃 낱말과 같은 색이면 사이 띄어쓰기도 이어 칠함
function versesBox(p, weak, nt) {
  return `<div class="verses${PEN.on ? " pen" : ""}" data-fit data-read data-pid="${p.id}">${p.verses.map((v, vi) => `<div class="verse"><span class="vn">${v.n ?? ""}</span><div class="lines">
    ${v.lines.map((l, li) => readLine(p, vi, li, weak, nt)).join("")}${glossHtml(v)}${memoHtml(p, vi, nt)}</div></div>`).join("")}</div>`;
}

// 읽기 한 줄: 낱말마다 형광펜(h-색) · 밑줄(u-색), 이웃 낱말과 같은 색이면 사이 띄어쓰기도 이어 칠함
function readLine(p, vi, li, weak, nt) {
  const hl = nt.hl || {}, ul = nt.ul || {};
  const ws = words(p.verses[vi].lines[li]);
  return `<span class="ln" data-u="${vi}-${li}">${ws.map((w, wi) => {
    const k = `${vi}-${li}-${wi}`, k2 = `${vi}-${li}-${wi + 1}`;
    const cls = ["w"];
    if (weak.has(k)) cls.push("weak");
    if (hl[k]) cls.push("h-" + hl[k]);
    if (ul[k]) cls.push("u-" + ul[k]);
    let sp = "";
    if (wi < ws.length - 1) {
      const sc = [];
      if (hl[k] && hl[k] === hl[k2]) sc.push("h-" + hl[k]);
      if (ul[k] && ul[k] === ul[k2]) sc.push("u-" + ul[k]);
      sp = sc.length ? `<span class="sp ${sc.join(" ")}"> </span>` : " ";
    }
    return `<span class="${cls.join(" ")}" data-w="${k}">${esc(w)}</span>${sp}`;
  }).join("")}</span>`;
}

// 절 아래 메모 (적어 둔 메모 · 고치는 칸)
function memoHtml(p, vi, nt) {
  const memo = nt.memo || {}, k = p.id + ":" + vi, n = p.verses[vi].n;
  if (S.view.memoEdit === k) return `<div class="memo-edit"><textarea maxlength="1000" rows="3" placeholder="이 절에 메모를 적어요" aria-label="${esc(String(n ?? ""))}절 메모">${esc(memo[vi] || "")}</textarea>
      <div class="me-btns"><button class="btn small" type="button" data-act="memosave" data-k="${k}">저장</button>
      ${memo[vi] ? `<button class="btn ghost small" type="button" data-act="memodel" data-k="${k}">메모 지우기</button>` : ""}
      <button class="btn ghost small" type="button" data-act="memocancel">닫기</button></div></div>`;
  return memo[vi] ? `<button type="button" class="memo-note" data-memo="${k}" aria-label="메모 고치기">${icon("note")}<span>${esc(memo[vi])}</span></button>` : "";
}

// 형광펜 도구 줄 (읽기에서만)
function penBar() {
  if (isAr()) return "";
  if (!PEN.on) return `<div class="pen-row"><button type="button" class="pen-open" data-act="pen">${icon("pen")}<span>형광펜 · 밑줄 · 메모</span></button></div>`;
  const kind = PEN.tool.split(":")[0];
  const sw = (k, c, label) => `<button type="button" class="sw sw-${k} c-${c}" data-tool="${k}:${c}" aria-pressed="${PEN.tool === k + ":" + c}" aria-label="${k === "hl" ? "형광펜" : "밑줄"} ${label}"><i></i></button>`;
  const tool = (t, ic, label) => `<button type="button" class="pb-tool" data-tool="${t}" aria-pressed="${PEN.tool === t}">${icon(ic)}<span>${label}</span></button>`;
  const hint = kind === "erase" ? "지울 낱말을 누르거나 손가락으로 쭉 그으세요."
    : kind === "memo" ? "메모를 달 절의 아무 낱말이나 누르세요."
    : "낱말을 누르거나 옆으로 쭉 그어 표시해요. 같은 색으로 다시 그으면 지워지고, 형광펜과 밑줄은 겹쳐 쓸 수 있어요.";
  return `<div class="pen-bar" role="toolbar" aria-label="형광펜 · 밑줄 · 메모">
    <div class="pb-row pb-colors"><span class="pb-lab">형광펜</span>${HL.map(([c, l]) => sw("hl", c, l)).join("")}<span class="pb-sep"></span>
      <span class="pb-lab">밑줄</span>${UL.map(([c, l]) => sw("ul", c, l)).join("")}</div>
    <div class="pb-row">${tool("erase", "eraser", "지우개")}${tool("memo", "note", "메모")}
      <button type="button" class="pb-tool" data-act="penclear" aria-label="표시 모두 지우기">${icon("trash")}<span><span class="pb-long">표시 </span>모두 지우기</span></button>
      <button type="button" class="pb-done" data-act="pen">완료</button></div>
  </div><p class="pb-hint">${hint}</p>`;
}

// 아랍어: 글자 + 모음 부호를 한 덩어리로 셈 · 첫 글자는 이어지는 모양(ZWJ)으로 보여 줌
const AR_RX = /[\u0600-\u06FF]/;
const arUnits = (w) => w.match(/[^\u064B-\u065F\u0670\u06D6-\u06ED][\u064B-\u065F\u0670\u06D6-\u06ED]*/g) || [w];
function maskWord(w, how) {
  if (AR_RX.test(w)) {
    const u = arUnits(w);
    if (how === "all") return `<span class="blk" style="width:${Math.max(1, u.length) * 0.5}em"></span>`;
    return esc(u[0]) + (u.length > 1 ? "\u200D" : "") + `<span class="mk">${"○".repeat(Math.max(0, u.length - 1))}</span>`;
  }
  if (how === "all") return `<span class="blk" style="width:${Math.max(1, w.length) * 0.92}em"></span>`;
  return esc(w[0]) + `<span class="mk">${"○".repeat(Math.max(0, w.length - 1))}</span>`;
}

// 가리기 한 줄 (줄을 누르면 그 줄만 바꿔 끼움 — 화면 전체를 다시 그리지 않아 빠름)
function hideLine(p, weak, v, vi, li, pfx = "") {
  const how = v.hide || "first", l = p.verses[vi].lines[li];
  const key = `${pfx}${vi}-${li}`;
  if (v.open.has(key) || v.openAll) return `<span class="ln masked" data-u="${vi}-${li}" data-line="${key}" role="button" tabindex="0" aria-label="이 줄 다시 가리기">${esc(l)}</span>`;
  const ws = words(l).map((w, wi) => {
    const k = `${vi}-${li}-${wi}`;
    // 절 첫 글자: 그 절의 맨 첫 글자 하나만 보이고 나머지는 모두 가림
    if (how === "verse") { const u = AR_RX.test(w) ? arUnits(w) : [...w]; return li === 0 && wi === 0 ? esc(u[0]) + (u.length > 1 ? maskWord(u.slice(1).join(""), "all") : "") : maskWord(w, "all"); }
    if (how === "weak") return weak.has(k) ? maskWord(w, "first") : esc(w);
    return maskWord(w, how);
  }).join(" ");
  return `<span class="ln masked" data-u="${vi}-${li}" data-line="${key}" role="button" tabindex="0" aria-label="이 줄 열기">${ws}</span>`;
}

function versesHide(p, weak, v) {
  return `<div class="verses" data-fit data-pid="${p.id}">${p.verses.map((vs, vi) => `<div class="verse"><span class="vn">${vs.n ?? ""}</span><div class="lines">
    ${vs.lines.map((l, li) => hideLine(p, weak, v, vi, li)).join("")}${glossHtml(vs)}</div></div>`).join("")}</div>`;
}

function versesSay(p, v) {
  // 한 호흡(책의 한 줄)씩
  const flat = [];
  p.verses.forEach((vs, vi) => vs.lines.forEach((l, li) => flat.push({ vi, li, n: vs.n, l })));
  const cur = Math.min(v.say || 0, flat.length - 1);
  let out = "", lastV = null;
  flat.forEach((x, i) => {
    if (i > cur) return;
    if (x.vi !== lastV) { if (lastV !== null) out += glossHtml(p.verses[lastV]); out += `<span class="vtag">${x.n ?? ""}</span>`; lastV = x.vi; }
    out += `<span class="ln${i === cur ? " now" : ""}">${esc(x.l)}</span>`;
  });
  if (lastV !== null) out += glossHtml(p.verses[lastV]);   // 아랍어 + 한국어: 그 절의 한국어를 작게
  return { html: `<div class="breath" aria-live="polite">${out}</div>`, cur, total: flat.length };
}

function versesGrade(p, marks) {
  return `<div class="verses grade" data-fit>${p.verses.map((vs, vi) => `<div class="verse"><span class="vn">${vs.n ?? ""}</span><div class="lines">
    ${vs.lines.map((l, li) => `<span class="ln">${words(l).map((w, wi) => {
      const k = `${vi}-${li}-${wi}`, m = marks[k];
      return `<button type="button" class="tok${m ? " m-" + m : ""}" data-tok="${k}" aria-label="${esc(w)}${m ? " · " + MARK_LABEL[m] : ""}">${esc(w)}</button>`;
    }).join(" ")}</span>`).join("")}</div></div>`).join("")}</div>`;
}

async function viewPassage(vol, num, no, q) {
  if (!canVol(vol)) return go("#/");
  if (isAr() && q && q.m === "rec") { location.replace(`#/p/${vol}/${num}/${no}?m=read`); return; }
  const rid = rendering;
  const [b, st] = await Promise.all([book(vol), stage(vol, num)]);
  if (rid !== rendering) return; // 그새 다른 화면으로 갔으면 그리지 않음
  if (!b || !st) return viewEmpty("#/b/" + vol);
  const p = st.passages.find((x) => x.no === no) || st.passages[0];
  const mode = MODES.some((m) => m.id === q.m) ? q.m : pref("mode", "read");
  const key = `${vol}/${num}/${p.no}/${mode}`;
  if (S.view.key !== key) {
    if (S.cleanup) { S.cleanup(); S.cleanup = null; }
    S.view = { key, open: new Set(), openAll: false, hide: hideNow(), say: 0, rec: "idle", marks: {}, result: null };
  }
  const v = S.view;
  const m = marksNow(p.id);
  const weak = weakSet(m);
  const nb = neighbors(b, st, p.no);

  // 지난 위치 저장
  const last = { vol, num, no: p.no, ref: p.ref, label: st.label };
  const lk = JSON.stringify(last);
  if (S._lastKey !== lk) {
    S._lastKey = lk; S.userDoc.last = last;
    S.userDoc.lastByVol = { ...(S.userDoc.lastByVol || {}), [vol]: last };
    B.setLast(S.user.uid, last).catch(() => {});
  }

  let body = "", side = "";
  if (mode === "read") {
    body = penBar() + versesRead(p, weak, notesNow(p.id));
    side = afterHtml(p);
  } else if (mode === "hide") {
    body = `${hideChips(v)}${versesHide(p, weak, v)}
    <p class="hint">줄을 누르면 그 줄이 열리고, 다시 누르면 가려져요.${v.hide === "weak" && !weak.size ? " 아직 자주 틀린 곳 기록이 없어요. 녹음 채점을 해 보세요." : ""}</p>`;
    side = afterHtml(p);
  } else if (mode === "say") {
    const r = versesSay(p, v);
    body = r.html + `<div class="breath-ctrl">
      <button class="btn ghost" type="button" data-say="-1" ${r.cur <= 0 ? "disabled" : ""}>이전 줄</button>
      <button class="btn" type="button" data-say="1" ${r.cur >= r.total - 1 ? "disabled" : ""}>다음 줄</button></div>
      <div class="tools"><button class="chip" type="button" data-say="0">처음부터</button><span class="hint" style="margin:0;align-self:center">${r.cur + 1} / ${r.total} 호흡</span></div>`;
    side = r.cur >= r.total - 1 ? afterHtml(p) : "";
  } else {
    body = recBody(p, v, m);
  }

  const statLine = m && m.sessions && mode !== "rec" ? `<div class="side-h">나의 녹음 채점</div><p class="muted" style="margin:0">채점 ${m.sessions}번 · 지난번 표시 ${m.lastCount ?? 0}곳 · 누적 ${m.total ?? 0}곳</p>` : "";
  const isWide = wide();
  const sheet = `<article class="sheet">${headHtml(st, p)}${body}${side}${statLine}</article>`;
  // 보기 방식: 종이 위에 꽂힌 책갈피 색인
  const modes = `<nav class="tabs-top mode-tabs" aria-label="보기 방식">${modesNow().map((x) =>
    `<a class="btab" data-nav="replace" href="#/p/${vol}/${num}/${p.no}?m=${x.id}" style="--tabc:${MODE_TAB[x.id]}" ${x.id === mode ? 'aria-current="page"' : ""}>${x.id === "rec" ? '<span class="dot"></span>' : ""}<b>${x.label}</b></a>`).join("")}</nav>`;
  // 넓은 화면 · 읽기와 가리기: 책처럼 두 쪽에 나눠 넘겨 보기
  if (isWide && (mode === "read" || mode === "hide")) { viewBookSpread({ vol, num, b, st, p, mode, v, nb, modes }); return; }
  const on = memorized(p.id);
  const pager = `<nav class="pager" aria-label="본문 이동">
    ${nb.prev ? `<a data-nav="replace" href="#/p/${nb.prev.vol}/${nb.prev.num}/${nb.prev.no}?m=${mode}" aria-label="이전 본문 ${esc(nb.prev.ref)}">${icon("back")}<span>${refHtml(nb.prev.ref)}</span></a>` : '<span class="ghostlink"></span>'}
    <button class="memo-btn" type="button" data-act="memo" aria-pressed="${on}">${icon("check")}${on ? "외웠어요" : "외웠어요 표시"}</button>
    ${nb.next ? `<a data-nav="replace" href="#/p/${nb.next.vol}/${nb.next.num}/${nb.next.no}?m=${mode}" aria-label="다음 본문 ${esc(nb.next.ref)}"><span>${refHtml(nb.next.ref)}</span>${icon("next")}</a>` : '<span class="ghostlink"></span>'}
  </nav>`;
  const top = `<header class="top">
    ${isWide ? "" : `<a class="iconbtn" href="#/s/${vol}/${num}" aria-label="구절표로">${icon("menu")}</a>`}
    <a class="iconbtn" href="#/" aria-label="서재로">${icon("home")}</a>
    <div class="t">${esc(VOL_SHORT[vol])} · <b>${esc(st.label)}</b></div>
    ${mode === "rec" ? "" : plBtn()}${themeBtn()}
  </header>`;
  if (isWide) {
    // 넓은 화면 · 선포와 녹음 채점: 왼쪽 쪽에 제목과 조작, 오른쪽 쪽에 본문
    let left, right;
    if (mode === "say") {
      const r = versesSay(p, v);
      left = `${bkHead(st, p)}<p class="hint">한 줄(한 호흡)씩 소리 내어 선포해요. 오른쪽 쪽에 지금 줄이 크게 보여요.</p>
        <div class="breath-ctrl"><button class="btn ghost" type="button" data-say="-1" ${r.cur <= 0 ? "disabled" : ""}>이전 줄</button>
        <button class="btn" type="button" data-say="1" ${r.cur >= r.total - 1 ? "disabled" : ""}>다음 줄</button></div>
        <div class="tools"><button class="chip" type="button" data-say="0">처음부터</button><span class="hint" style="margin:0;align-self:center">${r.cur + 1} / ${r.total} 호흡</span></div>${side}${statLine}`;
      right = r.html;
    } else {
      const r = recParts(p, v, m);
      left = `${bkHead(st, p)}${r.panel}${r.foot}${statLine}`;
      right = r.verses;
    }
    const lk = (n, dir) => n ? `<a class="flip" data-nav="replace" href="#/p/${n.vol}/${n.num}/${n.no}?m=${mode}">${dir < 0 ? icon("back") : ""}<span>${refHtml(n.ref)}</span>${dir > 0 ? icon("next") : ""}</a>` : "";
    $app.innerHTML = openBook(bkTop(vol, st, mode), `<div class="sheet">${left}</div>`, `<div class="sheet">${right}</div>`, `<div class="bk-tools"></div>${modes}`,
      lk(nb.prev, -1), lk(nb.next, 1), "duo-mode") + drawerHtml(vol, st, p.no);
  } else {
    $app.innerHTML = deskPage(top, tome(sheet + pager, modes));
    if (pref("swipeHint", "") !== "1" && mode !== "rec") { setPref("swipeHint", "1"); setTimeout(() => toast("옆으로 밀면 앞 · 뒤 본문으로 넘어가요"), 600); }
  }
  S.ctx = { vol, num, p, st, mode, nb, weak };
  logViewOnce(p);
  fitAll();
  if (mode === "rec") wireRec();
}

// ═════════ 펼친 책으로 읽기 (패드 가로 · 컴퓨터 · 읽기와 가리기) ═════════
// 단계 하나를 책처럼 쪽으로 나눠 왼쪽 · 오른쪽 두 쪽씩 넘겨 봐요. 책자와 같은 규칙:
//  - 1 · 2권: 본문마다 새 쪽에서 시작 / 3권: 짧은 본문은 한 쪽에 두 개까지
//  - 두 쪽 이상인 본문은 왼쪽 쪽에서 시작해 펼친 두 쪽에 한눈에 (앞 오른쪽 쪽은 비워 둠)
const NOTE0 = { hl: {}, ul: {}, memo: {} };
function bkHead(st, p) {
  const on = memorized(p.id);
  return `<div class="bk-head">${tabStrip(String(st.vol || ""), p)}<div class="crumb">${crumbOf(st, p)}</div>
    ${p.topic ? `<span class="band">${esc(p.topic)}</span>` : ""}${subLead(p)}
    <div class="bk-titlerow"><h2 class="ptitle">${refHtml(p.ref)}${p.note ? `<span class="pnote">${esc(p.note)}</span>` : ""}</h2>
    <button class="bk-memo" type="button" data-act="memo" data-pid="${p.id}" aria-pressed="${on}">${icon("check")}<span>${on ? "외웠어요" : "외웠어요 표시"}</span></button></div></div>`;
}
const bkRun = (p) => `<div class="bk-run">${refHtml(p.ref)}<span> · 이어서</span></div>`;
const bkLine = (p, vi, li, weak, nt, mode, v) => mode === "read" ? readLine(p, vi, li, weak, nt) : hideLine(p, weak, v, vi, li, p.id + "|");
function afterItem(p, k, mode) {
  if (k === "c") return `<div class="closing">— ${refHtml(p.ref)}</div>`;
  return afterBox(p.after[k]);
}
const afterKeys = (p, mode) => [...(mode === "read" ? ["c"] : []), ...p.after.map((a, i) => i)];
const notesSig = (st) => st.passages.map((p) => { const n = NOTES[p.id]; return n ? Object.keys(n.memo).length + ":" + Object.values(n.memo).join("").length : 0; }).join(",") + "|" + (S.view.memoEdit || "");

// 숨긴 상자에 단계 전체를 한 번 그려 줄마다 높이를 재고, 쪽에 나눠 담음
function paginateStage(host, bw, bh, vol, st, mode, v) {
  const box = document.createElement("div");
  box.className = "bk-measure"; box.style.width = bw + "px";
  box.innerHTML = st.passages.map((p) => {
    const nt = NOTES[p.id] || NOTE0, weak = new Set();
    return `<div class="bk-p" data-fit data-pid="${p.id}">${bkHead(st, p)}<div class="verses">${p.verses.map((vs, vi) =>
      `<div class="verse"><span class="vn">${vs.n ?? ""}</span><div class="lines">${vs.lines.map((l, li) => bkLine(p, vi, li, weak, nt, mode, v)).join("")}${vs.gloss ? `<div data-g="${vi}">${glossHtml(vs)}</div>` : ""}${mode === "read" ? memoHtml(p, vi, nt) : ""}</div></div>`).join("")}</div>
      ${afterKeys(p, mode).map((k) => `<div data-a="${k}">${afterItem(p, k, mode)}</div>`).join("")}</div>`;
  }).join("") + `<div class="bk-m1">${bkRun(st.passages[0])}</div><div class="bk-m2"><hr class="bk-sep"></div>`;
  host.appendChild(box);
  const fits = {}, U = {};
  box.querySelectorAll(".bk-p").forEach((el) => {
    // 책의 한 줄이 한 줄로 들어가게 글자 크기 맞춤 (본문마다 같은 크기)
    el.classList.add("measuring");
    let r = 1;
    el.querySelectorAll(".ln").forEach((l) => { if (l.scrollWidth > l.clientWidth + 1) r = Math.min(r, l.clientWidth / l.scrollWidth); });
    el.classList.remove("measuring");
    const f = r < 1 ? Math.max(0.82, Math.floor(r * 100) / 100) : 1;
    fits[el.dataset.pid] = f; el.style.setProperty("--fit", f);
  });
  box.querySelectorAll(".bk-p").forEach((el) => {
    const pid = el.dataset.pid, top0 = el.getBoundingClientRect().top;
    let prev = 0;
    U[pid] = [...el.querySelectorAll(".bk-head, .ln[data-u], [data-g], .memo-note, .memo-edit, [data-a]")].map((x) => {
      const r = x.getBoundingClientRect(), bottom = r.bottom - top0, h = bottom - prev;
      prev = bottom;
      if (x.classList.contains("bk-head")) return { t: "h", pid, h };
      if (x.dataset.a != null) return { t: "a", pid, k: x.dataset.a === "c" ? "c" : Number(x.dataset.a), h };
      if (x.dataset.g != null) return { t: "g", pid, vi: Number(x.dataset.g), h };
      const vi = Number((x.dataset.u || "").split("-")[0]);
      if (x.classList.contains("ln")) return { t: "l", pid, vi, li: Number(x.dataset.u.split("-")[1]), h };
      return { t: "m", pid, vi: Number(x.closest(".verse") ? [...x.closest(".verses").children].indexOf(x.closest(".verse")) : 0), h };
    });
  });
  const runH = box.querySelector(".bk-m1").getBoundingClientRect().height;
  const sepH = box.querySelector(".bk-m2").getBoundingClientRect().height;
  box.remove();

  const pages = []; let cur = null;
  const newPage = () => { cur = { items: [], used: 0, npass: 0 }; pages.push(cur); };
  st.passages.forEach((p) => {
    const units = U[p.id] || [], total = units.reduce((a, u) => a + u.h, 0);
    const multi = total > bh;
    const pack = vol === "3" && cur && !cur.blank && cur.npass > 0 && cur.npass < 2 && !multi && cur.used + sepH + total <= bh;
    if (pack) { cur.items.push({ t: "sep" }); cur.used += sepH; }
    else {
      if (multi && pages.length % 2 === 1) pages.push({ blank: true, items: [] });
      newPage();
    }
    cur.npass++;
    units.forEach((u, i) => {
      // 제목은 첫 두 줄과 함께
      const need = u.t === "h" ? u.h + (units[i + 1] ? units[i + 1].h : 0) + (units[i + 2] ? units[i + 2].h : 0) : u.h;
      if (cur.items.length && cur.used + need > bh) { newPage(); cur.items.push({ t: "r", pid: p.id }); cur.used += runH; cur.npass = 1; }
      cur.items.push(u); cur.used += u.h;
    });
  });
  if (pages.length % 2 === 1) pages.push(null);
  const headSpread = {}, spreadPids = [];
  pages.forEach((pg, i) => {
    const k = i >> 1; spreadPids[k] = spreadPids[k] || [];
    ((pg && pg.items) || []).forEach((it) => {
      if (it.pid && !spreadPids[k].includes(it.pid)) spreadPids[k].push(it.pid);
      if (it.t === "h") headSpread[it.pid] = k;
    });
  });
  return { pages, fits, headSpread, spreadPids, nSpreads: pages.length / 2 };
}

function bkPage(pg, st, mode, v, fits) {
  if (!pg) return `<div class="bk-blank" aria-hidden="true"></div>`;
  if (pg.blank) return `<div class="bk-blank" aria-hidden="true"><span>말씀 선포</span></div>`;
  let out = "", i = 0;
  const items = pg.items;
  while (i < items.length) {
    if (items[i].t === "sep") { out += `<hr class="bk-sep">`; i++; continue; }
    const pid = items[i].pid, p = st.passages.find((x) => x.id === pid);
    const seg = [];
    while (i < items.length && items[i].pid === pid) seg.push(items[i++]);
    const nt = NOTES[pid] || NOTE0, weak = weakSet(S.marks[pid]);
    let head = "", verses = "", afters = "", curVi = -1, firstLi = 0, lbuf = "";
    const flush = () => {
      if (curVi >= 0) verses += `<div class="verse"><span class="vn">${firstLi === 0 ? (p.verses[curVi].n ?? "") : ""}</span><div class="lines">${lbuf}</div></div>`;
      curVi = -1; lbuf = "";
    };
    seg.forEach((u) => {
      if (u.t === "h") head = bkHead(st, p);
      else if (u.t === "r") head = bkRun(p);
      else if (u.t === "l") { if (u.vi !== curVi) { flush(); curVi = u.vi; firstLi = u.li; } lbuf += bkLine(p, u.vi, u.li, weak, nt, mode, v); }
      else if (u.t === "g") { if (u.vi !== curVi) { flush(); curVi = u.vi; firstLi = 99; } lbuf += glossHtml(p.verses[u.vi]); }
      else if (u.t === "m") { if (u.vi !== curVi) { flush(); curVi = u.vi; firstLi = 99; } lbuf += memoHtml(p, u.vi, nt); }
      else if (u.t === "a") { flush(); afters += afterItem(p, u.k, mode); }
    });
    flush();
    out += `<section class="bk-seg" style="--fit:${fits[pid] || 1}">${head}${verses ? `<div class="verses${mode === "read" && PEN.on ? " pen" : ""}" data-pid="${pid}"${mode === "read" ? " data-read" : ""}>${verses}</div>` : ""}${afters}</section>`;
  }
  return out;
}

// 구절표 (보고 싶을 때만 왼쪽에서 꺼내 봄)
function drawerHtml(vol, st, curNo) {
  if (!S.drawer) return "";
  return `<div class="drawer-back" data-act="drawer" aria-hidden="true"></div>
    <aside class="drawer paperink" aria-label="단계 구절표">
      <div class="drawer-top"><a class="ob-back" href="#/b/${vol}">${icon("back")}<span>${esc(VOL_SHORT[vol])} · 단계 목록</span></a>
        <button class="iconbtn" type="button" data-act="drawer" aria-label="구절표 닫기">${icon("close")}</button></div>
      <div class="drawer-body">${stageHead(vol, st)}${stageList(vol, st, curNo)}</div>
    </aside>`;
}
const bkTop = (vol, st, mode) => `<header class="top">
    <button class="iconbtn" type="button" data-act="drawer" aria-label="구절표 열기" aria-expanded="${!!S.drawer}">${icon("menu")}</button>
    <a class="iconbtn" href="#/" aria-label="서재로">${icon("home")}</a>
    <div class="t">${esc(VOL_SHORT[vol])} · <b>${esc(st.label)}</b></div>
    ${mode === "rec" ? "" : plBtn()}${themeBtn()}
  </header>`;
const hideChips = (v) => `<div class="tools" role="group" aria-label="가리는 방법">
    ${HIDES.map(([id, lb]) =>
      `<button class="chip" type="button" data-hide="${id}" aria-pressed="${v.hide === id}">${lb}</button>`).join("")}
    <button class="chip" type="button" data-act="openall" aria-pressed="${v.openAll}">${v.openAll ? "다시 가리기" : "모두 열기"}</button></div>`;

function viewBookSpread(c) {
  const { vol, num, b, st, p, mode, v, nb, modes } = c;
  const tools = mode === "read" ? penBar() : hideChips(v);
  $app.innerHTML = openBook(bkTop(vol, st, mode), "", "", `<div class="bk-tools">${tools}</div>${modes}`, "", "", "bk-mode") + drawerHtml(vol, st, p.no);
  const L = $app.querySelector(".ob-l .ob-scroll"), Rp = $app.querySelector(".ob-r .ob-scroll");
  const cs = getComputedStyle(L);
  const bw = Math.floor(L.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight));
  const bh = Math.floor(L.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom));
  const key = [vol, num, mode, v.hide, bw, bh, cs.getPropertyValue("--fs"), notesSig(st), S._fontsOk ? 1 : 0].join("|");
  let BK = S.bookCache && S.bookCache.key === key ? S.bookCache : null;
  if (!BK) { BK = paginateStage(L, bw, bh, vol, st, mode, v); BK.key = key; S.bookCache = BK; }
  // 몇 번째 펼친 쪽인지: 넘겨 온 자리 → 아니면 이 본문이 시작하는 자리
  const sk = vol + "/" + num;
  let sp = BK.headSpread[p.id] ?? 0;
  if (S.bookPos && S.bookPos.key === sk) {
    const want = S.bookPos.spread === "last" ? BK.nSpreads - 1 : S.bookPos.spread;
    if (want >= 0 && want < BK.nSpreads && BK.spreadPids[want].includes(p.id)) sp = want;
  }
  S.bookPos = { key: sk, spread: sp };
  const visible = BK.spreadPids[sp] || [p.id];
  visible.forEach((pid) => { notesNow(pid); if (pid !== p.id) marksNow(pid); });
  L.innerHTML = bkPage(BK.pages[sp * 2], st, mode, v, BK.fits);
  Rp.innerHTML = bkPage(BK.pages[sp * 2 + 1], st, mode, v, BK.fits);
  // 아래 바깥 모서리: 쪽 번호 + 넘기기
  const si = b.stages.findIndex((x) => x.num === num);
  const hasPrev = sp > 0 || si > 0, hasNext = sp < BK.nSpreads - 1 || !!nb.next;
  const [fl, fr] = $app.querySelectorAll(".folio");
  fl.innerHTML = `<button class="flip" type="button" data-act="bkprev" aria-label="앞 쪽으로" ${hasPrev ? "" : "disabled"}>${icon("back")}<span>${sp > 0 ? "앞 쪽" : hasPrev ? "앞 단계" : ""}</span></button><span class="pno">${sp * 2 + 1}</span>`;
  fr.innerHTML = `<span class="pno">${sp * 2 + 2} / ${BK.nSpreads * 2}</span><button class="flip" type="button" data-act="bknext" aria-label="다음 쪽으로" ${hasNext ? "" : "disabled"}><span>${sp < BK.nSpreads - 1 ? "다음 쪽" : hasNext ? "다음 단계" : ""}</span>${icon("next")}</button>`;
  S.ctx = { vol, num, p, st, mode, nb, b, weak: weakSet(S.marks[p.id]), book: true, visible, spread: sp, BK };
  logViewOnce(p);
}

// 쪽 넘기기: 같은 단계 안에서는 두 쪽씩, 끝에서는 앞 · 다음 단계로
function bkFlip(dir) {
  const c = S.ctx; if (!c || !c.book) return;
  const sk = c.vol + "/" + c.num, to = c.spread + dir, BK = c.BK;
  if (to >= 0 && to < BK.nSpreads) {
    S.bookPos = { key: sk, spread: to };
    const pids = BK.spreadPids[to];
    // 그 펼친 쪽에서 시작하는 첫 본문(없으면 이어지는 본문)을 지금 본문으로
    const head = BK.pages.slice(to * 2, to * 2 + 2).flatMap((pg) => (pg && pg.items) || []).find((it) => it.t === "h");
    const pid = head ? head.pid : pids[0];
    const np = c.st.passages.find((x) => x.id === pid);
    const h = `#/p/${c.vol}/${c.num}/${np.no}?m=${c.mode}`;
    if (location.hash === h) render(); else location.replace(h);
    return;
  }
  const si = c.b.stages.findIndex((x) => x.num === c.num);
  const ns = c.b.stages[si + dir];
  if (!ns) return;
  if (dir > 0) { S.bookPos = null; location.replace(`#/p/${c.vol}/${ns.num}/1?m=${c.mode}`); }
  else {
    S.bookPos = { key: c.vol + "/" + ns.num, spread: "last" };
    location.replace(`#/p/${c.vol}/${ns.num}/${ns.count || 1}?m=${c.mode}`);
  }
}
document.addEventListener("keydown", (e) => {
  if (!S.ctx || !S.ctx.book || e.target.closest("textarea, input, select")) return;
  if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); bkFlip(1); }
  else if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); bkFlip(-1); }
  else if (e.key === "Escape" && S.drawer) { S.drawer = false; render(); }
});
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { S._fontsOk = true; if (S.ctx && S.ctx.book) render(); });

// ───────── 듣기 (2.5) — 본문 음성 (GitHub '말씀선포 음성 만들기'가 고른 목소리로 절마다 만든 음성)
//  - 평소엔 닫혀 있고, 위쪽 [듣기]를 누르면 아래 듣기 막대가 열리며 지금 본문을 처음부터 읽어 줌
//  - 지금 읽는 절에 연한 초록 띠 · 이전/다음 절 · 한 절 반복 · 듣고 따라 하기(절마다 쉬어 줌) · 단계 이어 듣기 · 빠르기
//  - 막대를 작게 접을 수 있음(오른쪽 아래 작은 단추) · 화면을 꺼도 계속 · 잠금 화면에서 멈춤/다음
//  - 한 번 들은 음성은 기기에 남아 인터넷 없이도 다시 들림
const PL_RATES = [0.8, 1, 1.2];
const PL_GAPS = [["0.6", "짧게"], ["1", "절 길이"], ["1.6", "길게"]];
const PL = { open: false, mini: false, playing: false, state: "idle", vol: "", num: 0, pid: "", ref: "", label: "", mode: "read",
  idx: null, i: 0, rep: false, follow: false, cont: pref("plCont", "1") === "1", rate: Number(pref("plRate", "1")) || 1,
  urls: new Map(), audio: null, gapT: 0, token: 0, nav: false };
const plAudio = () => {
  if (PL.audio) return PL.audio;
  const a = PL.audio = new Audio();
  a.preload = "auto";
  a.addEventListener("ended", plEnded);
  a.addEventListener("timeupdate", plProg);
  a.addEventListener("pause", () => { if (PL.state === "play" && !a.ended) { PL.playing = false; PL.state = "pause"; plDraw(); } });
  a.addEventListener("play", () => { PL.playing = true; if (PL.state !== "gap") PL.state = "play"; plDraw(); });
  return a;
};
// 목소리 여러 개 (2.6): 관리에서 앱에 내놓은 목소리 중 세 권 다 만든 것(ready)만 고를 수 있음 · 기기마다 기억
const VOICE_LABEL = { Sulafat: "따뜻한 여성", Gacrux: "차분한 여성", Kore: "또렷한 여성", Aoede: "밝은 여성", Leda: "젊은 여성",
  Charon: "차분한 남성", Iapetus: "맑은 남성", Schedar: "고른 남성", Orus: "단단한 남성", Achird: "다정한 남성" };
const vShort = (v) => String(v || "").split("-").pop();
const vLabel = (sh) => VOICE_LABEL[sh] || sh;
// 음성 언어 (2.8): 한국어 화면 = 한국어 음성 · 완전 아랍어 = 아랍어 음성 · 아랍어 + 한국어 = 고르기(기본 아랍어)
const arAudioReady = () => !!(S.audioCfg && (S.audioCfg.arReady || []).length);
function plLang() {
  const m = langMode();
  if (m === "ko") return "ko";
  if (m === "ar") return "ar";
  return pref("plLang", "ar") === "ko" || !arAudioReady() ? "ko" : "ar";   // 아랍어 음성이 아직 없으면 한국어로
}
const plSfx = (sh, lang = "ko") => lang === "ar" ? "@ar_" + sh : sh === "Gacrux" ? "" : "@" + sh;
const plVoiceKey = (lang) => lang === "ar" ? "plVoiceAr" : "plVoice";
async function plCfg(force) {
  if (S.audioCfg === undefined || force) { try { S.audioCfg = await B.getConfig("audio"); } catch (e) { S.audioCfg = null; } }
  return S.audioCfg;
}
function plVoices(lang = plLang()) {
  const c = S.audioCfg || {};
  if (lang === "ar") {
    const ready = c.arReady || [], cdef = vShort(c.arVoice) || ready[0] || "";
    const def = ready.includes(cdef) ? cdef : ready[0] || "";
    const list = [def, ...(c.arVoices || []).map(vShort)].filter((x, i, a) => x && a.indexOf(x) === i && ready.includes(x));
    return { def, list: list.length ? list : def ? [def] : [] };
  }
  const cdef = vShort(c.voice) || "Gacrux";
  const ready = c.ready && c.ready.length ? c.ready : [cdef];
  const def = ready.includes(cdef) ? cdef : ready[0];
  const list = [def, ...(c.voices || []).map(vShort)].filter((x, i, a) => x && a.indexOf(x) === i && ready.includes(x));
  return { def, list: list.length ? list : [def] };
}
function plVoiceNow(lang = plLang()) { const { def, list } = plVoices(lang), v = pref(plVoiceKey(lang), ""); return list.includes(v) ? v : def; }
const plB64 = (b64) => { const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return URL.createObjectURL(new Blob([u], { type: "audio/mpeg" })); };
async function plUrl(vol, key, i) {
  const sig = PL.idx && PL.key === key ? PL.idx.sig : "";
  const k = key + "_" + i + "_" + sig;
  if (PL.urls.has(k)) return PL.urls.get(k);
  const d = await B.getAudioPart(vol, key, i, sig);
  if (!d || !d.b64) return null;
  const u = plB64(d.b64);
  PL.urls.set(k, u);
  if (PL.urls.size > 80) { const [ok, ou] = PL.urls.entries().next().value; URL.revokeObjectURL(ou); PL.urls.delete(ok); }
  return u;
}
const plCount = () => (PL.idx ? PL.idx.count || 0 : 0);
const plVerseN = () => (PL.idx && PL.idx.parts && PL.idx.parts[PL.i] ? PL.idx.parts[PL.i].n : PL.i);

// 본문 하나를 불러와 i번째 조각부터 (0 = 본문 주소)
async function plLoad(c, from = 0, autoplay = true) {
  const my = ++PL.token;
  clearTimeout(PL.gapT);
  plAudio().pause();
  Object.assign(PL, { vol: String(c.vol), num: c.num, pid: c.p.id, ref: c.p.ref, label: c.st.label, mode: c.mode, idx: null, i: from, state: "load" });
  plDraw();
  await plCfg();
  if (my !== PL.token) return;
  const lang = plLang();
  let idx = null, voice = plVoiceNow(lang);
  try { if (voice) idx = await B.getAudioIndex(PL.vol, PL.pid + plSfx(voice, lang)); } catch (e) {}
  const def = plVoices(lang).def;
  if ((!idx || !idx.count) && def && voice !== def) { voice = def; try { idx = await B.getAudioIndex(PL.vol, PL.pid + plSfx(def, lang)); } catch (e) {} }   // 그 목소리가 아직 없으면 기본 목소리로
  if (my !== PL.token) return;
  PL.lang = lang; PL.voice = voice; PL.key = PL.pid + plSfx(voice, lang);
  if (!idx || !idx.count) { PL.state = "none"; PL.playing = false; plDraw(); return; }
  PL.idx = idx;
  PL.i = Math.min(from, idx.count - 1);
  plMeta();
  if (autoplay) plPlay(); else { PL.state = "pause"; plDraw(); }
}
async function plPlay() {
  const my = PL.token, a = plAudio();
  clearTimeout(PL.gapT);
  if (!PL.idx) return;
  PL.state = "load"; plDraw();
  let u = null;
  try { u = await plUrl(PL.vol, PL.key, PL.i); } catch (e) {}
  if (my !== PL.token) return;
  if (!u) { PL.state = "err"; PL.playing = false; plDraw(); return; }
  if (a.src !== u) a.src = u;
  a.playbackRate = PL.rate; a.preservesPitch = true;
  try { await a.play(); PL.state = "play"; PL.playing = true; }
  catch (e) { PL.state = "pause"; PL.playing = false; }
  plDraw(); plMark();
  // 다음 조각 미리 받아 두기
  if (PL.i + 1 < plCount()) plUrl(PL.vol, PL.key, PL.i + 1).catch(() => {});
}
function plPause() { clearTimeout(PL.gapT); plAudio().pause(); PL.playing = false; PL.state = "pause"; plDraw(); }
function plGo(i) {
  if (!PL.idx) return;
  PL.i = Math.max(0, Math.min(plCount() - 1, i));
  plPlay();
}
function plEnded() {
  const a = plAudio();
  if (PL.follow && PL.i > 0) {
    // 듣고 따라 하기: 방금 들은 절 길이만큼 쉬어 줌
    const gap = ((a.duration || 4) / PL.rate) * (Number(pref("plGap", "1")) || 1) * 1000 + 700;
    PL.state = "gap"; PL.playing = true; plDraw();
    PL.gapT = setTimeout(plNext, gap);
    return;
  }
  plNext();
}
function plNext() {
  if (PL.rep && PL.i > 0) return plPlay();
  if (PL.i + 1 < plCount()) { PL.i++; return plPlay(); }
  // 본문 끝: 단계 이어 듣기면 다음 본문으로
  const st = S.stages[PL.vol + "_" + PL.num];
  const list = st ? st.passages : [];
  const k = list.findIndex((x) => x.id === PL.pid);
  if (PL.cont && k >= 0 && k + 1 < list.length) {
    const np = list[k + 1];
    const c = { vol: PL.vol, num: PL.num, p: np, st, mode: PL.mode };
    PL.nav = true;
    location.replace(`#/p/${PL.vol}/${PL.num}/${np.no}?m=${S.ctx ? S.ctx.mode : PL.mode}`);
    plLoad(c, 0, true);
    return;
  }
  PL.i = 0; PL.playing = false; PL.state = "done"; plDraw(); plMark();
}
function plProg() {
  const bar = document.querySelector("#plBar .pl-prog i");
  if (!bar || !PL.idx) return;
  const a = plAudio(), n = plCount();
  const f = a.duration ? Math.min(1, a.currentTime / a.duration) : 0;
  bar.style.width = (((PL.i + f) / n) * 100).toFixed(1) + "%";
}
function plMeta() {
  if (!("mediaSession" in navigator)) return;
  try {
    navigator.mediaSession.metadata = new MediaMetadata({ title: PL.ref.replace(/Ⓐ/g, ""), artist: "말씀암송 선포구절", album: VOL_SHORT[PL.vol] + " · " + PL.label,
      artwork: [{ src: "icons/icon-512.png", sizes: "512x512", type: "image/png" }] });
    const h = { play: () => plPlay(), pause: () => plPause(), previoustrack: () => plGo(PL.i - 1), nexttrack: () => plGo(PL.i + 1), stop: () => plClose() };
    Object.entries(h).forEach(([k, f]) => { try { navigator.mediaSession.setActionHandler(k, f); } catch (e) {} });
  } catch (e) {}
}

// 지금 읽는 절에 띠 (읽기 · 가리기 · 펼친 책). 다른 쪽에 있으면 그 쪽으로 넘김
function plMark() {
  document.querySelectorAll(".pl-now").forEach((x) => x.classList.remove("pl-now"));
  if (!PL.open || !PL.idx || PL.i < 1 || !S.ctx) return;
  const vi = PL.i - 1;
  const ln = document.querySelector(`.verses[data-pid="${PL.pid}"] .ln[data-u^="${vi}-"]`);
  if (ln) {
    const vs = ln.closest(".verse");
    vs.classList.add("pl-now");
    const r = vs.getBoundingClientRect(), bar = document.getElementById("plBar");
    const bottom = window.innerHeight - (bar && !PL.mini && !bar.classList.contains("top") ? bar.offsetHeight + 12 : 12);
    if (r.top < 60 || r.bottom > bottom) vs.scrollIntoView({ block: "center", behavior: "smooth" });
    return;
  }
  const c = S.ctx;
  if (c.book && c.BK) {
    const k = c.BK.pages.findIndex((pg) => pg && pg.items && pg.items.some((u) => u.pid === PL.pid && u.t === "l" && u.vi === vi));
    const sp = k >> 1;
    if (k >= 0 && sp !== c.spread) { S.bookPos = { key: c.vol + "/" + c.num, spread: sp }; PL.nav = true; render(); }
  }
}

const plSec = () => { const a = plAudio(); return a.duration ? Math.round(a.duration) : 0; };
function plDraw() {
  let bar = document.getElementById("plBar");
  const show = PL.open && /^#\/p\//.test(location.hash) && !(S.ctx && S.ctx.mode === "rec");
  // 패드 · 컴퓨터(펼친 책 화면): 위쪽 머리줄 가운데 빈자리에 가로로 — 책 높이를 줄이지 않음 (2.5.2)
  const top = show && !!document.querySelector(".ob-desk");
  document.documentElement.classList.toggle("pl-on", show && !PL.mini && !top);
  document.documentElement.classList.toggle("pl-mini", show && PL.mini && !top);
  document.querySelectorAll('[data-pl="toggle"]').forEach((b) => b.setAttribute("aria-pressed", String(PL.open)));
  if (!show) { if (bar) bar.remove(); return; }
  if (!bar) { bar = document.createElement("div"); bar.id = "plBar"; bar.setAttribute("role", "region"); bar.setAttribute("aria-label", "듣기"); document.body.appendChild(bar); }
  const n = plCount(), vn = plVerseN(), nv = n ? n - 1 : 0;
  const ref = refHtml(PL.ref);
  const playBtn = `<button class="pl-play" type="button" data-pl="${PL.playing ? "pause" : "play"}" aria-label="${PL.playing ? "멈춤" : "듣기"}">${icon(PL.playing ? "pause" : "play", "i fill")}</button>`;
  const what = PL.state === "load" ? "불러오는 중…" : PL.state === "none" ? "이 본문 음성은 아직 준비 중이에요" : PL.state === "err" ? "음성을 받지 못했어요 · 인터넷 확인"
    : PL.state === "gap" ? `따라 해 보세요 · ${vn}절` : PL.state === "done" ? "다 들었어요" : PL.i === 0 ? "본문 주소" : `${vn}절${PL.playing ? " 듣는 중" : ""}`;
  bar.className = "pl" + (PL.mini ? " mini" : top ? " top" : "") + (PL.state === "gap" ? " gap" : "");
  if (PL.mini) {
    bar.innerHTML = `${playBtn}<span class="pl-mini-t">${PL.i > 0 ? (isAr() ? "الآية " + AD(vn) : vn + "절") : "듣기"}</span>
      <button class="pl-ic" type="button" data-pl="expand" aria-label="듣기 막대 펼치기">${icon("chevu")}</button>`;
    return;
  }
  const chip = (k, ic, label, short, on) => `<button class="pl-chip" type="button" data-pl="${k}" aria-pressed="${on}" title="${label}" aria-label="${label}">${icon(ic)}<span class="lg">${label}</span><span class="sh">${short}</span></button>`;
  const V = plVoices(PL.lang || plLang()), vnow = PL.voice || plVoiceNow();
  const lchip = isBi() && arAudioReady() ? `<button class="pl-chip pl-lang" type="button" data-pl="lang" aria-label="음성 언어" data-noi18n>${icon("globe")}<span>${(PL.lang || plLang()) === "ar" ? "العربية" : "한국어"}</span></button>` : "";
  const vsel = V.list.length > 1 ? `<label class="pl-chip pl-vsel" title="목소리">${icon("head")}<select data-plv aria-label="목소리">${V.list.map((x) => `<option value="${x}" ${x === vnow ? "selected" : ""}>${vLabel(x)}</option>`).join("")}</select></label>` : "";
  bar.innerHTML = `<div class="pl-prog"><i style="width:${n ? ((PL.i / n) * 100).toFixed(1) : 0}%"></i></div>
    <div class="pl-l1">${playBtn}
      <div class="pl-meta"><b>${what}</b><span>${ref}${n ? ` · ${PL.i} / ${nv}` : ""}</span></div>
      <button class="pl-ic" type="button" data-pl="prev" aria-label="앞 절" ${PL.i <= 0 || !n ? "disabled" : ""}>${icon("prev")}</button>
      <button class="pl-ic" type="button" data-pl="next" aria-label="다음 절" ${!n || PL.i >= n - 1 ? "disabled" : ""}>${icon("skip")}</button>
      <button class="pl-ic" type="button" data-pl="mini" aria-label="작게 접기">${icon("chevd")}</button>
      <button class="pl-ic" type="button" data-pl="close" aria-label="듣기 닫기">${icon("close")}</button></div>
    <div class="pl-chips">${chip("rep", "rep1", "한 절 반복", "반복", PL.rep)}${chip("follow", "mic", "따라 하기", "따라", PL.follow)}${chip("cont", "list", "이어 듣기", "이어", PL.cont)}${lchip}${vsel}
      <button class="pl-chip rate" type="button" data-pl="rate" aria-label="빠르기 ${PL.rate}배">${PL.rate.toFixed(1)}×</button></div>`;
  plProg();
}
function plOpen() {
  if (!S.ctx || S.ctx.mode === "rec") return;
  PL.open = true; PL.mini = false;
  plDraw();
  plLoad(S.ctx, 0, true);
  uBump("act", "listen");
}
function plClose() {
  ++PL.token; clearTimeout(PL.gapT);
  if (PL.audio) PL.audio.pause();
  PL.open = false; PL.playing = false; PL.state = "idle";
  plDraw(); plMark();
  if ("mediaSession" in navigator) try { navigator.mediaSession.metadata = null; } catch (e) {}
}
// 화면을 다시 그린 뒤: 다른 본문으로 옮겨 갔으면 그 본문으로 바꿈 · 띠 다시 칠함
function plAfterRender() {
  const onP = /^#\/p\//.test(location.hash);
  if (PL.open && !onP) { plClose(); return; }
  if (!PL.open) { plDraw(); return; }
  const c = S.ctx;
  if (c && c.mode === "rec") { if (PL.playing) plPause(); plDraw(); return; }
  const vis = c ? (c.visible || [c.p.id]) : [];
  if (c && !PL.nav && !vis.includes(PL.pid)) plLoad(c, 0, PL.playing);
  PL.nav = false;
  if (c) PL.mode = c.mode;
  plDraw(); plMark();
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-pl]");
  if (t) {
    e.preventDefault();
    const k = t.dataset.pl;
    if (k === "toggle") return PL.open ? plClose() : plOpen();
    if (k === "play") { if (!PL.idx || PL.state === "none") return plLoad(S.ctx, 0, true); if (PL.state === "done") PL.i = 0; return plPlay(); }
    if (k === "pause") return plPause();
    if (k === "prev") return plGo(PL.i - 1);
    if (k === "next") return plGo(PL.i + 1);
    if (k === "close") return plClose();
    if (k === "mini" || k === "expand") { PL.mini = k === "mini"; plDraw(); return; }
    if (k === "rep") { PL.rep = !PL.rep; if (PL.rep) PL.follow = false; }
    if (k === "follow") { PL.follow = !PL.follow; if (PL.follow) PL.rep = false; }
    if (k === "cont") { PL.cont = !PL.cont; setPref("plCont", PL.cont ? "1" : "0"); }
    if (k === "lang") { const nl = (PL.lang || plLang()) === "ar" ? "ko" : "ar"; setPref("plLang", nl); const st = S.stages[PL.vol + "_" + PL.num], p = st && st.passages.find((x) => x.id === PL.pid);
      if (p) plLoad({ vol: PL.vol, num: PL.num, p, st, mode: PL.mode }, PL.i, PL.playing || PL.state === "load" || PL.state === "gap"); toast(nl === "ar" ? "العربية · 아랍어 음성으로 들어요" : "한국어 음성으로 들어요"); return; }
    if (k === "rate") { PL.rate = PL_RATES[(PL_RATES.indexOf(PL.rate) + 1) % PL_RATES.length]; setPref("plRate", String(PL.rate)); if (PL.audio) PL.audio.playbackRate = PL.rate; }
    plDraw();
    return;
  }
  // 듣기가 열려 있을 때 절 번호를 누르면 그 절부터
  const vn = PL.open && PL.idx && e.target.closest(".verses[data-pid] .vn");
  if (vn) {
    const box = vn.closest(".verses[data-pid]"), ln = vn.parentElement.querySelector(".ln[data-u]");
    if (box && ln && box.dataset.pid === PL.pid) plGo(Number(ln.dataset.u.split("-")[0]) + 1);
  }
}, true);
// 목소리 바꾸기: 지금 듣던 절부터 새 목소리로
document.addEventListener("change", (e) => {
  const sel = e.target.closest && e.target.closest("[data-plv]");
  if (!sel) return;
  setPref(plVoiceKey(PL.lang || plLang()), sel.value);
  const st = S.stages[PL.vol + "_" + PL.num], p = st && st.passages.find((x) => x.id === PL.pid);
  if (p) plLoad({ vol: PL.vol, num: PL.num, p, st, mode: PL.mode }, PL.i, PL.playing || PL.state === "load" || PL.state === "gap");
  toast(vLabel(sel.value) + " 목소리로 들어요");
});
// 완전 아랍어: 아랍어 음성이 준비됐을 때만 듣기 단추 (설정은 처음 한 번 읽어 옴)
function plBtnOk() {
  if (langMode() !== "ar") return true;
  if (S.audioCfg === undefined) { if (!S._cfgKick) { S._cfgKick = true; plCfg().then(() => { if (arAudioReady() && /^#\/p\//.test(location.hash)) render(); }); } return false; }
  return arAudioReady();
}
const plBtn = () => !plBtnOk() ? "" : `<button class="pl-open" type="button" data-pl="toggle" aria-pressed="${PL.open}" aria-label="듣기">${icon("head")}<span>듣기</span></button>`;

// ───────── 녹음 · 채점
function recBody(p, v, m) { const r = recParts(p, v, m); return r.panel + r.verses + r.foot; }
function recParts(p, v, m) {
  const prevLine = m && m.sessions ? `지난번 표시 ${m.lastCount ?? 0}곳 · 채점 ${m.sessions}번` : "처음 녹음해요";
  if (v.rec === "idle" || v.rec === "denied") {
    return { panel: `<div class="rec-panel">
      <div class="rec-row"><button class="rec-btn" type="button" data-act="recstart" aria-label="녹음 시작">${icon("mic")}</button>
      <div class="rec-info"><b>본문을 가리고 선포해 보세요</b><span>${prevLine}</span></div></div>
      ${v.rec === "denied" ? `<p class="hint" style="margin:0">마이크를 쓸 수 없어요. 브라우저 설정에서 마이크 허용을 켜 주세요.</p>` : `<p class="hint" style="margin:0">녹음은 이 기기 안에서만 잠시 쓰고 올리지 않아요. 다 듣고 표시한 결과만 저장돼요.</p>`}
    </div>`, verses: versesHide(p, new Set(), { hide: "first", open: new Set(), openAll: false }), foot: "" };
  }
  if (v.rec === "recording") {
    return { panel: `<div class="rec-panel">
      <div class="rec-row"><button class="rec-btn stop" type="button" data-act="recstop" aria-label="녹음 멈추기">${icon("stop")}</button>
      <div class="rec-info"><b>녹음 중 <span id="recTime">0:00</span></b><span>다 외웠으면 멈춤을 누르세요</span></div></div>
      <div class="meter" aria-hidden="true"><i id="recMeter"></i></div>
    </div>`, verses: versesHide(p, new Set(), { hide: "first", open: new Set(), openAll: false }), foot: "" };
  }
  // 다 녹음함 → 들으며 표시
  const n = Object.keys(v.marks).length;
  return { panel: `<div class="rec-panel">
      <audio id="recAudio" controls preload="auto" src="${v.url}"></audio>
      <div class="legend"><span>낱말을 누를 때마다</span><span class="lg-miss">틀림</span><span class="lg-skip">빠뜨림</span><span class="lg-hes">머뭇거림</span><span>→ 지우기</span></div>
    </div>`, verses: versesGrade(p, v.marks), foot: `
    ${v.result ? `<div class="result" style="margin-top:16px">${esc(v.result)}</div>` : ""}
    <div class="breath-ctrl">
      <button class="btn ghost" type="button" data-act="recagain">다시 녹음</button>
      <button class="btn" type="button" data-act="recsave" ${v.saved ? "disabled" : ""}>${v.saved ? "저장했어요" : `채점 저장 (${n}곳)`}</button>
    </div>` };
}

function wireRec() {
  const v = S.view;
  if (v.rec === "recording" && !v.ticking) { v.ticking = true; tickRec(); }
}

async function recStart() {
  const v = S.view;
  if (!navigator.mediaDevices || !window.MediaRecorder) { toast("이 브라우저는 녹음을 지원하지 않아요"); return; }
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  } catch (e) { v.rec = "denied"; render(); return; }
  const types = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm", "audio/aac"];
  const mime = types.find((t) => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || "";
  const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
  const chunks = [];
  rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
  rec.onstop = () => {
    const blob = new Blob(chunks, { type: rec.mimeType || mime || "audio/mp4" });
    if (v.url) URL.revokeObjectURL(v.url);
    v.url = URL.createObjectURL(blob);
    v.rec = "done"; v.marks = {}; v.saved = false; v.result = null;
    stopStream();
    render();
  };
  let ac = null, an = null;
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    const src = ac.createMediaStreamSource(stream);
    an = ac.createAnalyser(); an.fftSize = 512; src.connect(an);
  } catch (e) {}
  function stopStream() {
    stream.getTracks().forEach((t) => t.stop());
    if (ac) ac.close().catch(() => {});
    cancelAnimationFrame(v.raf);
  }
  v.recorder = rec; v.an = an; v.t0 = Date.now(); v.rec = "recording";
  S.cleanup = () => {
    try { if (rec.state !== "inactive") { rec.onstop = null; rec.stop(); } } catch (e) {}
    stopStream();
    if (v.url) URL.revokeObjectURL(v.url);
  };
  rec.start();
  render();
}

function tickRec() {
  const v = S.view;
  const buf = v.an ? new Uint8Array(v.an.fftSize) : null;
  const step = () => {
    if (v.rec !== "recording") { v.ticking = false; return; }
    const s = Math.floor((Date.now() - v.t0) / 1000);
    const t = document.getElementById("recTime");
    if (t) t.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    const mtr = document.getElementById("recMeter");
    if (mtr && v.an) {
      v.an.getByteTimeDomainData(buf);
      let peak = 0; for (const x of buf) peak = Math.max(peak, Math.abs(x - 128));
      mtr.style.width = Math.min(100, (peak / 128) * 160) + "%";
    }
    v.raf = requestAnimationFrame(step);
  };
  step();
}

async function recSave() {
  const v = S.view, c = S.ctx;
  const n = Object.keys(v.marks).length;
  const prev = S.marks[c.p.id];
  try {
    await B.addMarks(S.user.uid, c.p.id, v.marks, { ref: c.p.ref, vol: c.vol, num: c.num, no: c.p.no });
  } catch (e) { toast("저장하지 못했어요. 인터넷 연결을 확인해 주세요."); return; }
  const before = prev && prev.sessions ? prev.lastCount ?? 0 : null;
  v.result = n === 0 ? "표시한 곳 없이 모두 맞게 선포했어요!" :
    before === null ? `${n}곳 표시했어요. 다음 녹음과 비교해 드릴게요.` :
    n < before ? `${n}곳 표시 · 지난번보다 ${before - n}곳 줄었어요.` :
    n === before ? `${n}곳 표시 · 지난번과 같아요.` : `${n}곳 표시 · 지난번보다 ${n - before}곳 늘었어요.`;
  v.saved = true;
  delete S.marks[c.p.id]; S.weak = null;
  await marksOf(c.p.id);
  render();
}

// ───────── 부록 화면 (기도문 · 개념 구호 · 하나님의 이름 · 회개 기도)
async function viewExtra(vol, kind) {
  if (!canVol(vol)) return go("#/");
  const rid = rendering;
  const b = await book(vol);
  if (rid !== rendering) return; // 그새 다른 화면으로 갔으면 그리지 않음
  if (!b) return viewEmpty("#/");
  let title = "", inner = "";
  if (kind === "prayer") {
    title = "암송 기도문";
    inner = `<div class="plain-lines">${b.prayer.map((l) => `<span class="ln">${esc(l)}</span>`).join("")}</div>`;
  } else if (kind === "slogans") {
    title = "암송 선포 개념 구호";
    inner = `<div class="plain-lines">${b.slogans.map((s, i) => `<div class="slogan"><span class="n">${i + 1}</span>
      <div><b>말씀암송은</b><br>${esc(s.text).replace(/\n/g, "<br>")} <small>(${esc(s.ref)})</small></div></div>`).join("")}</div>`;
  } else if (kind === "testimony" && b.testimony) {
    title = b.testimony.title;
    const inl = (t) => esc(t).replace(/_([^_]+)_/g, "<u>$1</u>").replace(/\{v:(\d+)\}/g, '<sup class="qv">$1</sup>');
    inner = `<div class="testi">${b.testimony.blocks.map((x) => x.t === "intro" ? `<div class="t-intro ns">${inl(x.text)}</div>`
      : x.t === "h" ? `<h2 class="t-h">${inl(x.text)}</h2>`
      : x.t === "q" ? `<blockquote class="t-q"><span class="t-qr">${esc(x.ref)}</span>${inl(x.text)}</blockquote>`
      : `<p class="t-p">${inl(x.text)}</p>`).join("")}</div>`;
  } else if (kind === "names" && b.names) {
    title = "하나님의 이름";
    inner = `<div class="plain-lines">${b.names.lines.map((l) => `<span class="ln">${esc(l)}</span>`).join("")}</div>
      <div class="decl ns" style="margin-top:18px">${esc(b.names.close)}</div>`;
  } else return go("#/b/" + vol);
  $app.innerHTML = deskPage(topBar(`${esc(VOL_SHORT[vol])} · <b>${esc(title)}</b>`, "#/b/" + vol),
    tome(`<article class="sheet"><div class="crumb">함께 읽기</div><h1 class="ptitle">${esc(title)}</h1>${inner}</article>`));
}

async function viewList(vol, num, k) {
  if (!canVol(vol)) return go("#/");
  const rid = rendering;
  const st = await stage(vol, num);
  if (rid !== rendering) return; // 그새 다른 화면으로 갔으면 그리지 않음
  const l = st && st.lists && st.lists[k - 1];
  if (!l) return go(`#/s/${vol}/${num}`);
  const kids = !!(l.kids && l.kids.length) && pref("replist", "adult") === "kids";
  let n = 0;
  const body = kids
    ? l.kids.map((g) => `<div class="rep-h ns">${esc(g.title)}</div>${g.items.map((x) => `<div class="rep ns num"><span class="rn">${++n}</span>${esc(x)}</div>`).join("")}`).join("")
    : l.items.map((x) => `<div class="rep ns">${esc(x)}</div>`).join("");
  const tog = l.kids && l.kids.length ? `<div class="opts rep-tog">${[["adult", "어른용"], ["kids", "어린이용"]].map(([val, lab]) =>
    `<button class="chip" type="button" data-pref="replist" data-val="${val}" aria-pressed="${(kids ? "kids" : "adult") === val}">${lab}</button>`).join("")}</div>` : "";
  $app.innerHTML = deskPage(topBar(`${esc(VOL_SHORT[vol])} · <b>${esc(st.label)}</b>`, `#/s/${vol}/${num}`),
    tome(`<article class="sheet"><div class="crumb">${esc(st.label)}</div>
    <h1 class="ptitle">${esc(l.title)}</h1>${tog}<p class="hint ns">한 줄씩 소리 내어 고백합니다</p>
    <div>${body}</div>
    ${l.after ? `<div class="decl ns">${esc(l.after)}</div>` : ""}</article>`));
}

// ───────── 설정
async function viewSettings() {
  const rid = rendering;
  await pushLoad().catch(() => {});
  if (rid !== rendering && location.hash.split("?")[0] !== "#/settings") return;
  const theme = pref("theme", "cream"), size = sizeNow(), mode = pref("mode", "read");
  const E = envInfo(), P = S.pushCfg || {}, on = pushOnHere(), at = alarmTxt(P);
  const devs = Object.entries((S.myPush && S.myPush.devices) || {});
  await plCfg();
  const AL = plLang(), VV = plVoices(AL), VN = plVoiceNow(AL);
  // 2.5 — 묶음 카드 · 한 줄 고르기 · 켜고 끄기는 스위치
  const card = (ic, title, body, right = "") => `<section class="set-card"><div class="cb-h">${icon(ic)}<b>${title}</b>${right ? `<em>${right}</em>` : ""}</div>${body}</section>`;
  const seg = (name, cur, list, label) => `<div class="seg" role="group" aria-label="${label}">${list.map(([val, lb]) => `<button type="button" data-pref="${name}" data-val="${val}" aria-pressed="${val === cur}">${lb}</button>`).join("")}</div>`;
  const tgb = (name, on, onVal, offVal, label) => `<button class="tgb" type="button" role="switch" aria-checked="${on}" aria-label="${label}" data-pref="${name}" data-val="${on ? offVal : onVal}"><i></i></button>`;
  const row = (ic, label, right) => `<div class="set-row">${icon(ic)}<span>${label}</span>${right}</div>`;
  const pushBody = !P.vapidKey || !at ? `<p class="muted">관리자가 알림을 준비하면 여기서 켤 수 있어요.</p>`
    : `<p class="muted">${esc(at)} · “${esc(((P.alarms || []).find((a) => a.on !== false) || {}).title || "말씀선포")}” 알림이 이 기기로 와요.</p>
      ${E.inApp ? `<p class="warn-t">${esc(E.browser)}에서는 알림을 받을 수 없어요. 사파리 · 크롬으로 열어 주세요.</p>`
      : E.ios && !E.app ? `<p class="warn-t">아이폰 · 아이패드는 <b>홈 화면에 추가한 앱</b>에서만 알림을 받을 수 있어요.</p><div class="opts"><a class="btn small" href="#/install">홈 화면에 설치하는 법</a></div>`
      : !E.pushable ? `<p class="warn-t">이 브라우저는 알림을 받을 수 없어요.</p>`
      : row("phone", "이 기기에서 받기", `<button class="tgb" type="button" role="switch" aria-checked="${on}" aria-label="이 기기에서 알림 받기" data-act="${on ? "pushoff" : "pushon"}"><i></i></button>`)}
      ${devs.length ? `<div class="devs">${devs.map(([k, d]) => `<span class="dev">${esc(d.label || "기기")}${k === pref("pushKey", "") ? " <small>· 이 기기</small>" : ""}<button class="iconbtn" type="button" data-act="pushrm" data-v="${esc(k)}" aria-label="이 기기는 그만 받기">${icon("close")}</button></span>`).join("")}</div>` : ""}`;
  const SIZE_SHORT = { "1": "책자 그대로", "0.92": "조금 작게", "0.85": "작게", "0.78": "더 작게", "0.7": "아주 작게" };
  $app.innerHTML = deskPage(topBar("<b>설정</b>", "#/"), tome(`
    <div class="page-h"><span class="kicker">설정</span><h1>나에게 맞게</h1></div>
    <div class="set-cards">
    ${card("globe", isAr() ? "اللغة · Language" : "언어 · Language", `<div class="lang-grid" role="group" aria-label="언어">${LANGS.map(([id, label, sub]) => `<button type="button" data-pref="lang" data-val="${id}" aria-pressed="${id === langMode()}" data-noi18n><b>${label}</b><small>${sub}</small></button>`).join("")}</div>${isBi() ? `<div class="lay-pick" data-noi18n><p class="lay-h">두 언어 화면 배치 · ترتيب الشاشة</p><div class="lay-grid" role="group" aria-label="배치">${LAYOUTS.map(([id, label, sub]) => `<button type="button" data-pref="layout" data-val="${id}" aria-pressed="${id === layoutMode()}"><i class="lay-ico ${id}" aria-hidden="true"><span></span><span></span><span></span></i><b>${label}</b><small>${sub}</small></button>`).join("")}</div></div>` : ""}`)}
    ${card("sun", "화면 모드", `<div class="th-grid">${THEMES.map((t) => `<button class="th-opt" type="button" data-pref="theme" data-val="${t.id}" aria-pressed="${t.id === theme}" title="${esc(t.desc)}">
        <span class="th-sw" style="background:${t.desk}"><i style="background:${t.paper};color:${t.ink}">${isAr() ? "أ" : "가"}</i></span><span>${t.label}</span></button>`).join("")}</div>
      <p class="muted">기기마다 따로 기억해요 · 위쪽 반달 단추로도 바로 바꿀 수 있어요.</p>`, esc((THEMES.find((t) => t.id === theme) || {}).desc || ""))}
    ${card("type", "본문 글자 크기", `<div class="seg fs-seg" role="group" aria-label="본문 글자 크기">${SIZES.map(([v]) => `<button type="button" data-pref="size" data-val="${v}" aria-pressed="${v === size}" aria-label="${SIZE_SHORT[v] || v}"><span style="font-size:${Math.round(20 * Number(v))}px">${isAr() ? "أ" : "가"}</span></button>`).join("")}</div>
      <div class="size-demo paperink"${isAr() ? ' dir="rtl" data-noi18n' : ""}><span class="ln">${isAr() ? "فِي ٱلْبَدْءِ خَلَقَ ٱللهُ ٱلسَّمَاوَاتِ وَٱلْأَرْضَ." : "태초에 하나님이 천지를 창조하시니라"}</span></div>`, `${SIZE_SHORT[size] || ""} · 기기마다 따로`)}
    ${card("head", "듣기", `${isBi() && arAudioReady() ? `<div class="set-sub">음성 언어</div><div class="seg" role="group" aria-label="음성 언어">${[["ar", "العربية"], ["ko", "한국어"]].map(([id, l]) => `<button type="button" data-pref="plLang" data-val="${id}" aria-pressed="${AL === id}" data-noi18n>${l}</button>`).join("")}</div>` : ""}${VV.list.length > 1 ? `<div class="set-sub">목소리</div><div class="vo-grid" role="group" aria-label="목소리">${VV.list.map((x) => `<button type="button" data-pref="${plVoiceKey(AL)}" data-val="${x}" aria-pressed="${x === VN}">${icon("head")}<span>${vLabel(x)}</span></button>`).join("")}</div>` : ""}
      ${row("gauge", "기본 빠르기", seg("plRate", String(Number(pref("plRate", "1")) || 1), [["0.8", "0.8"], ["1", "1.0"], ["1.2", "1.2"]], "기본 빠르기"))}
      ${row("mic", "따라 하기 쉼", seg("plGap", pref("plGap", "1"), PL_GAPS, "따라 하기 쉼"))}
      ${row("list", "다음 본문 이어 듣기", tgb("plCont", pref("plCont", "1") === "1", "1", "0", "다음 본문 이어 듣기"))}`, "본문 화면 위쪽 [듣기]")}
    ${card("sliders", "보기", `${row("star", "별빛 배경", tgb("stars", pref("stars", "on") !== "off", "on", "off", "별빛 배경"))}
      <p class="muted sub-note">오래된 폰에서 느리면 꺼 주세요.</p>
      <div class="set-sub">본문을 열 때 기본 방식</div>${seg("mode", mode, modesNow().map((m) => [m.id, m.label]), "본문을 열 때 기본 방식")}`)}
    ${card("bell", "아침 알림 받기", pushBody)}
    ${card("phone", "앱 · 계정", `${row("dl", E.app ? "앱으로 열려 있어요" : "홈 화면에 앱으로 설치", `<a class="btn ghost small" href="#/install">설치 안내</a>`)}
      ${row("users", esc(S.user.email), `<button class="btn ghost small" type="button" data-act="signout">나가기</button>`)}
      <div class="hc-only">${row("sliders", "접속 통계 (관제탑)", `<button class="btn ghost small" type="button" data-hc-menu>열기</button>`)}</div>`)}
    </div>
    <p class="muted colo">말씀암송 선포구절 · 다니엘 아마츠 · ${VERSION}</p>`));
}

// ───────── 관리자 (사람 관리 · 열람 요청 · 사용 현황 · 아침 알림 · 본문 올리기)
const GROUPS0 = ["교사", "학부모", "학생", "성도", "기타"];
const DAYS = ["일", "월", "화", "수", "목", "금", "토"];
const ALARM0 = () => ({ id: "a" + Date.now().toString(36), on: true, time: "07:00", days: [0, 1, 2, 3, 4, 5, 6], title: "말씀선포", body: "{이름}님, 오늘 말씀 선포 하셨나요?" });
const ADM = { lg: { tab: "sess", days: 7, who: "", q: "" }, fdrawer: pref("admDrawer", "") === "1", tab: "people", q: "", grp: "*", sort: "name", sel: new Set(), open: null, panel: null, data: null, loadedAt: 0, alarms: null,
  us: { days: 30, grp: "*", metric: "users", sort: "quiet", cache: {}, dcache: {}, err: false } };
const tsMs = (t) => !t ? 0 : typeof t === "number" ? t : t.toMillis ? t.toMillis() : t.seconds ? t.seconds * 1000 : t instanceof Date ? t.getTime() : 0;
function ago(t) {
  const ms = tsMs(t); if (!ms) return "";
  const m = Math.floor((Date.now() - ms) / 60000);
  if (m < 2) return "방금"; if (m < 60) return m + "분 전";
  const h = Math.floor(m / 60); if (h < 24) return h + "시간 전";
  const d = Math.floor(h / 24); if (d === 1) return "어제"; if (d < 31) return d + "일 전";
  const x = new Date(ms); return `${x.getFullYear()}.${x.getMonth() + 1}.${x.getDate()}`;
}
const ymd = (t) => { const ms = tsMs(t); if (!ms) return ""; const x = new Date(ms + 9 * 3600e3); return x.toISOString().slice(0, 10); };
const volTxt = (vols) => (vols || []).slice().sort().join("·") + ((vols || []).length ? "권" : "책 없음");

async function admLoad(force) {
  if (ADM.data && !force && Date.now() - ADM.loadedAt < 60000) return ADM.data;
  const safe = (p, d) => p.catch(() => d);
  const [rows, reqs, stats, days, cfgA, cfgP, log, subs] = await Promise.all([
    safe(B.listAllow(), []), safe(B.listRequests(), []), safe(B.listStatsUsers(), []), safe(B.listStatsDays(30), []),
    safe(B.getConfig("admin"), null), safe(B.getConfig("push"), null), safe(B.getConfig("pushLog"), null), safe(B.listPush(), [])]);
  const statBy = {}; stats.forEach((x) => { if (x.email) statBy[x.email] = x; });
  ADM.data = { rows, reqs, stats, statBy, days, groups: (cfgA && cfgA.groups && cfgA.groups.length) ? cfgA.groups : GROUPS0, push: cfgP || {}, log: log || {}, subs };
  ADM.loadedAt = Date.now();
  return ADM.data;
}
const admGroups = (D) => { const g = [...D.groups]; D.rows.forEach((r) => { if (r.group && !g.includes(r.group)) g.push(r.group); }); return g; };
const grpList = (D) => `<datalist id="grpList">${admGroups(D).map((g) => `<option value="${esc(g)}">`).join("")}</datalist>`;
const volChecks = (name, vols) => `<div class="checks">${VOLS.map((v) =>
  `<label><input type="checkbox" name="${esc(name)}" value="${v}" ${(vols || []).includes(v) ? "checked" : ""}>${v}권</label>`).join("")}</div>`;
const checkedVols = (box, name) => [...box.querySelectorAll(`input[name="${name}"]:checked`)].map((x) => x.value);

async function viewAdmin(q = {}) {
  if (!S.admin) return go("#/");
  const rid = rendering;
  if (q.t) ADM.tab = q.t;
  if (!S.super && (ADM.tab === "stats" || ADM.tab === "logs")) ADM.tab = "people";   // 2.4.5 — 사용 현황 · 로그는 수퍼 관리자만
  if (!ADM.data) $app.innerHTML = deskPage(topBar("<b>관리</b>", "#/"), tome(`<p class="muted">불러오는 중…</p>`));
  const D = await admLoad();
  if (ADM.tab === "stats") { ADM.us.grp = "*"; await admUsage(); }
  if (ADM.tab === "audio") await admAudioLoad();
  if (ADM.tab === "logs") { if (ADM.lg.tab === "app") { ADM.us.grp = "*"; await admUsage(); } else await admLogsLoad(); }
  if (rid !== rendering) return;
  // 2.5 — 아이콘 메뉴판 (한눈에 다 보이게 · 잘리지 않게)
  const tabs = [["people", "users", "사람", `<small>${D.rows.length}</small>`], ["req", "inbox", "열람 요청", D.reqs.length ? `<em class="badge">${D.reqs.length}</em>` : ""],
    ...(S.super ? [["stats", "chart", "사용 현황", ""], ["logs", "logs", "로그", ""]] : []), ["alarm", "bell", "아침 알림", ""], ["audio", "wave", "음성", ""], ["content", "upload", "본문 올리기", ""]];
  const body = ADM.tab === "req" ? admReq(D) : ADM.tab === "stats" ? admStats(D) : ADM.tab === "logs" ? admLogs(D) : ADM.tab === "alarm" ? admAlarm(D) : ADM.tab === "audio" ? admAudio() : ADM.tab === "content" ? admContent() : admPeople(D);
  $app.innerHTML = deskPage(topBar("<b>관리</b>", "#/", `<button class="iconbtn" type="button" data-adm="reload" aria-label="새로 불러오기">${icon("refresh")}</button>`), tome(`
    <nav class="adm-menu" role="tablist" aria-label="관리 메뉴" style="--n:${tabs.length}">${tabs.map(([id, ic, lb, ex]) =>
      `<a class="adm-mi" role="tab" href="#/admin?t=${id}" data-nav aria-selected="${ADM.tab === id}">${icon(ic)}<span>${lb}</span>${ex}</a>`).join("")}</nav>
    <div class="adm-body">${body}</div>${grpList(D)}`));
  admWire(D);
}

// ── 사람
function admFilter(D) {
  const q = ADM.q.trim().toLowerCase();
  let list = D.rows.filter((r) => ADM.grp === "*" || (ADM.grp === "" ? !r.group : r.group === ADM.grp));
  if (q) list = list.filter((r) => [r.name, r.email, r.sub, r.memo, r.group].some((x) => String(x || "").toLowerCase().includes(q)));
  const seen = (r) => tsMs((D.statBy[r.email] || {}).lastAt);
  const by = {
    name: (a, b) => (a.name || "힣").localeCompare(b.name || "힣", "ko") || a.email.localeCompare(b.email),
    seen: (a, b) => seen(b) - seen(a),
    new: (a, b) => tsMs(b.createdAt || b.updatedAt) - tsMs(a.createdAt || a.updatedAt),
    group: (a, b) => (a.group || "힣").localeCompare(b.group || "힣", "ko") || (a.name || "").localeCompare(b.name || "", "ko")
  }[ADM.sort] || ((a, b) => 0);
  return list.sort(by);
}
// 2.7.2 — 사람마다 상태 점 하나: ● 7일 안 · ◐ 8~13일 · ○ 14일 넘게 / 아직
const quietDays = (st) => st && st.lastAt ? Math.floor((Date.now() - tsMs(st.lastAt)) / 86400e3) : null;
const ppState = (st) => { const q = quietDays(st); return q === null ? "off" : q <= 7 ? "on" : q <= 13 ? "mid" : "off"; };
const ppDot = (st) => `<i class="pp-dot ${ppState(st)}" aria-hidden="true"></i>`;
function admPeopleList(D) {
  const list = admFilter(D);
  if (!list.length) return `<p class="muted adm-empty">${D.rows.length ? "찾는 사람이 없어요." : "아직 등록된 사람이 없어요. 위에서 추가하거나, 들어온 사람이 남긴 열람 요청을 허용해 주세요."}</p>`;
  return list.map((r) => {
    const st = D.statBy[r.email] || {}, open = ADM.open === r.email;
    return `<div class="pp${open ? " open" : ""}" data-email="${esc(r.email)}">
      <label class="pp-ck"><input type="checkbox" data-sel="${esc(r.email)}" ${ADM.sel.has(r.email) ? "checked" : ""} aria-label="${esc(r.name || r.email)} 고르기"></label>
      <button class="pp-main" type="button" data-adm="ppopen" aria-expanded="${open}"><span class="pp-av" aria-hidden="true">${esc((r.name || r.email || "?").trim().charAt(0).toUpperCase())}</span><span class="pp-tx">
        <span class="pp-n"><b>${esc(r.name || "이름 없음")}</b>${r.group ? `<i class="gb">${esc(r.group)}</i>` : ""}${r.sub ? `<small>${esc(r.sub)}</small>` : ""}${r.role === "admin" ? '<i class="gb ad">관리자</i>' : ""}</span>
        <span class="pp-e">${esc(r.email)} · ${volTxt(r.vols)}</span></span>
      </button>
      <span class="pp-seen">${st.lastAt ? `<small>${ppDot(st)}${ago(st.lastAt)}</small>` : `<small class="never">${ppDot(st)}아직 안 들어옴</small>`}</span>
    </div>${open ? admEdit(D, r) : ""}`;
  }).join("");
}
function admEdit(D, r) {
  const st = D.statBy[r.email] || {};
  return `<form class="pp-edit" data-email="${esc(r.email)}" id="ppEdit">
    <div class="pp-sum">${st.lastAt ? [["마지막 접속", ago(st.lastAt)], ["들어온 날", `${st.days || 1}일`], ["들어온 횟수", `${nf(st.visits || 0)}번`], ["외운 본문", `${st.mem || 0}개`],
        ["마지막에 본 본문", esc(st.lastRef || "—")], ["기기", `${esc(st.kind === "phone" ? "폰" : st.kind === "tablet" ? "패드" : st.kind === "desktop" ? "컴퓨터" : st.kind || "—")}${st.app ? " · 홈 화면 앱" : ""}`]].map(([k, v]) => `<div><small>${k}</small><b>${v}</b></div>`).join("")
      : `<p class="muted">아직 한 번도 들어오지 않았어요. 앱 주소와 구글 로그인 방법을 다시 알려 주세요.</p>`}</div>
    <div class="g2"><label>이름<input type="text" name="name" value="${esc(r.name || "")}" maxlength="60" placeholder="홍길동"></label>
      <label>분류<input type="text" name="group" list="grpList" value="${esc(r.group || "")}" maxlength="40" placeholder="고르거나 적기"></label></div>
    <div class="g2"><label>세부 (선택)<input type="text" name="sub" value="${esc(r.sub || "")}" maxlength="60" placeholder="3학년 · 1반 · 찬양팀"></label>
      <label>역할<select name="role"><option value="user" ${r.role !== "admin" ? "selected" : ""}>열람</option><option value="admin" ${r.role === "admin" ? "selected" : ""}>관리자</option></select></label></div>
    <label>메모 (선택)<input type="text" name="memo" value="${esc(r.memo || "")}" maxlength="300" placeholder="관리자만 봐요"></label>
    <div><span class="muted">볼 수 있는 책</span>${volChecks("ev", r.vols)}</div>
    <p class="muted pp-info">등록 ${ymd(r.createdAt) || "예전"}${r.addedBy ? " · " + esc(r.addedBy) : ""}</p>
    <div class="row-btns"><button class="btn small" type="submit">저장</button><button class="btn ghost small" type="button" data-adm="ppclose">닫기</button>
      <button class="btn ghost small danger" type="button" data-adm="ppdel">삭제</button></div></form>`;
}
function admPeople(D) {
  const gs = admGroups(D), n = (g) => D.rows.filter((r) => g === "" ? !r.group : r.group === g).length;
  const chips = [["*", "전체", D.rows.length], ...gs.map((g) => [g, g, n(g)]).filter((x) => x[2] || D.groups.includes(x[0])), ...(n("") ? [["", "분류 없음", n("")]] : [])];
  const panel = ADM.panel === "add" ? `<form class="adm-add" id="addForm">
      <div class="g2"><label>구글 메일 주소<input type="email" name="email" required placeholder="name@gmail.com" autocomplete="off"></label>
        <label>이름<input type="text" name="name" maxlength="60" placeholder="홍길동"></label></div>
      <div class="g2"><label>분류<input type="text" name="group" list="grpList" maxlength="40" placeholder="고르거나 적기"></label>
        <label>세부 (선택)<input type="text" name="sub" maxlength="60" placeholder="3학년 · 1반"></label></div>
      <div><span class="muted">볼 수 있는 책</span>${volChecks("v_new", VOLS)}</div>
      <div class="row-btns"><button class="btn" type="submit">등록</button><button class="btn ghost" type="button" data-adm="panel" data-v="">닫기</button></div></form>`
    : ADM.panel === "bulk" ? `<form class="adm-add" id="bulkForm">
      <label>한 줄에 한 명씩 붙여 넣기 <small>이름, 메일, 분류, 세부 순서 (쉼표나 탭으로 나눔 · 엑셀에서 복사해도 돼요)</small>
        <textarea name="lines" rows="7" placeholder="김하늘, sky@gmail.com, 학부모, 3학년&#10;이바다, sea@gmail.com, 교사&#10;park@gmail.com"></textarea></label>
      <div class="g2"><label>분류가 비어 있는 줄은<input type="text" name="group" list="grpList" maxlength="40" placeholder="고르거나 적기"></label><span></span></div>
      <div><span class="muted">볼 수 있는 책</span>${volChecks("v_bulk", VOLS)}</div>
      <p class="muted" id="bulkMsg">붙여 넣으면 몇 명인지 바로 세어 드려요.</p>
      <div class="row-btns"><button class="btn" type="submit">한꺼번에 등록</button><button class="btn ghost" type="button" data-adm="panel" data-v="">닫기</button></div></form>`
    : ADM.panel === "groups" ? `<form class="adm-add" id="grpForm">
      <label>분류 이름 <small>쉼표로 나눠 적어요. 이 순서대로 보여요.</small><input type="text" name="groups" value="${esc(D.groups.join(", "))}"></label>
      <p class="muted">분류 이름을 바꿔도 이미 등록된 사람의 분류는 그대로예요. (사람을 골라 '분류 바꾸기'로 한꺼번에 바꿀 수 있어요)</p>
      <div class="row-btns"><button class="btn" type="submit">저장</button><button class="btn ghost" type="button" data-adm="panel" data-v="">닫기</button></div></form>` : "";
  const sel = ADM.sel.size ? `<div class="sel-bar" id="selBar"><b>${ADM.sel.size}명 골랐어요</b>
      <span class="sb-g"><input type="text" id="selGroup" list="grpList" placeholder="분류" maxlength="40"><button class="btn small" type="button" data-adm="selgroup">분류 바꾸기</button></span>
      <span class="sb-g">${volChecks("v_sel", VOLS)}<button class="btn small" type="button" data-adm="selvols">책 바꾸기</button></span>
      <span class="sb-g"><button class="btn ghost small danger" type="button" data-adm="seldel">삭제</button><button class="btn ghost small" type="button" data-adm="selnone">고르기 풀기</button></span></div>` : "";
  // 2.5 — 등록 하나만 크게 + 찾기 + ⋯(나머지) · 분류 · 정렬은 서랍(열면 모두 보임, 잘리지 않음)
  const SORTS = [["name", "이름순"], ["group", "분류순"], ["seen", "최근 접속순"], ["new", "최근 등록순"]];
  const curG = chips.find((x) => x[0] === ADM.grp) || chips[0], shown = admFilter(D).length;
  const more = (v, ic, lb, act = "panel") => `<button type="button" data-adm="${act}" data-v="${v}">${icon(ic)}<span>${lb}</span></button>`;
  return `<div class="adm-bar">
      <button class="btn small adm-add-btn" type="button" data-adm="panel" data-v="add">${icon("plus")}<span>한 명 등록</span></button>
      <label class="adm-q">${icon("search")}<input type="search" id="admQ" value="${esc(ADM.q)}" placeholder="이름 · 메일 · 메모" aria-label="사람 찾기"></label>
      <details class="adm-more"><summary class="iconbtn" aria-label="더 보기">${icon("dots")}</summary>
        <div class="adm-pop">${more("bulk", "usersplus", "여러 명 한꺼번에")}${more("groups", "tag", "분류 이름 정하기")}${more("", "dl", "엑셀(CSV) 내려받기", "csv")}</div></details></div>
    ${panel}
    <div class="adm-drawer${ADM.fdrawer ? " open" : ""}">
      <button class="adm-dh" type="button" data-adm="fdrawer" aria-expanded="${!!ADM.fdrawer}">${icon("filter")}<span>분류 <b>${esc(curG[1])}</b> · ${esc((SORTS.find((x) => x[0] === ADM.sort) || SORTS[0])[1])}</span><em>${shown}명</em>${icon(ADM.fdrawer ? "chevu" : "chevd")}</button>
      ${ADM.fdrawer ? `<div class="adm-db">
        <div class="adm-dl">분류로 보기</div>
        <div class="grp-chips" role="group" aria-label="분류로 보기">${chips.map(([v, l, c]) => `<button class="chip" type="button" data-adm="grp" data-v="${esc(v)}" aria-pressed="${ADM.grp === v}">${esc(l)} <small>${c}</small></button>`).join("")}</div>
        <div class="adm-dl">정렬</div>
        <div class="grp-chips" role="group" aria-label="정렬">${SORTS.map(([v, l]) => `<button class="chip" type="button" data-adm="sort" data-v="${v}" aria-pressed="${ADM.sort === v}">${l}</button>`).join("")}</div>
        <label class="pp-all"><input type="checkbox" id="selAll"> 보이는 사람 ${shown}명 모두 고르기</label></div>` : ""}
    </div>
    ${sel}
    <p class="pp-legend"><span>${ppDot({ lastAt: Date.now() })}7일 안에 들어옴</span><span>${ppDot({ lastAt: Date.now() - 9 * 86400e3 })}8~13일</span><span>${ppDot(null)}14일 넘게 · 아직</span></p>
    <div class="pp-list" id="ppList">${admPeopleList(D)}</div>`;
}
function parseBulk(text, defGroup) {
  const out = [], bad = [];
  text.split(/\r?\n/).forEach((line) => {
    const t = line.split(/[,\t;]/).map((x) => x.trim()).filter(Boolean);
    if (!t.length) return;
    const ei = t.findIndex((x) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x));
    if (ei < 0) { bad.push(line.trim()); return; }
    const email = t[ei].toLowerCase(), rest = t.filter((x, i) => i !== ei);
    out.push({ email, name: rest[0] || "", group: rest[1] || defGroup || "", sub: rest.slice(2).join(" · ") });
  });
  const seen = new Set(); return { list: out.filter((x) => !seen.has(x.email) && seen.add(x.email)), bad };
}
function csvDownload(D) {
  const q = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const head = ["이름", "메일", "분류", "세부", "볼 수 있는 책", "역할", "메모", "등록일", "마지막 접속", "들어온 날 수", "들어온 횟수", "본 본문", "외운 본문"];
  const lines = admFilter(D).map((r) => { const s = D.statBy[r.email] || {};
    return [r.name, r.email, r.group, r.sub, (r.vols || []).sort().join(" "), r.role === "admin" ? "관리자" : "열람", r.memo, ymd(r.createdAt), ymd(s.lastAt), s.days || 0, s.visits || 0, s.views || 0, s.mem || 0].map(q).join(","); });
  const blob = new Blob(["﻿" + [head.map(q).join(","), ...lines].join("\r\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `말씀선포_사람목록_${B.kstDay()}.csv`;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}

// ── 열람 요청
function admReq(D) {
  if (!D.reqs.length) return `<p class="muted adm-empty">새 열람 요청이 없어요.<br>처음 들어온 사람이 이름을 적어 '열람 요청'을 누르면 여기에 보여요.</p>
    <div class="howto"><b>사람들에게 이렇게 알려 주세요</b><ol><li>앱 주소를 열고 구글 계정으로 들어가기</li><li>이름을 적고 [열람 요청 보내기]</li><li>관리자가 허용하면 바로 볼 수 있어요</li></ol></div>`;
  const list = D.reqs.slice().sort((a, b) => tsMs(b.at) - tsMs(a.at));
  return `<p class="muted">구글로 들어와 열람 요청을 남긴 사람이에요. 분류와 책을 확인하고 [허용]을 누르면 바로 볼 수 있어요.</p>
    <div class="adm-acts"><button class="btn small" type="button" data-adm="reqall">보이는 요청 모두 허용 (${list.length}명)</button></div>
    ${list.map((r) => `<form class="rq" data-email="${esc(r.email)}">
      <div class="rq-h"><b>${esc(r.name || r.dname || "이름 없음")}</b><span>${esc(r.email)} · ${ago(r.at)}</span>${r.note ? `<p class="rq-note">“${esc(r.note)}”</p>` : ""}</div>
      <div class="g3"><label>이름<input type="text" name="name" value="${esc(r.name || r.dname || "")}" maxlength="60"></label>
        <label>분류<input type="text" name="group" list="grpList" maxlength="40" placeholder="고르거나 적기"></label>
        <label>세부 (선택)<input type="text" name="sub" maxlength="60" value=""></label></div>
      <div class="rq-f">${volChecks("rv", VOLS)}<span class="row-btns"><button class="btn small" type="button" data-adm="reqok">허용</button><button class="btn ghost small danger" type="button" data-adm="reqno">거절</button></span></div>
    </form>`).join("")}`;
}

// ── 사용 현황 (2.4 — '목자의 삶'과 같은 방식) · 2.0부터 모인 접속 기록도 함께
//  기간 안의 칸만 읽음 (기간 × 사람 수) · 한 번 읽으면 [새로 읽기] 전까지 다시 안 읽음
const US_PERIOD = [[7, "7일"], [30, "30일"], [90, "90일"], [180, "6개월"], [365, "1년"]];
const nf = (n) => Number(n || 0).toLocaleString("ko-KR");
const minTxt = (m) => !m ? "0분" : m < 60 ? `${Math.round(m)}분` : `${Math.floor(m / 60)}시간${Math.round(m % 60) ? ` ${Math.round(m % 60)}분` : ""}`;
const dayMinus = (n) => B.kstDay(Date.now() - n * 86400e3);
const daysAgo = (day) => Math.round((Date.parse(B.kstDay() + "T00:00Z") - Date.parse(day + "T00:00Z")) / 86400e3);
const fmtDay = (d) => `${Number(d.slice(5, 7))}/${Number(d.slice(8))}`;
const sumObj = (o) => Object.values(o || {}).reduce((n, v) => n + (Number(v) || 0), 0);
const addObj = (a, b) => { Object.entries(b || {}).forEach(([k, v]) => { a[k] = (a[k] || 0) + (Number(v) || 0); }); return a; };
async function admUsage(force) {
  const U = ADM.us;
  if (force) { U.cache = {}; U.dcache = {}; }
  if (!U.cache[U.days]) {
    await flushUsage();
    const [u, d] = await Promise.all([B.listUsage(U.days).catch(() => null), B.listStatsDays(U.days).catch(() => [])]);
    U.cache[U.days] = u || []; U.dcache[U.days] = d || []; U.err = !u;
  }
}
function usStats(D) {
  const U = ADM.us, days = U.days, today = B.kstDay(), w7 = dayMinus(6), from = dayMinus(days - 1);
  const grpOf = (email) => ((D.rows.find((r) => r.email === email) || {}).group || "");
  const reg = D.rows.filter((r) => U.grp === "*" || (r.group || "") === U.grp);
  const regE = new Set(reg.map((r) => r.email));
  const uidE = {}; D.stats.forEach((x) => { if (x.email) uidE[x.uid] = x.email; });
  const rows = (U.cache[days] || []).filter((x) => regE.has(x.email));
  rows.forEach((x) => { uidE[x.uid] = x.email; });
  const dayList = []; for (let i = days - 1; i >= 0; i--) dayList.push(dayMinus(i));
  const byDay = Object.fromEntries(dayList.map((d) => [d, { users: new Set(), mins: 0, opens: 0, seen: new Set() }]));
  const people = {};
  const P = (uid) => people[uid] = people[uid] || { uid, email: uidE[uid], days: new Set(), mins: 0, opens: 0, acts: 0, screens: {}, last: "", L: null };
  rows.forEach((x) => {
    const B0 = byDay[x.date]; if (B0) { B0.users.add(x.uid); B0.mins += x.mins || 0; B0.opens += x.opens || 0; B0.seen.add(x.uid); }
    const p = P(x.uid); p.days.add(x.date); p.mins += x.mins || 0; p.opens += x.opens || 0; p.acts += sumObj(x.acts); addObj(p.screens, x.screens);
    if (x.date >= p.last) { p.last = x.date; p.L = x; }
  });
  // 2.0부터 모인 '날짜별 접속' — 사용 현황 칸이 없는 날(2.4 이전)도 사람 수 · 연 횟수에 넣음
  (U.dcache[days] || []).forEach((x) => { const B0 = byDay[x.day]; if (!B0) return;
    Object.entries(x.u || {}).forEach(([uid, n]) => { if (!regE.has(uidE[uid])) return;
      B0.users.add(uid); if (!B0.seen.has(uid)) B0.opens += Number(n) || 0;
      const p = P(uid); p.days.add(x.day); if (x.day > p.last) p.last = x.day; }); });
  return { U, days, today, w7, from, reg, regE, rows, dayList, byDay, people, grpOf };
}
// 2.7.2 — 앱 상태 (홈 화면 앱 · 최신 버전 · 기기 · 환경 · 오류) → 로그 탭 '앱 상태'에서 봄
function appHealth(D) {
  const X = usStats(D), { days, rows, people } = X, curVer = VERSION, Pl = Object.values(people);
  const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
  const latest = Pl.map((p) => p.L).filter(Boolean), withVer = latest.filter((l) => l.ver);
  const pwaN = withVer.filter((l) => l.pwa).length, verN = withVer.filter((l) => l.ver === curVer).length;
  const errs = {}; rows.forEach((x) => Object.entries(x.errs || {}).forEach(([k, v]) => {
    const e = errs[k] = errs[k] || { n: 0, users: new Set(), last: "", vers: new Set() };
    e.n += v; e.users.add(x.uid); if (x.date > e.last) e.last = x.date; if (x.ver) e.vers.add(x.ver); }));
  const errN = Object.values(errs).reduce((n, e) => n + e.n, 0);
  const loadSum = rows.reduce((n, x) => n + (x.loadSum || 0), 0), loadN = rows.reduce((n, x) => n + (x.loadN || 0), 0);
  const T = (k, v, sub, tone) => `<div class="tile${tone ? " " + tone : ""}"><small>${k}</small><b>${v}</b><span>${sub}</span></div>`;
  const cnt = (f) => latest.reduce((o, l) => { const k = f(l); if (k) o[k] = (o[k] || 0) + 1; return o; }, {});
  const PB = (m, hl) => { const L = Object.entries(m).sort((a, b) => hl ? String(b[0]).localeCompare(String(a[0]), undefined, { numeric: true }) : b[1] - a[1]), t = L.reduce((n, x) => n + x[1], 0) || 1;
    return L.length ? `<div class="us-stack">${L.map(([k, v], i) => `<i style="width:${(v / t * 100).toFixed(2)}%;--o:${Math.max(0.28, 1 - i * 0.2).toFixed(2)}" class="${hl && k === hl ? "hl" : ""}" title="${esc(k)} ${v}명"></i>`).join("")}</div>
      <div class="us-leg">${L.map(([k, v], i) => `<span class="${hl && k === hl ? "hl" : ""}"><i style="--o:${Math.max(0.28, 1 - i * 0.2).toFixed(2)}"></i>${esc(k)} <b>${v}</b></span>`).join("")}</div>` : `<p class="muted us-empty">—</p>`; };
  const EL = Object.entries(errs).sort((a, b) => b[1].n - a[1].n).slice(0, 20);
  const old = latest.filter((l) => l.ver && l.ver !== curVer).length;
  return `<p class="us-note">최근 ${days}일 동안 들어온 사람마다 마지막 기록 기준이에요. 기간은 '사용 현황'에서 고른 것과 같아요.</p>
    <div class="tiles us-tiles">
      ${T("홈 화면 앱", `${pct(pwaN, withVer.length)}%`, `${pwaN}/${withVer.length}명이 앱으로`, withVer.length && pct(pwaN, withVer.length) < 50 ? "warn" : "")}
      ${T("최신 버전", `${pct(verN, withVer.length)}%`, `${curVer} 쓰는 사람 ${verN}/${withVer.length}`, verN < withVer.length ? "warn" : "")}
      ${T("여는 속도", loadN ? `${(loadSum / loadN / 1000).toFixed(1)}초` : "—", loadN ? `평균 · ${nf(loadN)}번 잼` : "2.4부터 잼")}
      ${T("오류", nf(errN), errN ? `${Object.keys(errs).length}가지 · 아래 목록` : "문제 없어요", errN ? "bad" : "")}
    </div>
    ${old ? `<p class="us-note">예전 버전을 쓰는 사람이 ${old}명 있어요 — 앱을 완전히 닫았다 다시 열면 새 버전이 들어와요.</p>` : ""}
    <div class="us-grid">
      <section class="us-card us-wide"><div class="us-h"><h3>기기 · 환경</h3><span class="muted">사람마다 마지막 기록</span></div>
        <p class="us-lab">기기</p>${PB(cnt((l) => l.device))}
        <p class="us-lab">운영체제</p>${PB(cnt((l) => l.os))}
        <p class="us-lab">브라우저</p>${PB(cnt((l) => l.br))}
        <p class="us-lab">앱 버전</p>${PB(cnt((l) => l.ver), curVer)}
        ${latest.some((l) => /안$/.test(l.br || "")) ? `<p class="us-note">카카오톡 · 네이버 앱 안에서 연 사람이 있어요 — 구글 로그인이 막힐 수 있어요.</p>` : ""}</section>
      <section class="us-card us-wide"><div class="us-h"><h3>오류</h3><span class="muted">어느 화면에서 · 몇 번 · 몇 사람</span></div>
        ${EL.length ? `<div class="st-wrap"><table class="st-t us-tbl"><thead><tr><th>화면</th><th>오류</th><th class="n">횟수</th><th class="n">사람</th><th>마지막</th><th>버전</th></tr></thead><tbody>
          ${EL.map(([k, e]) => { const [w, ...m] = k.split(" | "); return `<tr><td>${esc(SCREEN_NAME[w] || w)}</td><td class="t mono">${esc(m.join(" | "))}</td><td class="n">${nf(e.n)}</td><td class="n">${e.users.size}</td><td>${fmtDay(e.last)}</td><td class="t">${esc([...e.vers].join(", "))}</td></tr>`; }).join("")}
          </tbody></table></div>` : `<p class="muted us-empty">${days}일 동안 기록된 오류가 없어요.</p>`}</section>
    </div>`;
}
function admStats(D) {
  const X = usStats(D), { U, days, today, w7, reg, rows, dayList, byDay, people } = X;
  const curVer = VERSION, Pl = Object.values(people);
  const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
  const todayN = byDay[today] ? byDay[today].users.size : 0;
  const w7N = new Set(dayList.filter((d) => d >= w7).flatMap((d) => [...byDay[d].users])).size;
  const minRows = rows.filter((x) => x.mins !== undefined);
  const avgMin = minRows.length ? minRows.reduce((n, x) => n + (x.mins || 0), 0) / minRows.length : 0;
  const latest = Pl.map((p) => p.L).filter(Boolean), withVer = latest.filter((l) => l.ver);
  const pwaN = withVer.filter((l) => l.pwa).length, verN = withVer.filter((l) => l.ver === curVer).length;
  const errs = {}; rows.forEach((x) => Object.entries(x.errs || {}).forEach(([k, v]) => {
    const e = errs[k] = errs[k] || { n: 0, users: new Set(), last: "", vers: new Set() };
    e.n += v; e.users.add(x.uid); if (x.date > e.last) e.last = x.date; if (x.ver) e.vers.add(x.ver); }));
  const errN = Object.values(errs).reduce((n, e) => n + e.n, 0);
  const loadSum = rows.reduce((n, x) => n + (x.loadSum || 0), 0), loadN = rows.reduce((n, x) => n + (x.loadN || 0), 0);
  const memAvg = reg.length ? reg.reduce((n, r) => n + ((D.statBy[r.email] || {}).mem || 0), 0) / reg.length : 0;
  const devs = D.subs.reduce((a, x) => a + Object.keys(x.devices || {}).length, 0), subsN = D.subs.filter((x) => Object.keys(x.devices || {}).length && X.regE.has(x.email)).length;
  const firstUse = rows.reduce((m, x) => !m || x.date < m ? x.date : m, "");
  const T = (k, v, sub, tone) => `<div class="tile${tone ? " " + tone : ""}"><small>${k}</small><b>${v}</b><span>${sub}</span></div>`;

  // 날마다
  const metric = U.metric, mUnit = metric === "users" ? "명" : metric === "mins" ? "분" : "번";
  const val = (d) => metric === "users" ? byDay[d].users.size : metric === "mins" ? byDay[d].mins : byDay[d].opens;
  // 2.4.5 — 기간이 길면(120일 넘게) 한 주씩 묶어서 막대 하나
  const bk = days > 120 ? 7 : 1, groups = [];
  for (let g = 0; g < dayList.length; g += bk) groups.push(dayList.slice(g, g + bk));
  const gval = (G) => metric === "users" ? new Set(G.flatMap((d) => [...byDay[d].users])).size : G.reduce((n, d) => n + val(d), 0);
  const peak = Math.max(1, ...groups.map(gval)), W = 1000, H = 170, bw = W / groups.length;
  const step = groups.length <= 7 ? 1 : groups.length <= 31 ? 7 : groups.length <= 92 ? 15 : 8;
  const chart = `<svg class="us-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${bk > 1 ? "주마다" : "날마다"} ${mUnit}">
      ${[0.5, 1].map((f) => `<line x1="0" x2="${W}" y1="${H - 5 - f * 150}" y2="${H - 5 - f * 150}" class="gl"/>`).join("")}
      ${groups.map((G, i) => { const d = G[0], v = gval(G), h = v ? Math.max(v / peak * 150, 3) : 0, wk = new Date(d + "T00:00Z").getUTCDay();
        return `<rect x="${(i * bw + bw * 0.14).toFixed(1)}" y="${(H - 5 - h).toFixed(1)}" width="${(bw * 0.72).toFixed(1)}" height="${h.toFixed(1)}" class="${bk === 1 && wk === 0 ? "sun" : ""}${G.includes(today) ? " now" : ""}"><title>${fmtDay(d)}${bk > 1 ? " 주" : ""} · ${nf(v)}${mUnit}</title></rect>`; }).join("")}
    </svg>
    <div class="us-x">${groups.map((G, i) => (groups.length - 1 - i) % step === 0 ? `<span style="left:${((i + 0.5) * bw / 10).toFixed(2)}%">${fmtDay(G[0])}</span>` : "").join("")}</div>`;

  // 요일 × 시간 (사용 분)
  const HM = Array.from({ length: 7 }, () => Array(24).fill(0));
  rows.forEach((x) => { const wd = (new Date(x.date + "T00:00Z").getUTCDay() + 6) % 7; Object.entries(x.hours || {}).forEach(([h, v]) => { if (HM[wd][+h] !== undefined) HM[wd][+h] += v; }); });
  const hmPeak = Math.max(1, ...HM.flat()), WD = ["월", "화", "수", "목", "금", "토", "일"];
  let best = [0, 0, 0]; HM.forEach((r, i) => r.forEach((v, h) => { if (v > best[0]) best = [v, i, h]; }));
  const heat = `<div class="hm"><span></span>${Array.from({ length: 24 }, (_, h) => `<span class="hx">${h % 6 === 0 ? h : ""}</span>`).join("")}
    ${HM.map((r, i) => `<span class="hy">${WD[i]}</span>${r.map((v, h) => `<i class="${v ? "" : "z"}" style="--a:${v ? (0.16 + 0.84 * v / hmPeak).toFixed(2) : 1}" title="${WD[i]}요일 ${h}시 · ${nf(v)}분"></i>`).join("")}`).join("")}</div>
    <p class="us-note">${best[0] ? `가장 많이 쓰는 때 — <b>${WD[best[1]]}요일 ${best[2]}시</b> 무렵 · 진할수록 많이 씀 (한국 시간)` : "시간대 기록은 2.4 버전부터 쌓여요."}</p>`;

  // 막대 목록 · 띠 그래프
  const HB = (m, nameOf, max = 12, skip = SCREEN_SKIP) => { const L = Object.entries(m).filter(([k]) => !skip.has(k)).sort((a, b) => b[1] - a[1]).slice(0, max), top = L.length ? L[0][1] : 1;
    return L.length ? `<div class="us-hb">${L.map(([k, v]) => `<div class="hb"><span class="who" title="${esc(nameOf(k))}">${esc(nameOf(k))}</span>
      <span class="track"><i style="width:${Math.max(2, Math.round(v / top * 100))}%"></i></span><span class="n">${nf(v)}</span></div>`).join("")}</div>` : `<p class="muted us-empty">아직 쌓인 게 없어요.</p>`; };
  const cnt = (f) => latest.reduce((o, l) => { const k = f(l); if (k) o[k] = (o[k] || 0) + 1; return o; }, {});
  const PB = (m, hl) => { const L = Object.entries(m).sort((a, b) => hl ? String(b[0]).localeCompare(String(a[0]), undefined, { numeric: true }) : b[1] - a[1]), t = L.reduce((n, x) => n + x[1], 0) || 1;
    return L.length ? `<div class="us-stack">${L.map(([k, v], i) => `<i style="width:${(v / t * 100).toFixed(2)}%;--o:${Math.max(0.28, 1 - i * 0.2).toFixed(2)}" class="${hl && k === hl ? "hl" : ""}" title="${esc(k)} ${v}명"></i>`).join("")}</div>
      <div class="us-leg">${L.map(([k, v], i) => `<span class="${hl && k === hl ? "hl" : ""}"><i style="--o:${Math.max(0.28, 1 - i * 0.2).toFixed(2)}"></i>${esc(k)} <b>${v}</b></span>`).join("")}</div>` : `<p class="muted us-empty">—</p>`; };
  const scr = rows.reduce((o, x) => addObj(o, x.screens), {}), act = rows.reduce((o, x) => addObj(o, x.acts), {}), stg = rows.reduce((o, x) => addObj(o, x.stg), {});
  const stgName = (k) => { const [v, n] = k.split("_"); return `${v}권 ${n}단계`; };

  // 개선 힌트
  const usersOf = (k) => Pl.filter((p) => p.screens[k]).length;
  const scrKeys = Object.keys(SCREEN_NAME).filter((k) => !SCREEN_SKIP.has(k));
  const unused = rows.length ? scrKeys.filter((k) => !scr[k]) : [];
  const rare = scrKeys.filter((k) => scr[k] && Pl.length >= 3 && usersOf(k) <= Math.max(1, Math.floor(Pl.length * 0.2)));
  const noUse = reg.filter((r) => !Pl.some((p) => p.email === r.email));
  const never = reg.filter((r) => !D.statBy[r.email]);
  const nm = (r) => `<span class="nm">${esc(r.name || r.email)}${r.group ? `<small>${esc(r.group)}</small>` : ""}</span>`;

  // 분류별
  const gRows = [...admGroups(D), ""].map((g) => { const ppl = D.rows.filter((r) => g === "" ? !r.group : r.group === g); if (!ppl.length) return "";
    const pp = ppl.map((r) => Pl.find((p) => p.email === r.email)).filter(Boolean), a7 = ppl.filter((r) => { const p = Pl.find((q) => q.email === r.email); return p && p.last >= w7; }).length;
    const mins = pp.reduce((n, p) => n + p.mins, 0), mem = ppl.reduce((n, r) => n + ((D.statBy[r.email] || {}).mem || 0), 0);
    return `<tr><th>${esc(g || "분류 없음")}</th><td>${ppl.length}</td><td>${pp.length}<small> (${pct(pp.length, ppl.length)}%)</small></td><td>${a7}</td><td>${minTxt(pp.length ? mins / pp.length : 0)}</td><td>${(mem / ppl.length).toFixed(1)}</td></tr>`; }).join("");

  // 사람별
  const list = reg.map((r) => ({ r, p: Pl.find((x) => x.email === r.email) || null, s: D.statBy[r.email] || null }));
  const lastMs = (x) => tsMs(x.s && x.s.lastAt) || (x.p && x.p.last ? Date.parse(x.p.last + "T00:00Z") : 0);
  const sorter = { quiet: (a, b) => lastMs(a) - lastMs(b), most: (a, b) => ((b.p && b.p.mins) || 0) - ((a.p && a.p.mins) || 0) || lastMs(b) - lastMs(a),
    mem: (a, b) => ((b.s && b.s.mem) || 0) - ((a.s && a.s.mem) || 0), name: (a, b) => (a.r.name || a.r.email).localeCompare(b.r.name || b.r.email, "ko") }[U.sort];
  const topScr = (p) => Object.entries(p.screens).filter(([k]) => !["lib", "book", "admin"].includes(k)).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([k]) => SCREEN_NAME[k] || k).join(" · ");
  const ppl = list.sort(sorter).map((x) => { const L = (x.p && x.p.L) || {}, q = lastMs(x) ? Math.floor((Date.now() - lastMs(x)) / 86400e3) : null;
    return `<tr class="${q === null || q >= 14 ? "warn" : ""}"><td>${nm(x.r)}</td>
      <td><span class="chip ${q === null || q >= 14 ? "warn" : q <= 1 ? "ok" : ""}">${q === null ? "아직" : x.s && x.s.lastAt ? ago(x.s.lastAt) : daysAgo(x.p.last) === 0 ? "오늘" : daysAgo(x.p.last) + "일 전"}</span></td>
      <td class="n">${x.p ? x.p.days.size : 0}<small>/${days}일</small></td><td class="n">${x.p && x.p.L ? minTxt(x.p.mins) : "-"}</td><td class="n">${x.p && x.p.L ? nf(x.p.acts) : "-"}</td>
      <td class="n">${x.s ? x.s.mem || 0 : "-"}</td><td class="t">${esc((x.p && topScr(x.p)) || (x.s && x.s.lastRef) || "—")}</td>
      <td class="t">${esc(L.device || "")}${L.pwa ? ` <span class="tag">앱</span>` : ""}${L.ver ? ` <span class="tag ${L.ver === curVer ? "" : "old"}">${esc(L.ver)}</span>` : ""}</td></tr>`; }).join("");
  const EL = Object.entries(errs).sort((a, b) => b[1].n - a[1].n).slice(0, 20);
  const grpChips = [["*", "모두", D.rows.length], ...admGroups(D).map((g) => [g, g, D.rows.filter((r) => r.group === g).length]).filter((x) => x[2])];

  // 챙길 사람 — 이름을 누르면 '사람' 탭에서 그 사람이 열림
  const careOf = reg.map((r) => ({ r, q: quietDays(D.statBy[r.email]) })).filter((x) => x.q === null || x.q >= 14).sort((a, b) => (b.q ?? 1e9) - (a.q ?? 1e9));
  const careBtn = (x) => `<button type="button" class="nm care" data-adm="gotoperson" data-v="${esc(x.r.email)}">${esc(x.r.name || x.r.email)}${x.r.group ? `<small>${esc(x.r.group)}</small>` : ""}<em>${x.q === null ? "아직" : x.q + "일"}</em></button>`;
  const careCard = `<section class="us-card us-wide care-card"><div class="us-h"><h3>챙길 사람</h3><span class="muted">14일 넘게 안 들어왔거나 아직 한 번도 안 들어온 사람 · 이름을 누르면 '사람'에서 열려요</span></div>
      ${careOf.length ? `<div class="nm-list">${careOf.map(careBtn).join("")}</div>` : `<p class="muted us-empty">없어요 — 모두 2주 안에 들어왔어요 👍</p>`}</section>`;
  return `<div class="us-bar">
      <div class="seg" role="group" aria-label="기간">${US_PERIOD.map(([d, l]) => `<button type="button" data-adm="usd" data-v="${d}" aria-pressed="${d === days}">${l}</button>`).join("")}</div>
      <span class="sp"></span>
      <button class="btn ghost small" type="button" data-adm="usreload">${icon("refresh")}새로 읽기</button>
      <button class="btn ghost small" type="button" data-adm="uscsv">CSV 내려받기</button>
    </div>
    ${U.err ? `<div class="ok-box warn"><b>사용 현황을 읽지 못했어요</b>보안 규칙에 2.4의 'amsong_usage' 칸이 들어갔는지 확인해 주세요. (그 전 접속 기록만 보여요)</div>` : ""}
    ${!firstUse || firstUse > X.from ? `<p class="us-note">사용 시간 · 시간대 · 화면 · 한 일 · 기기 · 버전 · 오류는 <b>2.4 버전부터</b> 쌓여요${firstUse ? ` (${fmtDay(firstUse)}부터 있음)` : ""}. 사람 수 · 연 횟수는 그 전 접속 기록도 함께 셉니다.</p>` : ""}
    <div class="tiles us-tiles">
      ${T("쓰는 사람", `${Pl.length}<small>/${reg.length}</small>`, `${days}일 동안 한 번이라도 · ${pct(Pl.length, reg.length)}%`)}
      ${T("오늘 · 최근 7일", `${todayN}<small> · ${w7N}</small>`, "명")}
      ${T("하루 평균 사용", minTxt(avgMin), "쓴 날 한 사람 기준")}
      ${T("외운 본문", memAvg.toFixed(1), "한 사람 평균")}
    </div>
    ${careCard}
    <div class="us-grid">
      <section class="us-card us-wide"><div class="us-h"><h3>날마다</h3>
          <div class="seg mini" role="group" aria-label="무엇을 볼까">${[["users", "사람 수"], ["mins", "사용 시간"], ["opens", "연 횟수"]].map(([k, l]) => `<button type="button" data-adm="usm" data-v="${k}" aria-pressed="${k === metric}">${l}</button>`).join("")}</div>
          <span class="muted">최대 ${nf(peak)}${mUnit} · ${bk > 1 ? "막대 하나 = 한 주" : "진한 막대 = 주일"}</span></div>
        <div class="us-chart">${chart}</div></section>
      <section class="us-card"><div class="us-h"><h3>언제 쓰나</h3><span class="muted">요일 × 시간 (사용 분)</span></div>${heat}</section>
      <section class="us-card"><div class="us-h"><h3>많이 쓰는 화면</h3><span class="muted">연 횟수</span></div>${HB(scr, (k) => SCREEN_NAME[k] || k)}</section>
      <section class="us-card"><div class="us-h"><h3>한 일</h3><span class="muted">누른 횟수</span></div>${HB(act, actName)}</section>
      <section class="us-card"><div class="us-h"><h3>많이 펼친 단계</h3><span class="muted">본문을 연 횟수</span></div>${HB(stg, stgName, 16, new Set())}</section>
      <section class="us-card us-wide"><div class="us-h"><h3>개선 힌트</h3><span class="muted">${days}일 기준</span></div>
        <div class="us-hints">
          <div><p class="us-lab">아무도 안 연 화면</p><div class="nm-list">${unused.map((k) => `<span class="nm">${esc(SCREEN_NAME[k])}</span>`).join("") || `<span class="muted">${rows.length ? "없어요 — 모든 화면이 쓰였어요" : "2.4 기록이 쌓이면 보여요"}</span>`}</div>
            <p class="us-note">모르는 기능일 수 있어요 → 모임 때 소개하거나, 정말 필요 없으면 줄일 후보.</p></div>
          <div><p class="us-lab">몇 사람만 쓰는 화면</p><div class="nm-list">${rare.map((k) => `<span class="nm">${esc(SCREEN_NAME[k])} <small>${usersOf(k)}명</small></span>`).join("") || `<span class="muted">없어요</span>`}</div>
            <p class="us-note">쓰는 사람에게 어떻게 쓰는지 물어보면 다음 개선 아이디어가 나와요.</p></div>
        </div></section>
      <section class="us-card us-wide"><div class="us-h"><h3>분류별</h3></div>
        <div class="st-wrap"><table class="st-t"><thead><tr><th>분류</th><th>등록</th><th>${days}일 안에 씀</th><th>최근 7일</th><th>한 사람 사용 시간</th><th>평균 외운 본문</th></tr></thead><tbody>${gRows}</tbody></table></div></section>
    </div>
    <div class="us-priv">${icon("lock")}<div><b>무엇을 모으나</b><p>화면 이름 · 누른 기능의 횟수 · 사용 분 · 시간대 · 기기 종류 · 브라우저 · 앱 버전 · 오류 종류 · 펼친 단계.
      <b>본문에 남긴 형광펜 · 메모 글, 녹음, 위치는 모으지 않아요.</b> 이 화면은 수퍼 관리자만 봅니다.</p></div></div>`;
}
function usCsv(D) {
  const U = ADM.us, X = usStats(D), q = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const nameOf = (email) => { const r = D.rows.find((x) => x.email === email); return r ? r.name || email : email; };
  const head = ["날짜", "이름", "메일", "분류", "연 횟수", "사용 분", "화면 연 횟수", "한 일", "오류", "기기", "운영체제", "브라우저", "홈 화면 앱", "버전"];
  const lines = X.rows.slice().sort((a, b) => a.date.localeCompare(b.date) || nameOf(a.email).localeCompare(nameOf(b.email), "ko"))
    .map((x) => [x.date, nameOf(x.email), x.email, X.grpOf(x.email), x.opens || 0, x.mins || 0, sumObj(x.screens), sumObj(x.acts), sumObj(x.errs), x.device || "", x.os || "", x.br || "", x.pwa ? "예" : "아니오", x.ver || ""].map(q).join(","));
  const blob = new Blob(["﻿" + [head.map(q).join(","), ...lines].join("\r\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `말씀선포_사용현황_${U.days}일_${B.kstDay()}.csv`;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}

// ── 로그 (2.4.5 · 수퍼 관리자만) — 접속 기록 · 관리 기록 · 오류 ('목자의 삶' 48단계 로그와 같은 짜임 + 본문 열람)
const LG_DAYS = [[1, "오늘"], [7, "7일"], [30, "30일"], [90, "90일"], [180, "180일"]];
async function admLogsLoad(force) {
  const L = ADM.lg;
  if (!force && L.key === L.days && L.sess) return;
  const from = L.days === 1 ? Date.parse(B.kstDay() + "T00:00:00+09:00") : Date.now() - L.days * 86400e3;
  await flushUsage();
  const [ss, au, us] = await Promise.all([B.listSessions(from).catch(() => null), B.listAudit(from).catch(() => []), B.listUsage(L.days).catch(() => [])]);
  L.sess = (ss || []).sort((a, b) => b.start - a.start); L.err = !ss;
  L.audit = (au || []).sort((a, b) => (b.atMs || 0) - (a.atMs || 0)); L.usage = us || []; L.key = L.days;
  // 180일 지난 접속 기록은 정리 (열 때 한 번, 300개씩)
  if (!L.cleaned) { L.cleaned = true; B.cleanSessions(Date.now() - 180 * 86400e3).catch(() => {}); }
}
const tHM = (ms) => { const d = new Date(ms + 9 * 3600e3); return `${d.getUTCMonth() + 1}/${d.getUTCDate()} ${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`; };
const tHm = (ms) => { const d = new Date(ms + 9 * 3600e3); return `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`; };
const durTx = (sec) => !sec ? "0초" : sec < 60 ? `${sec}초` : minTxt(Math.round(sec / 60));
function lgPeople(D) {
  const byE = {}; D.rows.forEach((r) => { byE[r.email] = r; });
  const nm = (x) => { const r = byE[x.email || x.byEmail]; return (r && r.name) || x.name || x.byName || x.email || "—"; };
  const grp = (x) => { const r = byE[x.email || x.byEmail]; return (r && r.group) || ""; };
  return { nm, grp };
}
function lgRows(D) {
  const L = ADM.lg, { nm } = lgPeople(D), q = (L.q || "").trim(), has = (t) => !q || String(t || "").toLowerCase().includes(q.toLowerCase());
  if (L.tab === "audit") return (L.audit || []).filter((a) => (!L.who || a.by === L.who) && has([nm(a), a.action, a.target, a.detail].join(" ")));
  return (L.sess || []).filter((x) => (!L.who || x.uid === L.who) && has([nm(x), x.device, x.ver, x.os, x.br, (x.flow || []).join(" ")].join(" ")));
}
function lgBody(D) {
  const L = ADM.lg, { nm, grp } = lgPeople(D);
  if (L.tab === "err") {
    const errs = {}; (L.usage || []).filter((r) => !L.who || r.uid === L.who).forEach((r) => Object.entries(r.errs || {}).forEach(([k, v]) => {
      const e = errs[k] = errs[k] || { n: 0, users: new Set(), last: "", vers: new Set() }; e.n += v; e.users.add(nm(r)); if (r.date > e.last) e.last = r.date; if (r.ver) e.vers.add(r.ver); }));
    const q = (L.q || "").trim(), EL = Object.entries(errs).filter(([k]) => !q || k.includes(q)).sort((a, b) => b[1].n - a[1].n);
    return `<section class="us-card us-wide"><div class="us-h"><h3>같은 오류끼리</h3><span class="muted">${EL.length}가지</span></div>
      ${EL.length ? `<div class="st-wrap"><table class="st-t us-tbl"><thead><tr><th>화면</th><th>오류</th><th class="n">횟수</th><th>누구</th><th>마지막</th><th>버전</th></tr></thead><tbody>
      ${EL.slice(0, 100).map(([k, e]) => { const [w, ...m] = k.split(" | "); return `<tr><td>${esc(SCREEN_NAME[w] || w)}</td><td class="t mono">${esc(m.join(" | "))}</td><td class="n">${nf(e.n)}</td>
        <td class="t">${esc([...e.users].slice(0, 4).join(", "))}${e.users.size > 4 ? ` 외 ${e.users.size - 4}명` : ""}</td><td>${fmtDay(e.last)}</td><td class="t">${esc([...e.vers].sort().slice(-3).join(", "))}</td></tr>`; }).join("")}
      </tbody></table></div>` : `<p class="muted us-empty">기록된 오류가 없어요.</p>`}</section>`;
  }
  const rows = lgRows(D);
  if (L.tab === "audit") return `<section class="us-card us-wide"><div class="us-h"><h3>누가 무엇을 바꿨나</h3><span class="muted">${rows.length}건 · 최근 순</span></div>
    <div class="lg-list">${rows.slice(0, 400).map((a) => `<div class="lg-r"><span class="lg-tm">${a.atMs ? tHM(a.atMs) : ""}</span><b>${esc(nm(a))}</b>
      <span class="lg-act">${esc(a.action || "")}</span><span class="muted">${esc([a.target, a.detail].filter(Boolean).join(" · "))}</span></div>`).join("") || `<p class="muted us-empty">기록이 없어요. (2.4.5부터 쌓여요)</p>`}</div></section>`;
  // 접속 기록
  const by = {}, pas = {}, hours = Array(24).fill(0);
  rows.forEach((x) => {
    const p = by[x.uid] = by[x.uid] || { uid: x.uid, x, n: 0, dur: 0, last: 0, first: Infinity, pas: new Set() };
    p.n++; p.dur += x.dur || 0; if (x.start > p.last) { p.last = x.start; p.x = x; } if (x.start < p.first) p.first = x.start;
    hours[new Date(x.start + 9 * 3600e3).getUTCHours()]++;
    (x.flow || []).forEach((f) => { const m = f.match(/^(\d권 \d+단계 · [^·]+?) · /); if (m) { pas[m[1]] = pas[m[1]] || { n: 0, who: new Set() }; pas[m[1]].n++; pas[m[1]].who.add(x.uid); p.pas.add(m[1]); } });
  });
  const P = Object.values(by).sort((a, b) => b.last - a.last), tot = rows.reduce((n, x) => n + (x.dur || 0), 0);
  const today0 = Date.parse(B.kstDay() + "T00:00:00+09:00"), todayN = rows.filter((x) => x.start >= today0).length;
  const PA = Object.entries(pas).sort((a, b) => b[1].n - a[1].n).slice(0, 15), paTop = PA.length ? PA[0][1].n : 1;
  const hPeak = Math.max(1, ...hours);
  const T = (k, v, sub) => `<div class="tile"><small>${k}</small><b>${v}</b><span>${sub}</span></div>`;
  return `<div class="tiles us-tiles">
      ${T("접속", nf(rows.length), `번 · ${P.length}명`)}
      ${T("오늘 접속", nf(todayN), "번")}
      ${T("한 번 평균", durTx(rows.length ? Math.round(tot / rows.length) : 0), "머문 시간")}
      ${T("모두 머문 시간", durTx(tot), "기간 합계")}
    </div>
    <div class="us-grid">
      <section class="us-card"><div class="us-h"><h3>들어오는 시각</h3><span class="muted">접속 수 · 한국 시간</span></div>
        <div class="lg-hours">${hours.map((v, h) => `<i style="--h:${(v / hPeak * 100).toFixed(0)}%" title="${h}시 · ${v}번"></i>`).join("")}</div>
        <div class="lg-hx"><span>0시</span><span>6시</span><span>12시</span><span>18시</span><span>24시</span></div></section>
      <section class="us-card"><div class="us-h"><h3>많이 연 본문</h3><span class="muted">접속 안에서 연 횟수</span></div>
        ${PA.length ? `<div class="us-hb">${PA.map(([k, v]) => `<div class="hb"><span class="who" title="${esc(k)}">${esc(k)}</span><span class="track"><i style="width:${Math.max(2, Math.round(v.n / paTop * 100))}%"></i></span><span class="n">${v.n}<small> · ${v.who.size}명</small></span></div>`).join("")}</div>` : `<p class="muted us-empty">아직 없어요.</p>`}</section>
      <section class="us-card us-wide"><div class="us-h"><h3>사람별</h3><span class="muted">${P.length}명</span></div>
        <div class="st-wrap"><table class="st-t us-tbl"><thead><tr><th>이름</th><th>마지막 접속</th><th class="n">접속</th><th class="n">모두 머문 시간</th><th class="n">한 번 평균</th><th class="n">연 본문</th><th>기기 · 버전</th></tr></thead><tbody>
        ${P.map((p) => `<tr><td><span class="nm">${esc(nm(p.x))}${grp(p.x) ? `<small>${esc(grp(p.x))}</small>` : ""}</span></td><td>${tHM(p.last)}</td><td class="n">${p.n}번</td><td class="n">${durTx(p.dur)}</td>
          <td class="n">${durTx(Math.round(p.dur / p.n))}</td><td class="n">${p.pas.size}</td>
          <td class="t">${esc(p.x.device || "")}${p.x.pwa ? ` <span class="tag">앱</span>` : ""}${p.x.ver ? ` <span class="tag ${p.x.ver === VERSION ? "" : "old"}">${esc(p.x.ver)}</span>` : ""}</td></tr>`).join("") || `<tr><td colspan="7" class="muted">기록이 없어요.</td></tr>`}
        </tbody></table></div></section>
      <section class="us-card us-wide"><div class="us-h"><h3>접속마다</h3><span class="muted">${rows.length}번 · 최근 순${rows.length > 300 ? " · 300번까지 보여요 (CSV에는 모두)" : ""}</span></div>
        <div class="lg-list">${rows.slice(0, 300).map((x) => `<div class="lg-r"><span class="lg-tm">${tHM(x.start)} ~ ${tHm(x.end || x.start)}</span>
          <b>${esc(nm(x))}</b><span class="chip">${durTx(x.dur || 0)}</span><span class="muted">${esc([x.device, x.os, x.br].filter(Boolean).join(" · "))}${x.pwa ? " · 앱" : ""}${x.ver ? " · v" + esc(x.ver) : ""}</span>
          <p class="lg-flow">${(x.flow || []).map((f) => `<span class="${/^[✓●✎]/.test(f) ? "ev" : ""}">${esc(f)}</span>`).join("<i>→</i>") || "—"}</p></div>`).join("") || `<p class="muted us-empty">기록이 없어요. (2.4.5부터 쌓여요)</p>`}</div></section>
    </div>`;
}
function admLogs(D) {
  const L = ADM.lg, { nm } = lgPeople(D);
  const src = L.tab === "audit" ? (L.audit || []).map((a) => [a.by, nm(a)]) : (L.tab === "err" ? (L.usage || []) : (L.sess || [])).map((x) => [x.uid, nm(x)]);
  const people = [...new Map(src).entries()].sort((a, b) => String(a[1]).localeCompare(String(b[1]), "ko"));
  return `<div class="us-bar">
      <div class="seg" role="group" aria-label="무엇을 볼까">${[["sess", "접속 기록"], ["audit", "관리 기록"], ["err", "오류"], ["app", "앱 상태"]].map(([k, l]) => `<button type="button" data-adm="lgt" data-v="${k}" aria-pressed="${L.tab === k}">${l}</button>`).join("")}</div>
      ${L.tab === "app" ? "" : `<div class="seg" role="group" aria-label="기간">${LG_DAYS.map(([d, l]) => `<button type="button" data-adm="lgd" data-v="${d}" aria-pressed="${L.days === d}">${l}</button>`).join("")}</div>`}
      <span class="sp"></span>
      <button class="btn ghost small" type="button" data-adm="lgreload">${icon("refresh")}새로 읽기</button>
      ${L.tab === "app" ? "" : `<button class="btn ghost small" type="button" data-adm="lgcsv">CSV 내려받기</button>`}
    </div>
    ${L.tab === "app" ? appHealth(D) : `<div class="lg-filter"><select id="lgWho" aria-label="사람"><option value="">모든 사람</option>${people.map(([u, n]) => `<option value="${esc(u)}" ${L.who === u ? "selected" : ""}>${esc(n)}</option>`).join("")}</select>
      <input type="search" id="lgQ" value="${esc(L.q || "")}" placeholder="찾기 — 이름 · 본문 주소 · 화면 · 기기" autocomplete="off"></div>
    ${L.err ? `<div class="ok-box warn"><b>접속 기록을 읽지 못했어요</b>보안 규칙 2.4.5(amsong_sessions)가 게시됐는지 확인해 주세요.</div>` : ""}
    <div id="lgBody">${lgBody(D)}</div>`}
    <div class="us-priv">${icon("lock")}<div><b>무엇을 남기나</b><p>들어온 · 나간 시각, 머문 시간, 기기 · 브라우저 · 앱 버전, 본 화면 순서(몇 권 몇 단계 어느 본문을 어떤 방식으로), 외웠어요 · 녹음 채점 저장 같은 누른 기능 이름, 관리자가 바꾼 것.
      <b>형광펜 · 메모 글, 녹음, 위치는 남기지 않아요.</b> 접속 기록은 180일이 지나면 저절로 지워져요. 이 화면은 수퍼 관리자만 봅니다.</p></div></div>`;
}
function lgCsv(D) {
  const L = ADM.lg, { nm, grp } = lgPeople(D), q = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`, when = (ms) => ms ? new Date(ms).toLocaleString("ko-KR", { timeZone: "Asia/Seoul" }) : "";
  let rows;
  if (L.tab === "audit") rows = [["시각", "누가", "무엇을", "대상", "자세히"], ...lgRows(D).map((a) => [when(a.atMs), nm(a), a.action, a.target, a.detail])];
  else if (L.tab === "err") { const e = {}; (L.usage || []).forEach((r) => Object.entries(r.errs || {}).forEach(([k, v]) => { e[k] = (e[k] || 0) + v; })); rows = [["오류", "횟수"], ...Object.entries(e)]; }
  else rows = [["이름", "분류", "들어온 시각", "나간 시각", "머문 초", "기기", "운영체제", "브라우저", "앱", "버전", "본 화면 순서"],
    ...lgRows(D).map((x) => [nm(x), grp(x), when(x.start), when(x.end), x.dur || 0, x.device, x.os, x.br, x.pwa ? "앱" : "", x.ver, (x.flow || []).join(" > ")])];
  const blob = new Blob(["\ufeff" + rows.map((r) => r.map(q).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `말씀선포_로그_${{ sess: "접속기록", audit: "관리기록", err: "오류" }[L.tab]}_${L.days}일_${B.kstDay()}.csv`;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
// 관리자가 바꾼 것 남기기 (로그 → 관리 기록) — 못 남겨도 하던 일은 그대로
const audit = (action, target = "", detail = "") => { if (S.user && S.admin) B.addAudit(S.user, (S.allow && S.allow.name) || S.user.name || "", { action, target, detail }).catch(() => {}); };

// ── 아침 알림
function admAlarm(D) {
  const P = D.push || {}, L = D.log || {};
  if (!ADM.alarms) ADM.alarms = (P.alarms && P.alarms.length ? P.alarms : [ALARM0()]).map((a) => ({ ...a, days: [...(a.days || [])] }));
  const run = tsMs(L.lastRunAt), fresh = run && Date.now() - run < 40 * 60000;
  const status = !P.vapidKey ? `<div class="ok-box warn"><b>아직 준비 전이에요</b> 아래 '처음 한 번 설정'의 1번(웹 푸시 키)부터 해 주세요.</div>`
    : !run ? `<div class="ok-box warn"><b>알림 보내는 곳이 아직 연결되지 않았어요</b> '처음 한 번 설정'의 2·3번(GitHub)을 마치면 10분 안에 '연결됨'으로 바뀌어요.</div>`
    : fresh ? `<div class="ok-box"><b>연결됨</b> 알림 보내는 곳이 10분마다 확인하고 있어요 · 마지막 확인 ${ago(L.lastRunAt)}</div>`
    : `<div class="ok-box warn"><b>한동안 확인이 없어요</b> 마지막 확인 ${ago(L.lastRunAt)} · GitHub의 Actions 화면에서 '말씀선포 아침 알림'이 켜져 있는지 봐 주세요.</div>`;
  const devs = D.subs.reduce((a, s) => a + Object.keys(s.devices || {}).length, 0), subsN = D.subs.filter((s) => Object.keys(s.devices || {}).length).length;
  const runs = (L.runs || []).slice(-6).reverse();
  return `${status}
    <p class="muted">알림 받는 사람 <b>${subsN}명</b> · 기기 ${devs}대 · 각자 앱의 설정 → '아침 알림 받기'를 켠 사람에게만 가요.</p>
    <div class="sec-h">보낼 알림 · 최대 3개</div>
    <div id="alarmList">${ADM.alarms.map((a, i) => `<div class="al" data-i="${i}">
      <div class="al-h">${icon("bell")}<b>알림 ${i + 1}</b>
        <label class="tg"><input type="checkbox" data-al="on" ${a.on !== false ? "checked" : ""}><i aria-hidden="true"></i><span>${a.on !== false ? "켜짐" : "꺼짐"}</span></label>
        <button class="iconbtn al-del" type="button" data-adm="aldel" aria-label="이 알림 빼기" ${ADM.alarms.length < 2 ? "disabled" : ""}>${icon("trash")}</button></div>
      <div class="al-t"><input type="time" data-al="time" value="${esc(a.time || "07:00")}" aria-label="보낼 시각">
        <span class="al-q"><button class="chip small" type="button" data-adm="alevery">매일</button><button class="chip small" type="button" data-adm="alweek">월~금</button></span></div>
      <div class="al-days" role="group" aria-label="요일">${DAYS.map((d, k) => `<button class="chip" type="button" data-adm="alday" data-k="${k}" aria-pressed="${(a.days || []).includes(k)}">${d}</button>`).join("")}</div>
      <label>제목<input type="text" data-al="title" value="${esc(a.title || "")}" maxlength="40" placeholder="말씀선포"></label>
      <label>문구 <small>{이름} 을 넣으면 받는 사람 이름으로 바뀌어요</small><textarea data-al="body" rows="2" maxlength="160">${esc(a.body || "")}</textarea></label>
      <div class="al-prev"><img src="icons/icon-192.png" alt=""><span><b>${esc((a.title || "말씀선포"))}</b>${esc((a.body || "").replace(/\{이름\}/g, S.user.name || "홍길동"))}</span></div>
    </div>`).join("")}</div>
    <div class="row-btns"><button class="btn" type="button" data-adm="alsave">알림 저장</button>
      ${ADM.alarms.length < 3 ? '<button class="btn ghost small" type="button" data-adm="aladd">+ 알림 하나 더</button>' : ""}</div>
    <div class="sec-h">시험해 보기</div>
    <div class="row-btns"><button class="btn ghost small" type="button" data-adm="alpreview">이 기기에 모양만 미리 보기</button>
      <button class="btn ghost small" type="button" data-adm="altest" ${P.vapidKey ? "" : "disabled"}>나에게 진짜 알림 보내 보기</button></div>
    <p class="muted">'진짜 알림'은 알림 보내는 곳이 다음 확인 때(10분 안) 내 계정의 알림 켠 기기로 보내요. 먼저 설정 → 아침 알림 받기를 켜 두세요.${P.testReq ? ` · 마지막 요청 ${ago(P.testReq.at)}${L.testDone && L.testDone >= P.testReq.at ? " → 보냈어요" : " → 기다리는 중"}` : ""}</p>
    ${runs.length ? `<div class="sec-h">최근 보낸 기록</div><table class="st-t"><thead><tr><th>때</th><th>알림</th><th>보냄</th><th>실패</th></tr></thead><tbody>${runs.map((r) =>
      `<tr><td>${ago(r.at)}</td><td>${esc(r.label || r.id || "")}</td><td>${r.sent || 0}</td><td>${r.failed || 0}${r.removed ? `<small> (안 쓰는 기기 ${r.removed} 정리)</small>` : ""}</td></tr>`).join("")}</tbody></table>` : ""}
    <div class="sec-h">처음 한 번 설정</div>
    <details class="howto" ${P.vapidKey && run ? "" : "open"}><summary>순서 보기 (10분 정도 · 한 번만)</summary>
      <ol>
        <li><b>웹 푸시 키 만들기</b> — Firebase 콘솔에서 <b>amsong-99f03</b> 프로젝트 → 톱니(프로젝트 설정) → <b>클라우드 메시징</b> 탭 → 맨 아래 '웹 구성'의 <b>웹 푸시 인증서 → 키 쌍 생성</b> → 생긴 긴 키를 복사해 아래 칸에 붙여 넣고 저장</li>
        <li><b>서비스 계정 키 받기</b> — 같은 프로젝트 설정 → <b>서비스 계정</b> 탭 → <b>새 비공개 키 생성</b> → 파일(.json)이 내려받아져요. 이 파일은 아무에게도 보내지 말고 GitHub에도 올리지 마세요.</li>
        <li><b>GitHub에 넣기</b> — github.com/artist4rhythm-hub/amsong → Settings → Secrets and variables → Actions → <b>New repository secret</b> → 이름 <code>AMSONG_FIREBASE_SA</code>, 값에는 2번 파일을 텍스트 편집기로 열어 내용 전체를 붙여 넣기 → Add secret. 그다음 저장소 첫 화면 → Add file → Create new file → 이름 칸에 <code>.github/workflows/amsong-push.yml</code> → 압축 파일의 '4_알림실행파일' 안 내용을 그대로 붙여 넣고 Commit</li>
      </ol>
      <p class="muted">다 하면 이 화면 위쪽이 10분 안에 '연결됨'으로 바뀌어요. 자세한 그림 안내는 압축 파일의 읽어보세요 문서에 있어요.</p></details>
    <form class="adm-add" id="vapidForm"><label>웹 푸시 키 (1번에서 복사한 키)<input type="text" name="vapid" value="${esc(P.vapidKey || "")}" placeholder="B로 시작하는 긴 키" autocomplete="off" spellcheck="false"></label>
      <div class="row-btns"><button class="btn small" type="submit">키 저장</button></div></form>`;
}

// ── 음성 (2.4.4): 구글 TTS 목소리 시안 듣고 고르기 — 음성은 GitHub '말씀선포 음성 만들기'가 만들어 넣음
const AU = { samples: null, cfg: null, log: null, vols: null, playing: "", el: null };
async function admAudioLoad(force) {
  if (AU.samples && !force) return;
  const safe = (p, d) => p.catch(() => d);
  [AU.samples, AU.cfg, AU.log, AU.vols] = await Promise.all([safe(B.listAudioSamples(), []), safe(B.getConfig("audio"), null), safe(B.getConfig("ttsLog"), null),
    Promise.all(VOLS.map((v) => safe(B.getAudioVol(v), null)))]);
  const bs = await Promise.all(VOLS.map((v) => book(v).catch(() => null)));
  AU.total = bs.reduce((a, b) => a + ((b && b.stages) || []).reduce((x, st) => x + (st.count || 0), 0), 0);
}
// 2.8: 한국어 음성 / 아랍어 음성 — 같은 화면, 위의 언어 칸으로 바꿔 봄
const AUF = { ko: { voice: "voice", voices: "voices", ready: "ready", vmap: "voices" }, ar: { voice: "arVoice", voices: "arVoices", ready: "arReady", vmap: "arVoices" } };
function admAudio() {
  const lang = AU.lang || "ko", F = AUF[lang], isArL = lang === "ar";
  const tests = (AU.samples || []).filter((x) => x.test).sort((a, b) => (a.order || 0) - (b.order || 0));
  const list = (AU.samples || []).filter((x) => !x.test && (x.lang || "ko") === lang).sort((a, b) => (a.gender || "").localeCompare(b.gender || "") || (a.short || "").localeCompare(b.short || ""));
  const cfg = AU.cfg || {}, def = vShort(cfg[F.voice]), L = (AU.log && AU.log.last) || null;
  const offered = [...new Set([def, ...(cfg[F.voices] || []).map(vShort)].filter(Boolean))], ready = cfg[F.ready] || (def && !isArL ? [def] : []);
  const vols = AU.vols || [], total = AU.total || 0;
  const vm = (v) => (v && v[F.vmap]) || null;
  const builtOf = (sh) => vols.reduce((a, v) => a + ((vm(v) && vm(v)[sh] && vm(v)[sh].passages) || (!isArL && sh === "Gacrux" && v && !v.voices && v.passages) || 0), 0);
  const bytesOfL = (sh, f) => vols.reduce((a, v) => a + ((v && v[f] && v[f][sh] && v[f][sh].bytes) || (f === "voices" && sh === "Gacrux" && v && !v.voices && v.bytes) || 0), 0);
  const allMB = ["voices", "arVoices"].reduce((t, f) => t + [...new Set(vols.flatMap((v) => Object.keys((v && v[f]) || {})).concat(f === "voices" ? [vShort(cfg.voice)] : []))].reduce((a, sh) => a + bytesOfL(sh, f), 0), 0) * 1.37 / 1048576;
  const langSeg = `<div class="seg au-lang" role="group" aria-label="음성 언어">${[["ko", "한국어 음성"], ["ar", "아랍어 음성 · العربية"]].map(([id, l]) => `<button type="button" data-adm="aulang" data-v="${id}" aria-pressed="${lang === id}">${l}</button>`).join("")}</div>`;
  const need = offered.filter((sh) => !ready.includes(sh));
  const gk = (g) => g === "FEMALE" ? "여성" : g === "MALE" ? "남성" : "";
  const rows = list.map((x) => {
    const sid = x.short, sh = vShort(x.voice) || x.short, on = offered.includes(sh), isDef = sh === def, b = builtOf(sh);
    const st = !on ? "" : ready.includes(sh) ? `<span class="au-st ok">${icon("check")}본문 ${total || b}개 준비됨</span>` : b ? `<span class="au-st">만드는 중 · ${b}/${total || "?"}</span>` : `<span class="au-st warn">아직 안 만듦</span>`;
    return `<div class="au-row${on ? " on" : ""}">
      <button class="au-play" type="button" data-adm="auplay" data-v="${esc(sid)}" aria-label="${esc(x.label || "목소리")} 들어 보기" aria-pressed="${AU.playing === sid}">${icon(AU.playing === sid ? "pause" : "play", "i fill")}</button>
      <div class="au-name"><b>${esc(x.label || gk(x.gender) || "목소리")}${isDef ? ' <i class="gb">기본</i>' : ""}</b><small>${esc(sh)}${st ? " · " : ""}${st}</small></div>
      <div class="au-ctl">${on && !isDef && ready.includes(sh) ? `<button class="btn ghost small" type="button" data-adm="audef" data-v="${esc(x.voice)}">기본으로</button>` : ""}
        <label class="tg" title="앱에 내놓기"><input type="checkbox" data-auoffer="${esc(x.voice)}" ${on ? "checked" : ""} ${isDef && offered.length > 1 ? "disabled" : ""}><i aria-hidden="true"></i><span>${on ? "앱에" : "끔"}</span></label></div></div>`;
  }).join("");
  return `<div class="audio-adm">${langSeg}
    <section class="card-box"><div class="cb-h">${icon("head")}<b>${isArL ? "아랍어" : "한국어"} 본문 음성</b><em>저장 공간(두 언어) 약 ${Math.round(allMB)}MB / 1,024MB</em></div>
      ${isArL ? `<p class="muted" style="margin:0">반다이크 아랍어 본문을 구글 아랍어(표준 아랍어) 목소리로 읽어요. 앱이 '아랍어' 또는 '아랍어 + 한국어'일 때 들려요 (아랍어 + 한국어는 듣기 막대 · 설정에서 한국어 음성으로 바꿀 수 있어요). 목소리 하나에 약 22만 자 · 약 75MB.</p>` : ""}
      ${offered.length ? `<p class="muted" style="margin:0">앱에 내놓은 목소리 <b>${offered.length}개</b> 중 <b>${offered.filter((sh) => ready.includes(sh)).length}개</b>를 지금 앱에서 고를 수 있어요. 각자 설정 → 듣기, 또는 듣기 막대에서 목소리를 바꿔요. 처음엔 <b>${esc(vLabel(def))}</b>(기본)으로 들려요.</p>` : `<p class="muted" style="margin:0">아직 앱에 내놓은 ${isArL ? "아랍어 " : ""}목소리가 없어요. 아래 시안을 ▶로 들어 보고 스위치를 켜 주세요 (처음 켠 목소리가 기본).</p>`}
      ${need.length ? `<p class="ok-box warn" style="margin:0"><b>만들어야 할 목소리 ${need.length}개: ${need.map(vLabel).join(", ")}</b>아래 '음성 만드는 순서' 2번을 실행하면 목소리 하나에 30~40분씩 걸려 만들어져요. 다 되면 앱에 저절로 나타나요.</p>` : ""}
      ${L ? `<p class="muted" style="margin:0">마지막 만들기${L.lang === "ar" ? "(아랍어)" : ""}: ${ago(L.at)} · ${!L.ok ? `<span class="err">실패 — ${esc(L.error || "")}</span>` : L.mode === "build" ? `${L.running ? `만드는 중(${esc(vLabel(L.now || ""))}) · ` : ""}새로 ${L.made || 0}개 · 그대로 ${L.skipped || 0}개${L.chars ? ` · ${Math.round(L.chars / 1000)}천 자` : ""}` : `목소리 시안 ${(L.voices || []).length}개`}</p>` : ""}</section>
    ${isArL ? "" : `<section class="card-box"><div class="cb-h">${icon("list")}<b>끊어 읽기 (줄바꿈 = 호흡)</b><em>지금: ${esc(({ comma: "줄 끝 쉼표", short: "짧게 쉼", normal: "보통 쉼", long: "길게 쉼" })[cfg.pause || "comma"])}</em></div>
      <p class="muted" style="margin:0">책자의 줄바꿈마다 숨을 쉬듯 잠깐 쉬고, 한 문장으로 자연스럽게 이어 읽어요. ${tests.length ? `${esc((tests[0] && tests[0].ref) || "고린도전서 13:1-3")}을 들어 보고 고르세요.` : "아직 시험 음성이 없어요."}</p>
      ${tests.length ? `<div class="au-list">${tests.map((x) => { const on = (cfg.pause || "comma") === x.pause; return `<div class="au-row${on ? " on" : ""}">
        <button class="au-play" type="button" data-adm="auplay" data-v="${esc(x.short)}" aria-label="${esc(x.label)} 들어 보기" aria-pressed="${AU.playing === x.short}">${icon(AU.playing === x.short ? "pause" : "play", "i fill")}</button>
        <div class="au-name"><b>${esc(x.label)}</b><small>${esc(vLabel(vShort(x.voice)))}</small></div>
        <div class="au-ctl">${on ? `<span class="au-on">${icon("check")}고름</span>` : `<button class="btn ghost small" type="button" data-adm="aupause" data-v="${esc(x.pause)}">이 방식으로</button>`}</div></div>`; }).join("")}</div>
      <p class="muted" style="margin:0">방식을 바꾸면 '음성 만드는 순서' 2번을 실행할 때 목소리마다 다시 만들어요 (목소리 하나에 약 15만 자 · 30~40분). 아랍어 음성도 같은 쉼 방식을 써요.</p>` : ""}</section>`}
    <section class="card-box"><div class="cb-h">${icon("wave")}<b>목소리</b><em>최대 6개 · 하나에 약 75MB</em></div>
      ${rows ? `<div class="au-list">${rows}</div>` : `<p class="muted">아직 ${isArL ? "아랍어 " : ""}목소리 시안이 없어요.${isArL ? " GitHub → Actions → '말씀선포 음성 만들기' → mode <b>sample</b> · 언어 <b>ar</b> 로 실행하면 6개가 만들어져요." : ""}</p>`}
      <p class="muted" style="margin:0">▶로 ${isArL ? "갈라디아서 2:20 (아랍어)" : esc((list[0] && list[0].ref) || "갈라디아서 2:20")}를 들어 보고, 스위치를 켜면 앱에 내놓아요. 끈 목소리의 음성은 다음 만들기 때 지워져요.</p></section>
    <div class="row-btns"><button class="btn ghost small" type="button" data-adm="aureload">${icon("refresh")}새로 읽기</button></div>
    <details class="howto"><summary>음성 만드는 순서</summary>
      <ol>
        <li>github.com/artist4rhythm-hub/amsong → Settings → Secrets and variables → Actions → <b>New repository secret</b> → 이름 <code>AMSONG_TTS_KEY</code>, 값에는 구글 클라우드 <b>amsong-tts</b> 프로젝트의 API 키 (한 번만 · 이미 했어요)</li>
        <li>저장소 → <b>Actions</b> → 왼쪽 '<b>말씀선포 음성 만들기</b>' → <b>Run workflow</b> → mode <b>build</b> · 언어 <b>all</b>(한국어 + 아랍어) 또는 <b>ar</b>(아랍어만) · 권 <b>1,2,3</b> → 앱에 내놓은 목소리 중 아직 없는 것만 만들어요(목소리 하나에 30~40분). 끈 목소리 음성은 이때 지워져요</li>
        <li>본문을 고쳐 다시 올린 뒤에도 같은 방법으로 실행하면 바뀐 본문만 새로 만들어요. 특정 본문만 다시 만들려면 '이 본문만' 칸에 본문 id(예: v1s1p6). (mode <b>sample</b> = 목소리 시안 6개만)</li>
      </ol>
      <p class="muted">음성은 구글 무료 한도(한 달 100만 자) 안에서 만들어요. 본문과 음성은 GitHub에 남지 않고 이 앱의 Firebase에만 저장돼요.</p></details>
  </div>`;
}

// ── 본문 올리기
const admContent = () => `<div class="upload">
    <p class="muted" style="margin:0">제작 키트의 <b>amsong_content.json</b> 파일을 고르면 1·2·3권 본문이 올라가요. 책을 고쳐 다시 뽑았을 때도 같은 방법으로 덮어써요. (이 파일은 GitHub에 올리지 않아요)</p>
    <label class="btn ghost small" style="align-self:flex-start">파일 고르기<input type="file" accept="application/json,.json" id="contentFile" class="sr"></label>
    <span class="muted" id="upMsg"></span></div>`;

// 관리 화면의 입력 칸 연결 (글자를 칠 때마다 화면 전체를 다시 그리지 않게)
function admWire(D) {
  const $ = (id) => document.getElementById(id);
  const q = $("admQ");
  if (q) q.addEventListener("input", () => { ADM.q = q.value; $("ppList").innerHTML = admPeopleList(D); });
  const lw = $("lgWho"), lq = $("lgQ");
  if (lw) lw.addEventListener("change", () => { ADM.lg.who = lw.value; $("lgBody").innerHTML = lgBody(D); });
  if (lq) lq.addEventListener("input", () => { ADM.lg.q = lq.value; $("lgBody").innerHTML = lgBody(D); });
  const us = $("usSort");
  if (us) us.addEventListener("change", () => { ADM.us.sort = us.value; viewAdmin(); });
  const so = $("admSort");
  if (so) so.addEventListener("change", () => { ADM.sort = so.value; $("ppList").innerHTML = admPeopleList(D); });
  const all = $("selAll");
  if (all) all.addEventListener("change", () => { admFilter(D).forEach((r) => all.checked ? ADM.sel.add(r.email) : ADM.sel.delete(r.email)); viewAdmin(); });
  const pl = $("ppList");
  if (pl) pl.addEventListener("change", (e) => { const c = e.target.closest("[data-sel]"); if (!c) return; c.checked ? ADM.sel.add(c.dataset.sel) : ADM.sel.delete(c.dataset.sel); viewAdmin(); });
  const af = $("addForm");
  if (af) af.addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.target, email = f.email.value.trim().toLowerCase();
    if (!email) return;
    const ex = D.rows.find((r) => r.email === email);
    try { await B.setAllow(email, { vols: checkedVols(f, "v_new"), name: f.name.value, group: f.group.value, sub: f.sub.value, ...(ex ? {} : { role: "user" }) }, !ex);
      audit(ex ? "사람 정보 고침" : "사람 등록", `${f.name.value || ""} (${email})`, `책 ${checkedVols(f, "v_new").join("·") || "없음"}${f.group.value ? " · " + f.group.value : ""}`);
      toast(ex ? "이미 있던 사람이라 정보를 고쳤어요" : "등록했어요"); ADM.panel = null; await admLoad(true); viewAdmin(); }
    catch (err) { toast("등록하지 못했어요"); }
  });
  const bf = $("bulkForm");
  if (bf) {
    const msg = $("bulkMsg"), count = () => { const r = parseBulk(bf.lines.value, bf.group.value), ex = r.list.filter((x) => D.rows.some((y) => y.email === x.email)).length;
      msg.textContent = r.list.length || r.bad.length ? `${r.list.length}명 알아봤어요${ex ? ` (이미 있는 ${ex}명은 이름 · 분류만 고침)` : ""}${r.bad.length ? ` · 메일 주소가 없는 줄 ${r.bad.length}개는 건너뜀` : ""}` : "붙여 넣으면 몇 명인지 바로 세어 드려요."; return r; };
    bf.lines.addEventListener("input", count); bf.group.addEventListener("input", count);
    bf.addEventListener("submit", async (e) => {
      e.preventDefault();
      const r = count(); if (!r.list.length) return toast("등록할 사람이 없어요");
      const vols = checkedVols(bf, "v_bulk");
      const list = r.list.map((x) => { const ex = D.rows.find((y) => y.email === x.email);
        return ex ? { email: x.email, exists: true, ...(x.name ? { name: x.name } : {}), ...(x.group ? { group: x.group } : {}), ...(x.sub ? { sub: x.sub } : {}) }
          : { email: x.email, name: x.name, group: x.group, sub: x.sub, vols, role: "user" }; });
      try { msg.textContent = "등록하는 중…"; await B.setAllowMany(list, true); audit("여러 명 등록", `${list.length}명`, list.slice(0, 8).map((x) => x.name || x.email).join(", ")); toast(`${list.length}명 등록했어요`); ADM.panel = null; await admLoad(true); viewAdmin(); }
      catch (err) { msg.textContent = "등록하지 못했어요: " + (err.message || err); }
    });
  }
  const gf = $("grpForm");
  if (gf) gf.addEventListener("submit", async (e) => {
    e.preventDefault();
    const groups = [...new Set(gf.groups.value.split(/[,，]/).map((x) => x.trim()).filter(Boolean))].slice(0, 30);
    try { await B.setConfig("admin", { groups }); audit("분류 이름 저장", groups.join(", ")); D.groups = groups.length ? groups : GROUPS0; ADM.panel = null; toast("분류 이름을 저장했어요"); viewAdmin(); }
    catch (err) { toast("저장하지 못했어요"); }
  });
  const pe = $("ppEdit");
  if (pe) pe.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = pe.dataset.email, d = { name: pe.name.value, group: pe.group.value, sub: pe.sub.value, memo: pe.memo.value, role: pe.role.value, vols: checkedVols(pe, "ev") };
    if (email === S.user.email && d.role !== "admin" && S.allow && S.allow.role === "admin" && !confirm("내 계정을 '열람'으로 바꾸면 관리 화면을 못 쓸 수 있어요. 바꿀까요?")) return;
    try { await B.setAllow(email, d); audit("사람 정보 고침", `${d.name || ""} (${email})`, `${d.role === "admin" ? "관리자" : "열람"} · 책 ${d.vols.join("·") || "없음"}${d.group ? " · " + d.group : ""}`); Object.assign(D.rows.find((r) => r.email === email), d); ADM.open = null; toast("저장했어요"); viewAdmin(); }
    catch (err) { toast("저장하지 못했어요"); }
  });
  const al = $("alarmList");
  if (al) al.addEventListener("input", (e) => {
    const f = e.target.closest("[data-al]"); if (!f) return;
    const a = ADM.alarms[Number(f.closest(".al").dataset.i)], k = f.dataset.al;
    a[k] = k === "on" ? f.checked : f.value;
    if (k === "on") f.closest("label").querySelector("span").textContent = f.checked ? "켜짐" : "꺼짐";
    if (k === "title" || k === "body") { const pv = f.closest(".al").querySelector(".al-prev span"); pv.innerHTML = `<b>${esc(a.title || "말씀선포")}</b>${esc((a.body || "").replace(/\{이름\}/g, S.user.name || "홍길동"))}`; }
  });
  document.querySelectorAll("[data-auoffer]").forEach((c) => c.addEventListener("change", async () => {
    const F = AUF[AU.lang || "ko"], cur = AU.cfg || {}, v = c.dataset.auoffer;
    let voices = [...new Set([cur[F.voice], ...(cur[F.voices] || [])].filter(Boolean))];
    if (c.checked) { if (voices.length >= 6) { c.checked = false; return toast("목소리는 6개까지 내놓을 수 있어요"); } voices.push(v); }
    else voices = voices.filter((x) => x !== v);
    const patch = { [F.voices]: voices };
    if (AU.lang === "ar" && (!cur.arVoice || !voices.includes(cur.arVoice))) patch.arVoice = voices[0] || "";   // 아랍어: 처음 켠 목소리 = 기본
    try { await B.setConfig("audio", patch); audit((AU.lang === "ar" ? "아랍어 " : "") + (c.checked ? "목소리 앱에 내놓음" : "목소리 앱에서 내림"), vLabel(vShort(v))); AU.cfg = { ...cur, ...patch }; S.audioCfg = undefined;
      toast(c.checked ? "앱에 내놓았어요 · GitHub에서 '음성 만들기'를 실행하면 만들어져요" : "앱에서 내렸어요 · 음성은 다음 만들기 때 지워져요"); viewAdmin(); }
    catch (e) { c.checked = !c.checked; toast("저장하지 못했어요"); }
  }));
  const vf = $("vapidForm");
  if (vf) vf.addEventListener("submit", async (e) => {
    e.preventDefault();
    const k = vf.vapid.value.trim().replace(/\s+/g, "");
    if (k && !/^[A-Za-z0-9_-]{60,120}$/.test(k)) return toast("키 모양이 달라요. 'B'로 시작하는 긴 글자를 그대로 붙여 넣어 주세요");
    try { await B.setConfig("push", { vapidKey: k }); audit("웹 푸시 키 저장"); D.push.vapidKey = k; toast("웹 푸시 키를 저장했어요"); viewAdmin(); } catch (err) { toast("저장하지 못했어요"); }
  });
  const cf = $("contentFile");
  if (cf) cf.addEventListener("change", async (e) => {
    const file = e.target.files[0]; if (!file) return;
    const msg = $("upMsg");
    try {
      const json = JSON.parse(await file.text());
      msg.textContent = "올리는 중…";
      const n = await B.uploadContent(json, (d, t) => { msg.textContent = `올리는 중… ${d} / ${t}`; });
      S.books = {}; S.stages = {}; audit("본문 올리기", file.name, `${n}개 문서`);
      msg.textContent = `다 올렸어요 (${n}개 문서). 서재에서 확인해 보세요.`;
    } catch (err) { msg.textContent = "올리지 못했어요: " + (err.message || err); }
  });
}

async function admClick(t) {
  const D = ADM.data; if (!D) return;
  const act = t.dataset.adm, row = t.closest("[data-email]"), email = row && row.dataset.email;
  switch (act) {
    case "reload": await admLoad(true); ADM.alarms = null; if (ADM.tab === "stats") await admUsage(true); viewAdmin(); toast("새로 불러왔어요"); break;
    case "usd": ADM.us.days = Number(t.dataset.v) || 30; viewAdmin(); break;
    case "usg": ADM.us.grp = t.dataset.v; viewAdmin(); break;
    case "gotoperson": ADM.q = ""; ADM.grp = "*"; ADM.open = t.dataset.v; ADM.panel = null; go("#/admin?t=people");
      setTimeout(() => { const e = document.querySelector(`.pp[data-email="${CSS.escape(t.dataset.v)}"]`); if (e) e.scrollIntoView({ block: "center", behavior: "smooth" }); }, 250); break;
    case "usm": ADM.us.metric = t.dataset.v; viewAdmin(); break;
    case "usreload": await admLoad(true); await admUsage(true); viewAdmin(); toast("새로 읽었어요"); break;
    case "uscsv": usCsv(D); break;
    case "panel": ADM.panel = t.dataset.v || null; viewAdmin(); if (ADM.panel) setTimeout(() => { const f = document.querySelector(".adm-add"); if (f) f.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, 50); break;
    case "grp": ADM.grp = t.dataset.v; viewAdmin(); break;
    case "sort": ADM.sort = t.dataset.v; viewAdmin(); break;
    case "fdrawer": ADM.fdrawer = !ADM.fdrawer; setPref("admDrawer", ADM.fdrawer ? "1" : ""); viewAdmin(); break;
    case "ppopen": ADM.open = ADM.open === email ? null : email; viewAdmin(); break;
    case "ppclose": ADM.open = null; viewAdmin(); break;
    case "ppdel": {
      if (email === S.user.email) return toast("내 계정은 지울 수 없어요");
      if (!confirm(`${email} 을(를) 지울까요? 더 이상 책을 볼 수 없어요.`)) return;
      try { await B.deleteAllow(email); audit("사람 삭제", email); D.rows = D.rows.filter((r) => r.email !== email); ADM.sel.delete(email); ADM.open = null; toast("지웠어요"); viewAdmin(); } catch (e) { toast("지우지 못했어요"); }
      break;
    }
    case "csv": csvDownload(D); { const m = t.closest("details"); if (m) m.open = false; } break;
    case "selnone": ADM.sel.clear(); viewAdmin(); break;
    case "selgroup": case "selvols": {
      const emails = [...ADM.sel]; if (!emails.length) return;
      const g = document.getElementById("selGroup").value.trim(), vols = checkedVols(document.getElementById("selBar"), "v_sel");
      const d = act === "selgroup" ? { group: g } : { vols };
      if (act === "selgroup" && !g && !confirm("분류를 비울까요?")) return;
      try { await B.setAllowMany(emails.map((e) => ({ email: e, ...d }))); audit(act === "selgroup" ? "분류 바꿈" : "볼 수 있는 책 바꿈", `${emails.length}명`, act === "selgroup" ? g || "(비움)" : vols.join("·") || "없음"); D.rows.forEach((r) => { if (ADM.sel.has(r.email)) Object.assign(r, d); });
        toast(`${emails.length}명의 ${act === "selgroup" ? "분류" : "볼 수 있는 책"}를 바꿨어요`); viewAdmin(); } catch (e) { toast("바꾸지 못했어요"); }
      break;
    }
    case "seldel": {
      const emails = [...ADM.sel].filter((e) => e !== S.user.email); if (!emails.length) return toast("내 계정은 지울 수 없어요");
      if (!confirm(`고른 ${emails.length}명을 지울까요? 더 이상 책을 볼 수 없어요.`)) return;
      try { await B.deleteAllowMany(emails); audit("여러 명 삭제", `${emails.length}명`, emails.slice(0, 8).join(", ")); D.rows = D.rows.filter((r) => !emails.includes(r.email)); ADM.sel.clear(); toast(`${emails.length}명을 지웠어요`); viewAdmin(); } catch (e) { toast("지우지 못했어요"); }
      break;
    }
    case "reqok": case "reqall": {
      const forms = act === "reqall" ? [...document.querySelectorAll("form.rq")] : [t.closest("form.rq")];
      if (act === "reqall" && !confirm(`${forms.length}명의 요청을 모두 허용할까요? (각 줄에 적은 분류 · 책으로)`)) return;
      const list = forms.map((f) => ({ email: f.dataset.email, name: f.name.value, group: f.group.value, sub: f.sub.value, vols: checkedVols(f, "rv"), role: "user" }));
      try { await B.approveRequests(list); audit("열람 요청 허용", `${list.length}명`, list.slice(0, 8).map((x) => x.name || x.email).join(", ")); toast(`${list.length}명을 허용했어요`); await admLoad(true); viewAdmin(); } catch (e) { toast("허용하지 못했어요"); }
      break;
    }
    case "reqno": {
      if (!confirm(`${email} 의 요청을 거절(지우기)할까요?`)) return;
      try { await B.deleteRequest(email); audit("열람 요청 거절", email); D.reqs = D.reqs.filter((r) => r.email !== email); viewAdmin(); } catch (e) { toast("지우지 못했어요"); }
      break;
    }
    case "alday": case "alevery": case "alweek": {
      const a = ADM.alarms[Number(t.closest(".al").dataset.i)], k = Number(t.dataset.k);
      if (act === "alevery") a.days = [0, 1, 2, 3, 4, 5, 6]; else if (act === "alweek") a.days = [1, 2, 3, 4, 5];
      else a.days = a.days.includes(k) ? a.days.filter((x) => x !== k) : [...a.days, k].sort();
      viewAdmin(); break;
    }
    case "aladd": if (ADM.alarms.length < 3) { ADM.alarms.push({ ...ALARM0(), time: "21:00", body: "{이름}님, 오늘 외운 말씀을 한 번 더 선포해 볼까요?" }); viewAdmin(); } break;
    case "aldel": ADM.alarms.splice(Number(t.closest(".al").dataset.i), 1); viewAdmin(); break;
    case "alsave": {
      const bad = ADM.alarms.find((a) => !/^\d{2}:\d{2}$/.test(a.time || "") || !(a.days || []).length || !(a.body || "").trim());
      if (bad) return toast("시각 · 요일 · 문구를 모두 정해 주세요");
      const alarms = ADM.alarms.map((a) => ({ id: a.id, on: a.on !== false, time: a.time, days: a.days, title: (a.title || "말씀선포").trim(), body: a.body.trim() }));
      try { await B.setConfig("push", { alarms }); audit("아침 알림 저장", alarms.map((a) => a.time).join(", ")); D.push.alarms = alarms; toast("알림을 저장했어요"); } catch (e) { toast("저장하지 못했어요"); }
      break;
    }
    case "alpreview": {
      const a = ADM.alarms[0] || ALARM0();
      try {
        if (!("Notification" in window)) return toast("이 브라우저는 알림을 띄울 수 없어요");
        const p = await Notification.requestPermission(); if (p !== "granted") return toast("알림 허용을 눌러 주세요");
        const reg = await navigator.serviceWorker.ready;
        await reg.showNotification(a.title || "말씀선포", { body: (a.body || "").replace(/\{이름\}/g, S.user.name || ""), icon: "icons/icon-192.png", tag: "amsong-preview" });
      } catch (e) { toast("미리 보기를 띄우지 못했어요"); }
      break;
    }
    case "aureload": await admAudioLoad(true); viewAdmin(); toast("새로 읽었어요"); break;
    case "aulang": AU.lang = t.dataset.v; AU.playing = ""; if (AU.el) AU.el.pause(); viewAdmin(); break;
    case "auplay": {
      const x = (AU.samples || []).find((y) => y.short === t.dataset.v); if (!x) break;
      if (!AU.el) { AU.el = new Audio(); AU.el.addEventListener("ended", () => { AU.playing = ""; if (ADM.tab === "audio") viewAdmin(); }); }
      if (AU.playing === x.short) { AU.el.pause(); AU.playing = ""; }
      else { if (PL.audio) PL.audio.pause(); AU.el.src = "data:audio/mpeg;base64," + x.b64; AU.el.play().catch(() => {}); AU.playing = x.short; }
      viewAdmin(); break;
    }
    case "lgt": ADM.lg.tab = t.dataset.v; ADM.lg.who = ""; viewAdmin(); break;
    case "lgd": ADM.lg.days = Number(t.dataset.v) || 7; await admLogsLoad(true); viewAdmin(); break;
    case "lgreload": if (ADM.lg.tab === "app") await admUsage(true); else await admLogsLoad(true); viewAdmin(); toast("새로 읽었어요"); break;
    case "lgcsv": lgCsv(D); break;
    case "aupause": {
      const v = t.dataset.v;
      try { await B.setConfig("audio", { pause: v }); audit("끊어 읽기 방식 정함", v); AU.cfg = { ...(AU.cfg || {}), pause: v }; toast("끊어 읽기 방식을 정했어요 · GitHub에서 '음성 만들기'를 실행하면 반영돼요"); viewAdmin(); }
      catch (e) { toast("저장하지 못했어요"); }
      break;
    }
    case "auvoice": case "audef": {
      const F = AUF[AU.lang || "ko"], v = t.dataset.v, cur = AU.cfg || {}, voices = [...new Set([...(cur[F.voices] || []), cur[F.voice], v].filter(Boolean))];
      try { await B.setConfig("audio", { [F.voice]: v, [F.voices]: voices }); audit((AU.lang === "ar" ? "아랍어 " : "") + "기본 목소리 정함", vLabel(vShort(v))); AU.cfg = { ...cur, [F.voice]: v, [F.voices]: voices }; S.audioCfg = undefined; toast(vLabel(vShort(v)) + "을(를) 기본 목소리로 정했어요"); viewAdmin(); }
      catch (e) { toast("저장하지 못했어요"); }
      break;
    }
    case "altest": {
      try { const at = Date.now(); await B.setConfig("push", { testReq: { uid: S.user.uid, at } }); D.push.testReq = { uid: S.user.uid, at }; toast("10분 안에 내 기기로 시험 알림이 가요"); viewAdmin(); } catch (e) { toast("요청하지 못했어요"); }
      break;
    }
  }
}

// ───────── 클릭 처리
document.addEventListener("click", async (e) => {
  const nav = e.target.closest("a[data-nav]");
  if (nav && !e.metaKey && !e.ctrlKey) { e.preventDefault(); location.replace(nav.getAttribute("href")); return; }
  const t = e.target.closest("[data-act],[data-adm],[data-pin],[data-hide],[data-say],[data-pref],[data-tok],[data-line],[data-libvol],[data-tool],[data-memo]");
  if (!t) return;
  try { usgClick(t); } catch (err) {}
  if (t.dataset.pin) {
    if (/^#\/b\//.test(location.hash)) { LIB.pinSel = Number(t.dataset.pin); render(); }
    else location.replace("#/t/pins/" + t.dataset.pin);
    return;
  }
  if (t.dataset.act === "tabclose") { e.preventDefault(); if (S.tabFrom) history.back(); else location.replace(tabBack()); return; }
  if (t.dataset.adm) return admClick(t);
  if (t.dataset.tool) { PEN.tool = t.dataset.tool; setPref("penTool", PEN.tool); S.view.memoEdit = null; refreshPenBar(); refreshVerses(); return; }
  if (t.dataset.memo) { S.view.memoEdit = t.dataset.memo; refreshVerses(); return; }
  if (t.dataset.libvol) {
    const v = t.dataset.libvol;
    if (v !== LIB.vol) location.replace("#/b/" + v);
    return;
  }
  const v = S.view;
  if (t.dataset.tok) {
    const k = t.dataset.tok, cur = v.marks[k];
    const nxt = cur ? MARKS[MARKS.indexOf(cur) + 1] : MARKS[0];
    if (nxt) v.marks[k] = nxt; else delete v.marks[k];
    t.className = "tok" + (v.marks[k] ? " m-" + v.marks[k] : "");
    t.setAttribute("aria-label", t.textContent + (v.marks[k] ? " · " + MARK_LABEL[v.marks[k]] : ""));
    v.saved = false; v.result = null;
    const sb = document.querySelector('[data-act="recsave"]');
    if (sb) { sb.disabled = false; sb.textContent = `채점 저장 (${Object.keys(v.marks).length}곳)`; }
    return;
  }
  if (t.dataset.line) {
    const k = t.dataset.line;
    if (v.openAll) {
      // 모두 열린 상태에서 누른 줄만 다시 가리기
      v.openAll = false;
      v.open = new Set([...document.querySelectorAll("[data-line]")].map((x) => x.dataset.line));
    }
    v.open.has(k) ? v.open.delete(k) : v.open.add(k);
    if (!S.ctx || v.openAll) return render();
    const bar = k.indexOf("|"), pid = bar >= 0 ? k.slice(0, bar) : S.ctx.p.id;
    const pp = findP(pid) || S.ctx.p, [vi, li] = k.slice(bar + 1).split("-").map(Number);
    t.outerHTML = hideLine(pp, weakSet(S.marks[pid]), v, vi, li, bar >= 0 ? pid + "|" : "");
    return;
  }
  if (t.dataset.hide) { v.hide = t.dataset.hide; setPref("hide", v.hide); v.open = new Set(); v.openAll = false; return render(); }
  if (t.dataset.say) {
    const d = Number(t.dataset.say);
    v.say = d === 0 ? 0 : Math.max(0, (v.say || 0) + d);
    return render();
  }
  if (t.dataset.pref) { setPref(t.dataset.pref, t.dataset.val);
    if (t.dataset.pref === "layout") applyLang();
    if (t.dataset.pref === "lang") { S.stages = {}; if (PL.open) plClose(); if (isAr() && pref("mode", "read") === "rec") setPref("mode", "read"); applyLang(); }
    if (t.dataset.pref === "plRate") { PL.rate = Number(t.dataset.val) || 1; if (PL.audio) PL.audio.playbackRate = PL.rate; }
    if (t.dataset.pref === "plCont") PL.cont = t.dataset.val === "1";
    if (/^(plVoice|plVoiceAr|plLang)$/.test(t.dataset.pref) && PL.open) { const st = S.stages[PL.vol + "_" + PL.num], p = st && st.passages.find((x) => x.id === PL.pid); if (p) plLoad({ vol: PL.vol, num: PL.num, p, st, mode: PL.mode }, PL.i, PL.playing); } if (t.dataset.pref === "theme") { closeThemePop(); toast((THEMES.find((x) => x.id === t.dataset.val) || {}).label + "(으)로 바꿨어요"); } applyTheme(); return render(); }
  switch (t.dataset.act) {
    case "signin":
      try { await B.signIn(); } catch (err) { toast("로그인하지 못했어요: " + (err.code || err.message)); }
      break;
    case "signout": await B.signOut(); location.hash = "#/"; break;
    case "recheck": await boot(S.user); break;
    case "theme": openThemePop(); break;
    case "themeclose": closeThemePop(); break;
    case "libflip": libTurn(() => { LIB.pg = (LIB.pg + 1) % libPages(LIB.vol).length; setPref("libPg", String(LIB.pg)); }); break;
    case "tabpic": {
      const v = Number(t.dataset.v) || 0;
      if (/^#\/t\//.test(location.hash)) { LIB.nextPic = v; LIB.vol = "3"; location.hash = "#/b/3"; }
      else { LIB.wpic = v; render(); }
      break;
    }
    case "tabnums": setPref("tabNums", pref("tabNums", "1") === "0" ? "1" : "0"); render(); break;
    case "tvz": if (S.zoom) S.zoom.zoom(Number(t.dataset.v)); break;
    case "openall": v.openAll = !v.openAll; v.open = new Set(); render(); break;
    case "drawer": S.drawer = !S.drawer; render(); break;
    case "bkprev": bkFlip(-1); break;
    case "bknext": bkFlip(1); break;
    case "pen": PEN.on = !PEN.on; v.memoEdit = null; refreshPenBar(); refreshVerses(); break;
    case "penclear": {
      const pids = S.ctx.visible || [S.ctx.p.id];
      const ns = pids.map((pid) => [pid, notesFor(pid)]).filter(([, n]) => Object.keys(n.hl).length || Object.keys(n.ul).length);
      if (!ns.length) { toast("지울 표시가 없어요"); break; }
      if (!confirm(`${S.ctx.book ? "펼친 두 쪽" : "이 본문"}의 형광펜과 밑줄을 모두 지울까요? (메모는 남아요)`)) break;
      ns.forEach(([pid, n]) => { n.hl = {}; n.ul = {}; saveNotes(pid); });
      refreshVerses(); toast("표시를 모두 지웠어요");
      break;
    }
    case "memosave": case "memodel": {
      const [pid, vi] = t.dataset.k.split(":"), n = notesFor(pid);
      const ta = document.querySelector(".memo-edit textarea");
      const text = t.dataset.act === "memosave" && ta ? ta.value.trim() : "";
      if (text) n.memo[vi] = text; else delete n.memo[vi];
      v.memoEdit = null; saveNotes(pid); refreshVerses();
      break;
    }
    case "memocancel": v.memoEdit = null; refreshVerses(); break;
    case "memo": {
      const id = t.dataset.pid || S.ctx.p.id, on = !memorized(id);
      S.userDoc.memorized = S.userDoc.memorized || {};
      if (on) S.userDoc.memorized[id] = true; else delete S.userDoc.memorized[id];
      render();
      B.setMemorized(S.user.uid, id, on).catch(() => toast("저장하지 못했어요"));
      B.logMem(S.user, Object.keys(S.userDoc.memorized).length).catch(() => {});
      if (on) toast("외운 본문으로 표시했어요");
      break;
    }
    case "recstart": recStart(); break;
    case "recstop": if (v.recorder && v.recorder.state !== "inactive") v.recorder.stop(); break;
    case "recagain":
      if (v.url) URL.revokeObjectURL(v.url);
      v.url = null; v.rec = "idle"; v.marks = {}; v.result = null; v.saved = false; render(); break;
    case "recsave": recSave(); break;
    case "install": if (BIP) { BIP.prompt(); const r = await BIP.userChoice.catch(() => null); if (r && r.outcome === "accepted") toast("설치했어요"); BIP = null; t.hidden = true; } break;
    case "insttab": S.instTab = t.dataset.v; viewInstall(); break;
    case "copyurl": const u = location.origin + location.pathname.replace(/index\.html$/, ""); try { await navigator.clipboard.writeText(u); toast("주소를 복사했어요"); } catch (err) { toast(u); } break;
    case "reqedit": S.reqEdit = true; render(); break;
    case "reqcancel": S.reqEdit = false; render(); break;
    case "pushon": pushEnable(); break;
    case "pushoff": pushDisable(); break;
    case "pushrm": if (confirm("이 기기는 더 이상 알림을 받지 않게 뺄까요?")) pushDisable(t.dataset.v); break;
    case "nudgex": setPref(t.dataset.v, "x"); t.closest(".nudge").remove(); break;
  }
});
// ⋯ 메뉴는 바깥을 누르면 닫힘
document.addEventListener("click", (e) => { document.querySelectorAll("details.adm-more[open]").forEach((d) => { if (!d.contains(e.target)) d.open = false; }); });
document.addEventListener("keydown", (e) => {
  const t = e.target;
  if ((e.key === "Enter" || e.key === " ") && t.dataset && t.dataset.line) { e.preventDefault(); t.click(); }
  if ((e.key === "Enter" || e.key === " ") && t.closest && t.closest("[data-pin]")) { e.preventDefault(); location.replace("#/t/pins/" + t.closest("[data-pin]").dataset.pin); }
});

// 옆으로 밀어 넘기기 (폰 · 패드 모두)
// 손가락이 처음 12px 움직일 때 가로/세로를 정하고, 가로면 화면 옆에 '다음 본문' 표시를 띄워 줌
const SW = { x: null, y: null, axis: null, dir: 0 };
const swCue = () => document.getElementById("swipeCue") || (() => { const d = document.createElement("div"); d.id = "swipeCue"; d.setAttribute("aria-hidden", "true"); document.body.appendChild(d); return d; })();
function swTarget(dir) {
  const h = location.hash.replace(/^#\/?/, "");
  if (/^b\//.test(h) && !spreadMode()) { const P = libPages(LIB.vol), k = LIB.pg + dir; return k >= 0 && k < P.length ? LIB_PG_NAME[P[k]] : null; }
  if (/^t\//.test(h)) return null;
  if (!S.ctx || !location.hash.startsWith("#/p/") || S.ctx.mode === "rec") return null;
  if (PEN.on && S.ctx.mode === "read") return null;
  if (S.ctx.book) return dir > 0 ? "다음 쪽" : "앞 쪽";
  const n = dir > 0 ? S.ctx.nb.next : S.ctx.nb.prev;
  return n ? (dir > 0 ? "다음 본문" : "이전 본문") + " · " + n.ref.replace(/Ⓐ/g, "") : null;
}
function swHide() { const c = document.getElementById("swipeCue"); if (c) c.className = ""; }
document.addEventListener("touchstart", (e) => {
  SW.x = null; SW.axis = null;
  if (e.touches.length !== 1) return;
  const x = e.touches[0].clientX;
  // 화면 가장자리에서 시작한 밀기는 기기의 '뒤로 가기' 몸짓이라 건드리지 않음
  if (x < 24 || x > window.innerWidth - 24) return;
  if (e.target.closest("audio, input, textarea, select, .drawer, #themePop")) return;
  SW.x = x; SW.y = e.touches[0].clientY;
}, { passive: true });
document.addEventListener("touchmove", (e) => {
  if (SW.x === null || e.touches.length !== 1) return;
  const dx = e.touches[0].clientX - SW.x, dy = e.touches[0].clientY - SW.y;
  if (!SW.axis) {
    if (Math.abs(dx) < 12 && Math.abs(dy) < 12) return;
    SW.axis = Math.abs(dx) > Math.abs(dy) * 1.2 ? "x" : "y";
  }
  if (SW.axis !== "x") return;
  const rtl = document.documentElement.dir === "rtl";
  const dir = (dx < 0 ? 1 : -1) * (rtl ? -1 : 1), label = swTarget(dir);
  const c = swCue();
  if (!label) { c.className = ""; return; }
  c.textContent = (dx < 0 ? "" : "‹ ") + label + (dx < 0 ? " ›" : "");
  c.className = "on " + (dx < 0 ? "r" : "l") + (Math.abs(dx) >= 56 ? " go" : "");
}, { passive: true });
document.addEventListener("touchend", (e) => {
  if (SW.x === null) return;
  const dx = e.changedTouches[0].clientX - SW.x, axis = SW.axis;
  SW.x = null; SW.axis = null; swHide();
  if (axis !== "x" || Math.abs(dx) < 56) return;
  const dir = (dx < 0 ? 1 : -1) * (document.documentElement.dir === "rtl" ? -1 : 1);
  if (!swTarget(dir)) return;
  const h = location.hash.replace(/^#\/?/, "");
  if (/^b\//.test(h) && !spreadMode()) { libTurn(() => { LIB.pg += dir; setPref("libPg", String(LIB.pg)); }); return; }
  if (S.ctx.book) { bkFlip(dir); return; }
  const n = dir > 0 ? S.ctx.nb.next : S.ctx.nb.prev;
  if (n) { uBump("act", "swipe"); location.replace(`#/p/${n.vol}/${n.num}/${n.no}?m=${S.ctx.mode}`); }
}, { passive: true });
document.addEventListener("touchcancel", () => { SW.x = null; SW.axis = null; swHide(); }, { passive: true });

// 기기 방향·크기가 바뀌면 (패드 회전 등) 배치를 다시 그림
let lastWide = wide() + "" + spreadMode(), lastW = window.innerWidth, rzT = 0;
window.addEventListener("resize", () => {
  clearTimeout(rzT);
  rzT = setTimeout(() => {
    if (window.innerWidth === lastW) return;
    lastW = window.innerWidth;
    const w = wide() + "" + spreadMode();
    if (w !== lastWide) { lastWide = w; render(); } else fitAll();
  }, 150);
});
// 글꼴이 다 내려온 뒤 한 번만 줄 맞춤 다시
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => fitAll());
matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", () => { if (pref("theme", "cream") === "auto") { applyTheme(); render(); } });

// ───────── 그리기
let rendering = 0;
async function render() {
  const my = ++rendering;
  const early = (f) => { f(); try { applyLang(); } catch (e) {} };
  if (location.hash.split("?")[0] === "#/install") { document.documentElement.classList.remove("sky-quiet"); return early(viewInstall); }
  if (!S.user) { document.documentElement.classList.remove("sky-quiet"); return early(viewLogin); }
  if (!S.allow && !S.admin) return early(viewPending);
  const { parts, q } = parseHash();
  // 같은 화면을 다시 그릴 때는 스크롤 위치 유지, 다른 화면으로 가면 맨 위로
  const route = location.hash.split("?")[0];
  const sameRoute = S._route === route;
  if (!sameRoute) S.drawer = false;
  const keepY = window.scrollY;
  // 펼친 책은 쪽마다 따로 넘겨 보므로 그 위치도 기억: 오른쪽은 같은 화면일 때, 왼쪽 구절표는 같은 단계 안일 때
  const stageKey = (r) => { const x = (r || "").split("/"); return (x[1] === "p" || x[1] === "s") ? x[2] + "/" + x[3] : null; };
  const oldL = document.querySelector('[data-keep="l"]'), oldR = document.querySelector('[data-keep="r"]');
  S._keepL = oldL && stageKey(route) && stageKey(route) === stageKey(S._route) ? oldL.scrollTop : null;
  const keepR = oldR && sameRoute ? oldR.scrollTop : null;
  if (route.startsWith("#/t/") && !(S._route || "").startsWith("#/t/")) S.tabFrom = S._route || null;
  if (!route.startsWith("#/t/")) S.zoom = null;
  S._route = route;
  try {
    const [r, a, b2, c] = parts;
    if (r !== "p" && S.cleanup) { S.cleanup(); S.cleanup = null; S.view = {}; }
    if (!r) await viewLibrary();
    else if (r === "b") await viewBook(a, !sameRoute);
    else if (r === "s") await viewStage(a, Number(b2));
    else if (r === "p") await viewPassage(a, Number(b2), Number(c), q);
    else if (r === "x") await viewExtra(a, b2);
    else if (r === "l") await viewList(a, Number(b2), Number(c));
    else if (r === "t") await viewTab(a, b2);
    else if (r === "settings") await viewSettings();
    else if (r === "admin") await viewAdmin(q);
    else go("#/");
    if (my === rendering) usgScreen(parts, q);
  } catch (err) {
    if (my !== rendering) return;
    console.error(err);
    notePage("#/", "불러오지 못했어요",
      err && err.code === "permission-denied" ? "이 본문을 볼 권한이 없어요." : "인터넷 연결을 확인한 뒤 다시 열어 주세요.",
      '<a class="btn" href="#/">서재로</a>');
  }
  if (my !== rendering) return;
  skyQuiet();
  window.scrollTo(0, sameRoute ? keepY : 0);
  const nl = document.querySelector('[data-keep="l"]'), nr = document.querySelector('[data-keep="r"]');
  if (nl && S._keepL != null) nl.scrollTop = S._keepL;
  if (nr && keepR != null) nr.scrollTop = keepR;
  try { plAfterRender(); } catch (e) { console.error(e); }
  try { applyLang(); } catch (e) { console.error(e); }
}

// ───────── 시작
async function boot(user) {
  Object.keys(NOTES).forEach((k) => delete NOTES[k]);
  S.user = user; S.allow = null; S.admin = false; S.super = false; S.userDoc = {}; S.books = {}; S.stages = {}; S.marks = {}; S.weak = null;
  S.myReq = undefined; S.audioCfg = undefined; S.reqEdit = false; S.pushCfg = undefined; S.myPush = undefined; ADM.data = null; ADM.alarms = null; ADM.sel.clear();
  if (!user) return render();
  // 열람 허용과 내 기록을 한꺼번에 받아 시작을 빠르게
  const udoc = B.getUserDoc(user.uid).catch(() => null);
  S.allow = await B.getAllow(user.email);
  if (!S.allow || S.allow.role === "admin") S.admin = await B.isAdmin();
  if (S.admin) S.super = await B.isSuper();   // 2.4.5 — 사용 현황 · 로그는 수퍼 관리자만
  if (!S.allow && S.admin) {
    // 최고 관리자: 처음 들어오면 내 허용 정보를 자동으로 만듦
    await B.setAllow(user.email, { vols: VOLS, role: "admin", name: user.name }).catch(() => {});
    S.allow = { vols: VOLS, role: "admin" };
  }
  if (S.allow) {
    let ud = await udoc;
    if (!ud) { try { ud = await B.getUserDoc(user.uid); } catch (e) {} } // 처음 허용된 직후 등
    S.userDoc = ud || {};
    logVisitOnce();
    B.getConfig("push").then((c) => { S.pushCfg = c; if (c && c.vapidKey && !location.hash.replace(/^#\/?/, "")) render(); }).catch(() => {});
    B.getMyPush(user.uid).then((m) => { S.myPush = m; }).catch(() => {});
  }
  render();
}

applyTheme();
buildSky();
B.onAuth((u) => boot(u));

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  // 새 버전을 올리면: 기기가 새 파일을 받자마자 한 번 새로고침해서 바로 새 화면으로
  const hadController = !!navigator.serviceWorker.controller;
  let swReloaded = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadController || swReloaded) return;
    swReloaded = true;
    Object.keys(noteSaveT).forEach(flushNotes);
    setTimeout(() => location.reload(), 300);
  });
}
