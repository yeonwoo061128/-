const DESIGN_ASSETS = {
  bee: {
    label: "SAFORM 01 · 허니비 (벌) 오브제",
    priceSale: "129,000원",
    priceOrigin: "149,000원",
    cartName: "허니비 가스경보기",
    cartImg: "assets/전체디자인 흰색 - 벌.png",
    img: { normal: "assets/obj-bee-normal.png", mood: "assets/obj-bee-mood.png", alert: "assets/obj-bee-alert.png" },
  },
  termite: {
    label: "SAFORM 02 · 터마이트 (흰개미) 오브제",
    priceSale: "129,000원",
    priceOrigin: "149,000원",
    cartName: "터마이트 가스경보기",
    cartImg: "assets/전체디자인 흰색 - 흰개미.png",
    img: { normal: "assets/obj-termite-normal.png", mood: "assets/obj-termite-mood.png", alert: "assets/obj-termite-alert.png" },
  },
  moth: {
    label: "SAFORM 03 · 모스 (나방) 오브제",
    priceSale: "129,000원",
    priceOrigin: "149,000원",
    cartName: "나비 가스경보기",
    cartImg: "assets/전체디자인 흰색 - 나비.png",
    img: { normal: "assets/obj-moth-normal.png", mood: "assets/obj-moth-mood.png", alert: "assets/obj-moth-alert.png" },
  },
};

const MODE_META = {
  normal: {
    badge: "NORMAL · 평상시",
    title: "깨끗한 공기를 비추는 화이트 데일리 조명",
    desc: "유해공기가 감지되지 않는 평상시에는 깔끔한 화이트 톤으로 벽면 오브제 본연의 입체감을 살려줍니다.",
  },
  mood: {
    badge: "MOOD LIGHT · 무드등",
    title: "공간에 온기를 더하는 감성 무드등",
    desc: "저녁 시간이나 취침 전, 따뜻한 옐로우 무드등으로 전환해 거실과 침실을 은은하게 밝혀줍니다.",
  },
  alert: {
    badge: "ALERT · 비상시",
    title: "유해공기 감지 — 즉시 켜지는 붉은 경고등",
    desc: "유해공기가 감지되면 곧바로 붉은 경고등과 경고음이 켜져 가족이 가장 먼저 위험을 알아챌 수 있어요.",
  },
};

const simulatorWrap = document.getElementById("simulatorWrap");
const simImage = document.getElementById("simImage");
const statusBadge = document.getElementById("statusBadge");
const modeTitle = document.getElementById("modeTitle");
const modeDesc = document.getElementById("modeDesc");
const modeTabs = document.querySelectorAll(".mode-tab");
const stateBtns = document.querySelectorAll(".state-btn");
const heroStage = document.getElementById("heroStage");

const designSelect = document.getElementById("designSelect");
const selectedOptionBadge = document.getElementById("selectedOptionBadge");
const priceSale = document.getElementById("priceSale");
const priceOrigin = document.getElementById("priceOrigin");
const heroMainImg = document.getElementById("heroMainImg");

let currentMode = "normal";
let currentDesign = "bee";

function swapHero(src) {
  if (!heroMainImg || heroMainImg.getAttribute("src") === src) return;
  heroMainImg.classList.add("is-swap");
  setTimeout(() => { heroMainImg.src = src; heroMainImg.classList.remove("is-swap"); }, 150);
}

function setDesign(designKey) {
  const design = DESIGN_ASSETS[designKey] || DESIGN_ASSETS.bee;
  currentDesign = DESIGN_ASSETS[designKey] ? designKey : "bee";
  if (designSelect) designSelect.value = currentDesign;
  if (selectedOptionBadge) selectedOptionBadge.textContent = design.label;
  if (priceSale) priceSale.textContent = design.priceSale;
  if (priceOrigin) priceOrigin.textContent = design.priceOrigin;
  document.querySelectorAll(".design-card").forEach((c) => {
    c.classList.toggle("is-selected", c.dataset.design === currentDesign);
  });
  setMode(currentMode);
}

function setMode(modeKey) {
  const data = MODE_META[modeKey];
  if (!data) return;
  const design = DESIGN_ASSETS[currentDesign] || DESIGN_ASSETS.bee;
  currentMode = modeKey;
  const src = design.img[modeKey];

  // 상단 대표 이미지 + 상태 버튼
  swapHero(src);
  if (heroStage) heroStage.dataset.state = modeKey;
  stateBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.state === modeKey));

  // 02 SMART LIGHT 체험
  if (simulatorWrap) simulatorWrap.dataset.state = modeKey;
  if (simImage) simImage.src = src;
  if (statusBadge) statusBadge.textContent = data.badge;
  if (modeTitle) modeTitle.textContent = data.title;
  if (modeDesc) modeDesc.textContent = data.desc;
  modeTabs.forEach((tab) => tab.classList.toggle("is-active", tab.dataset.mode === modeKey));
}

modeTabs.forEach((tab) => tab.addEventListener("click", () => setMode(tab.dataset.mode)));
stateBtns.forEach((b) => b.addEventListener("click", () => setMode(b.dataset.state)));
if (designSelect) designSelect.addEventListener("change", (e) => setDesign(e.target.value));

// ---------- 오브제 카드 선택: 곤충 이미지가 뿅뿅 터지며 사라짐 (소리 없음) ----------
const BURST_SVG = {
  bee: `<svg viewBox="0 0 64 64"><ellipse cx="22" cy="20" rx="14" ry="9" fill="#dbe5e6" stroke="#bccdd0" stroke-width="2" transform="rotate(-25 22 20)"/><ellipse cx="38" cy="18" rx="14" ry="9" fill="#dbe5e6" stroke="#bccdd0" stroke-width="2" transform="rotate(20 38 18)"/><ellipse cx="32" cy="38" rx="17" ry="13" fill="#fbe28a"/><path d="M24 27v22M32 25v26M40 27v22" stroke="#262622" stroke-width="5"/><circle cx="48" cy="34" r="7" fill="#262622"/><path d="M13 38l-8 3" stroke="#262622" stroke-width="3" stroke-linecap="round"/></svg>`,
  termite: `<svg viewBox="0 0 64 64"><g fill="#262622"><ellipse cx="32" cy="14" rx="8" ry="8"/><ellipse cx="32" cy="29" rx="6" ry="6"/><ellipse cx="32" cy="46" rx="11" ry="14"/></g><g stroke="#262622" stroke-width="3" stroke-linecap="round" fill="none"><path d="M28 8l-6-6M36 8l6-6M27 28l-14-8M27 31l-16 3M28 34l-12 14M37 28l14-8M37 31l16 3M36 34l12 14"/></g></svg>`,
  moth: `<svg viewBox="0 0 64 64"><path d="M32 30L6 10Q2 30 14 40L30 36Z" fill="#bccdd0"/><path d="M32 30L58 10Q62 30 50 40L34 36Z" fill="#bccdd0"/><path d="M30 38L16 56Q28 58 31 44Z" fill="#dbe5e6"/><path d="M34 38L48 56Q36 58 33 44Z" fill="#dbe5e6"/><ellipse cx="32" cy="36" rx="3.4" ry="14" fill="#55554d"/><path d="M30 22L24 12M34 22L40 12" stroke="#55554d" stroke-width="2" stroke-linecap="round"/></svg>`,
};

function burstAround(el, key) {
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const r = el.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const layer = document.createElement("div");
  layer.className = "burst-layer";
  document.body.appendChild(layer);
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const N = 5;
  for (let i = 0; i < N; i++) {
    const bit = document.createElement("div");
    bit.className = "burst-bit";
    const size = rem * (3.2 + Math.random() * 1.6);
    bit.style.width = bit.style.height = size + "px";
    bit.innerHTML = BURST_SVG[key] || BURST_SVG.bee;
    layer.appendChild(bit);
    const ang = (i / N) * Math.PI * 2 - Math.PI / 2 + (Math.random() - 0.5) * 0.4;
    const dist = Math.max(r.width, r.height) * (0.55 + Math.random() * 0.55);
    const sx = cx + Math.cos(ang) * r.width * 0.15 - size / 2;
    const sy = cy + Math.sin(ang) * r.height * 0.15 - size / 2;
    const ex = Math.cos(ang) * dist, ey = Math.sin(ang) * dist * 0.85 - rem * 1.2;
    const rot = (Math.random() - 0.5) * 140;
    const a = bit.animate(
      [
        { transform: `translate(${sx}px, ${sy}px) scale(0.2) rotate(0deg)`, opacity: 0 },
        { transform: `translate(${sx + ex * 0.55}px, ${sy + ey * 0.55}px) scale(1.15) rotate(${rot * 0.5}deg)`, opacity: 1, offset: 0.35 },
        { transform: `translate(${sx + ex}px, ${sy + ey}px) scale(0.9) rotate(${rot}deg)`, opacity: 0 },
      ],
      { duration: 1000 + Math.random() * 300, easing: "cubic-bezier(.2,.8,.3,1)", delay: Math.random() * 80, fill: "forwards" }
    );
    a.onfinish = () => bit.remove();
  }
  setTimeout(() => layer.remove(), 1600);
}

const params = new URLSearchParams(window.location.search);
const initialDesign = DESIGN_ASSETS[params.get("design")] ? params.get("design") : "bee";
setDesign(initialDesign);

// 제품 보기 > 오브제 디자인 카드: 누르면 구매 영역(히어로)에 바로 반영
document.querySelectorAll(".design-card").forEach((card) => {
  card.addEventListener("click", () => {
    setDesign(card.dataset.design);
    burstAround(card, card.dataset.design);
    setTimeout(() => {
      const hero = document.getElementById("mallBuyBox");
      if (hero) hero.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 1100);
  });
});

// 상단 메뉴: 현재 보고 있는 영역 표시
// '제품 보기'는 페이지 맨 처음부터 기존 '제품 상세보기' 끝까지의 영역
(function () {
  const links = Array.from(document.querySelectorAll(".main-nav a[data-spy]"));
  const targets = links.map((a) => document.getElementById(a.dataset.spy));
  function update() {
    const y = window.scrollY + window.innerHeight * 0.35;
    let active = 0;
    targets.forEach((t, i) => { if (t && t.offsetTop <= y) active = i; });
    links.forEach((a, i) => a.classList.toggle("is-active", i === active));
  }
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
})();

// 장바구니 담기 / 바로 구매하기
function addCurrentToCart() {
  const d = DESIGN_ASSETS[currentDesign] || DESIGN_ASSETS.bee;
  const price = parseInt(d.priceSale.replace(/[^0-9]/g, ""), 10) || 0;
  if (window.SaformCart) window.SaformCart.add({ id: d.cartName, name: d.cartName, price, img: d.cartImg });
}
const addCartBtn = document.getElementById("addCartBtn");
const buyNowBtn = document.getElementById("buyNowBtn");
if (addCartBtn) addCartBtn.addEventListener("click", () => {
  addCurrentToCart();
  if (window.SaformCart) window.SaformCart.open();
});
if (buyNowBtn) buyNowBtn.addEventListener("click", () => {
  addCurrentToCart();
  if (window.SaformCart) window.SaformCart.open();
});

// =========================================================
// 사이트 전체 도형: 마우스가 다가가면 살랑살랑 흔들림 (Web Animations → 기존 움직임과 겹쳐서 동작)
// =========================================================
(function () {
  const SEL = ".shape";
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;
  const busy = new WeakSet();
  let shapes = [];
  const refresh = () => { shapes = Array.from(document.querySelectorAll(SEL)); };
  refresh();
  window.addEventListener("load", refresh);
  let ticking = false, mx = 0, my = 0;
  document.addEventListener("mousemove", (e) => {
    mx = e.clientX; my = e.clientY;
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
      const near = rem * 6;
      for (const s of shapes) {
        if (busy.has(s)) continue;
        const r = s.getBoundingClientRect();
        if (!r.width || r.bottom < -100 || r.top > innerHeight + 100) continue;
        const d = Math.hypot(mx - (r.left + r.width / 2), my - (r.top + r.height / 2));
        if (d < near + Math.max(r.width, r.height) / 2) {
          busy.add(s);
          const a = s.animate(
            [
              { translate: "0 0", rotate: "0deg" },
              { translate: `${-0.45 * rem / 16 * 1}rem 0.25rem`, rotate: "-9deg", offset: 0.2 },
              { translate: "0.4rem -0.3rem", rotate: "7deg", offset: 0.45 },
              { translate: "-0.25rem 0.15rem", rotate: "-4deg", offset: 0.7 },
              { translate: "0 0", rotate: "0deg" },
            ],
            { duration: 1500, easing: "ease-in-out" }
          );
          a.onfinish = a.oncancel = () => busy.delete(s);
        }
      }
    });
  }, { passive: true });
})();

// =========================================================
// 사이트 전체: 마우스 클릭마다 흰색 파티클 (메인 페이지와 동일)
// =========================================================
function spawnSparks(container, cx, cy) {
  for (let i = 0; i < 16; i++) {
    const p = document.createElement("span");
    p.className = "spark";
    const ang = (Math.PI * 2 * i) / 16 + Math.random() * 0.4;
    const dist = 30 + Math.random() * 50;
    p.style.left = `${cx}px`;
    p.style.top = `${cy}px`;
    p.style.setProperty("--dx", `${Math.cos(ang) * dist}px`);
    p.style.setProperty("--dy", `${Math.sin(ang) * dist}px`);
    p.style.width = p.style.height = `${0.5 + Math.random() * 0.5}rem`;
    p.style.setProperty("--rot", `${(Math.random() - 0.5) * 240}deg`);
    container.appendChild(p);
    setTimeout(() => p.remove(), 900);
  }
}
(function initClickSparks() {
  const layer = document.createElement("div");
  layer.id = "sparkLayer";
  document.body.appendChild(layer);
  let down = null;
  window.addEventListener("pointerdown", (e) => { down = { x: e.clientX, y: e.clientY }; }, true);
  window.addEventListener("click", (e) => {
    if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) return;
    spawnSparks(layer, e.clientX, e.clientY);
  }, true);
})();


// =========================================================
// 03 ARCHITECTURE: 배경 투명 3D 분해도 (허니비 OBJ를 캔버스로 직접 렌더링)
//  - 드래그: 회전 / 더블클릭: 처음 각도 / 부품 호버·클릭 ↔ 오른쪽 설명 박스가 서로 반응
// =========================================================
(function () {
  const canvas = document.getElementById("archCanvas");
  if (!canvas || !window.HONEYBEE_OBJ_TEXT) return;
  const ctx = canvas.getContext("2d");
  const items = Array.from(document.querySelectorAll(".point-item[data-part]"));

  // --- OBJ 파싱 ---
  const V = [], parts = {}; let cur = null;
  window.HONEYBEE_OBJ_TEXT.split("\n").forEach((line) => {
    const p = line.trim().split(/\s+/);
    if (p[0] === "o") { cur = p[1]; parts[cur] = []; }
    else if (p[0] === "v") V.push([+p[1], +p[2], +p[3]]);
    else if (p[0] === "f" && cur) parts[cur].push(p.slice(1, 4).map((x) => parseInt(x, 10) - 1));
  });

  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const COL = { wing: "#fbfaf6", objet: "#efeee9", module: "#9fb7bd", plate: "#6f858b" };
  const SPECIAL = { Eye: "#55554d", Eye_Inner: "#8d8d84", Body_Speaker: "#3d3d38", Body_Peg_L: "#3d3d38", Body_Peg_R: "#3d3d38", Body_Hanger: "#3d3d38" };
  
  const OFF = { wing: 0, objet: 0, module: 0, plate: 0 };
  const REL = { wing: 0.15, objet: 0, module: 0, plate: 0 };
  function layerOf(n) {
    if (n === "Wing_Front") return "wing";
    if (n === "Body_Module" || n === "Body_Speaker") return "module";
    if (n.indexOf("Body_") === 0) return "plate";
    return "objet";
  }
  const GROUP = { wing: 1, objet: 1, module: 2, plate: 3 };

  // 보는 각도 (HOME과 공유)
  const VIEW_YAW = -52 * Math.PI / 180, VIEW_PITCH = -34 * Math.PI / 180;
  // 화면에서 보이는 부품 사이 "눈에 보이는 간격"이 서로 같아지도록 오프셋 계산 (실제 z 간격은 달라도 됨)
  (function () {
    const G = -0.02;   // 화면상 간격 (모델 단위)
    const sy = Math.sin(VIEW_YAW), cy = Math.cos(VIEW_YAW), sp = Math.sin(VIEW_PITCH);
    const vx = sy, vy = cy * sp, m = Math.hypot(vx, vy), ux = vx / m, uy = vy / m;   // 모델 z축이 화면에서 향하는 방향
    const REL0 = { wing: 0.15, objet: 0, module: 0, plate: 0 };
    const cp = Math.cos(VIEW_PITCH), D = 7;
    // 원근까지 포함해 실제로 화면에 투영한 뒤, 부품 사이 "보이는 간격"을 반복 보정으로 일정하게 맞춘다
    const bounds = (T) => {
      const I = { 1: [1e9, -1e9], 2: [1e9, -1e9], 3: [1e9, -1e9] };
      Object.keys(parts).forEach((name) => {
        const L = layerOf(name), g = GROUP[L];
        parts[name].forEach((f) => f.forEach((i) => {
          const x = V[i][0], y = V[i][1], z = V[i][2] + REL0[L] + T[g];
          const xa = x * cy + z * sy, za = -x * sy + z * cy;
          const yb = y * cp - za * sp, zb = y * sp + za * cp, k = D / (D - zb);
          const s = xa * k * ux + (-yb * k) * uy;
          I[g][0] = Math.min(I[g][0], s); I[g][1] = Math.max(I[g][1], s);
        }));
      });
      return I;
    };
    const T = { 1: 1.2, 2: 0, 3: -1.2 };
    for (let n = 0; n < 40; n++) {
      const I = bounds(T);
      T[1] += (G - (I[1][0] - I[2][1])) / m * 0.7;
      T[3] -= (G - (I[2][0] - I[3][1])) / m * 0.7;
    }
    Object.keys(OFF).forEach((L) => { OFF[L] = T[GROUP[L]] + REL[L]; });
  })();

  // --- 삼각형 만들기 (분해 오프셋 적용) ---
  const tris = [];
  let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  Object.keys(parts).forEach((name) => {
    const L = layerOf(name), g = GROUP[L], base = hex(SPECIAL[name] || COL[L]);
    parts[name].forEach((f) => {
      const P = f.map((i) => [V[i][0], V[i][1], V[i][2] + OFF[L]]);
      const a = [P[1][0] - P[0][0], P[1][1] - P[0][1], P[1][2] - P[0][2]];
      const b = [P[2][0] - P[0][0], P[2][1] - P[0][1], P[2][2] - P[0][2]];
      let n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      const ln = Math.hypot(n[0], n[1], n[2]); if (ln < 1e-12) return;
      n = n.map((v) => v / ln);
      P.forEach((q) => { for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], q[k]); mx[k] = Math.max(mx[k], q[k]); } });
      tris.push({ P, n, g, base });
    });
  });
  const C = [0, 1, 2].map((k) => (mn[k] + mx[k]) / 2);
  const RADIUS = Math.hypot(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]) / 2;

  // --- 상태 ---
  const HOME = { yaw: VIEW_YAW, pitch: VIEW_PITCH };
  let yaw = HOME.yaw, pitch = HOME.pitch;
  let hoverG = 0, activeG = 0, hoverFromItem = 0;
  let W = 0, H = 0, dpr = 1, dirty = true, drawn = [], badges = [];
  const BG = hex("#e1e8cf"), TINT = hex("#fbe28a");
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const css = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a == null ? 1 : a})`;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    dirty = true;
  }
  if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas); else window.addEventListener("resize", resize);
  resize();

  const focusG = () => hoverG || hoverFromItem || activeG;

  // 처음 각도 기준으로 분해도 전체가 캔버스에 꽉 차되 잘리지 않도록 크기·위치를 한 번 계산(드래그해도 고정)
  let fit = null;
  function computeFit() {
    const D = 7, c1 = Math.cos(HOME.yaw), s1 = Math.sin(HOME.yaw), cp = Math.cos(HOME.pitch), sp = Math.sin(HOME.pitch);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    tris.forEach((t) => t.P.forEach((p) => {
      const x = p[0] - C[0], y = p[1] - C[1], z = p[2] - C[2];
      const xa = x * c1 + z * s1, za = -x * s1 + z * c1;
      const yb = y * cp - za * sp, zb = y * sp + za * cp;
      const k = D / (D - zb), px = xa * k, py = -yb * k;
      x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
    }));
    const r = Math.max(13, W * 0.034), padB = r * 3.4, padT = W * 0.02, padX = W * 0.03;
    const S = 0.78 * Math.min((W - padX * 2) / (x1 - x0), (H - padB - padT) / (y1 - y0));   // 전체 크기를 줄임
    return { W, H, S, cx: W / 2 - ((x0 + x1) / 2) * S, cy: padT + (H - padB - padT) / 2 - ((y0 + y1) / 2) * S };
  }

  function render() {
    dirty = false;
    if (!W) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const cy_ = Math.cos(yaw), sy_ = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const D = 7;
    if (!fit || fit.W !== W || fit.H !== H) fit = computeFit();
    const S = fit.S, cx = fit.cx, cy = fit.cy;
    const rot = (p) => {   // 이동 → yaw(Y축) → pitch(X축)
      const x = p[0] - C[0], y = p[1] - C[1], z = p[2] - C[2];
      const x1 = x * cy_ + z * sy_, z1 = -x * sy_ + z * cy_;
      return [x1, y * cp - z1 * sp, y * sp + z1 * cp];
    };
    const list = tris.map((t) => {
      const q = t.P.map(rot);
      const nx = t.n[0] * cy_ + t.n[2] * sy_, nz1 = -t.n[0] * sy_ + t.n[2] * cy_;
      const n2 = [nx, t.n[1] * cp - nz1 * sp, t.n[1] * sp + nz1 * cp];
      const pts = q.map((v) => { const k = D / (D - v[2]); return [cx + v[0] * k * S, cy - v[1] * k * S]; });
      return { t, pts, z: (q[0][2] + q[1][2] + q[2][2]) / 3, n2 };
    }).sort((a, b) => a.z - b.z);

    const fg = focusG();
    drawn = [];
    const box = { 1: [1e9, 1e9, -1e9, -1e9], 2: [1e9, 1e9, -1e9, -1e9], 3: [1e9, 1e9, -1e9, -1e9] };
    ctx.lineJoin = "round"; ctx.lineWidth = 0.6;
    list.forEach((o) => {
      const t = o.t;
      const sh = 0.8 + 0.2 * Math.abs(o.n2[0] * -0.4 + o.n2[1] * 0.6 + o.n2[2] * 0.7) / 0.95;
      let col = t.base.map((v) => v * Math.min(1, sh));
      let edge = t.base.map((v) => v * 0.55);
      if (fg) {
        if (t.g === fg) { col = mix(col, TINT, 0.3); edge = [38, 38, 34]; }
        else { col = mix(col, BG, 0.66); edge = mix(edge, BG, 0.66); }
      }
      ctx.beginPath();
      ctx.moveTo(o.pts[0][0], o.pts[0][1]); ctx.lineTo(o.pts[1][0], o.pts[1][1]); ctx.lineTo(o.pts[2][0], o.pts[2][1]); ctx.closePath();
      ctx.fillStyle = css(col); ctx.fill();
      ctx.strokeStyle = css(edge, t.g === fg ? 0.55 : 0.3); ctx.stroke();
      drawn.push(o);
      const b = box[t.g];
      o.pts.forEach((p) => { b[0] = Math.min(b[0], p[0]); b[1] = Math.min(b[1], p[1]); b[2] = Math.max(b[2], p[0]); b[3] = Math.max(b[3], p[1]); });
    });

    // 번호 배지 (부품 아래쪽)
    const r = Math.max(13, W * 0.034);
    badges = [];
    [1, 2, 3].forEach((g) => {
      const b = box[g];
      let bx = g === 1 ? b[0] + (b[2] - b[0]) * 0.32 : (b[0] + b[2]) / 2;
      let by = b[3] + r * 1.7;
      bx = Math.max(r + 2, Math.min(W - r - 2, bx)); by = Math.min(H - r - 2, by);
      badges.push({ g, x: bx, y: by, r });
      const on = fg === g;
      ctx.strokeStyle = "#262622"; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(bx, by - r); ctx.lineTo(bx, Math.min(b[3], by - r) + 0); ctx.stroke();
      ctx.beginPath(); ctx.arc(bx, by, on ? r * 1.12 : r, 0, Math.PI * 2);
      ctx.fillStyle = on ? "#fbe28a" : "#262622"; ctx.fill();
      if (on) { ctx.lineWidth = 2; ctx.strokeStyle = "#262622"; ctx.stroke(); }
      ctx.fillStyle = on ? "#262622" : "#fff";
      ctx.font = `800 ${r * 1.0}px SoyoMaple, sans-serif`;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(String(g), bx, by + 1);
    });
  }

  function hit(px, py) {
    for (const b of badges) if (Math.hypot(px - b.x, py - b.y) <= b.r * 1.15) return b.g;
    for (let i = drawn.length - 1; i >= 0; i--) {
      const p = drawn[i].pts;
      const d = (p[1][1] - p[2][1]) * (p[0][0] - p[2][0]) + (p[2][0] - p[1][0]) * (p[0][1] - p[2][1]);
      if (Math.abs(d) < 1e-9) continue;
      const a = ((p[1][1] - p[2][1]) * (px - p[2][0]) + (p[2][0] - p[1][0]) * (py - p[2][1])) / d;
      const b = ((p[2][1] - p[0][1]) * (px - p[2][0]) + (p[0][0] - p[2][0]) * (py - p[2][1])) / d;
      if (a >= -0.02 && b >= -0.02 && 1 - a - b >= -0.02) return drawn[i].t.g;
    }
    return 0;
  }

  // --- 텍스트 박스 ↔ 부품 동기화 ---
  function sync() {
    const fg = focusG();
    items.forEach((el) => {
      const g = +el.dataset.part;
      el.classList.toggle("is-hover", fg === g && !activeG || (fg === g && hoverG === g) || hoverFromItem === g);
      el.classList.toggle("is-active", activeG === g);
    });
    dirty = true;
  }
  function toggleActive(g) { activeG = activeG === g ? 0 : g; sync(); }
  items.forEach((el) => {
    const g = +el.dataset.part;
    el.addEventListener("pointerenter", () => { hoverFromItem = g; sync(); });
    el.addEventListener("pointerleave", () => { hoverFromItem = 0; sync(); });
    el.addEventListener("focus", () => { hoverFromItem = g; sync(); });
    el.addEventListener("blur", () => { hoverFromItem = 0; sync(); });
    el.addEventListener("click", () => toggleActive(g));
    el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggleActive(g); } });
  });

  // --- 드래그 회전 / 호버 / 클릭 ---
  let drag = null;
  const local = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  canvas.addEventListener("pointerdown", (e) => {
    drag = { x: e.clientX, y: e.clientY, moved: 0, id: e.pointerId };
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    canvas.style.cursor = "grabbing";
  });
  canvas.addEventListener("pointermove", (e) => {
    if (drag) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      drag.moved += Math.abs(dx) + Math.abs(dy);
      drag.x = e.clientX; drag.y = e.clientY;
      if (drag.moved > 5) {
        yaw += dx * 0.01;
        if (e.pointerType !== "touch") pitch = Math.max(-1.3, Math.min(1.3, pitch + dy * 0.008));
        dirty = true;
      }
      return;
    }
    const [x, y] = local(e), g = hit(x, y);
    if (g !== hoverG) { hoverG = g; sync(); }
    canvas.style.cursor = g ? "pointer" : "grab";
  });
  const end = (e) => {
    if (!drag) return;
    const wasClick = drag.moved <= 5;
    drag = null;
    try { canvas.releasePointerCapture(e.pointerId); } catch (_) {}
    if (wasClick) {
      const [x, y] = local(e), g = hit(x, y);
      if (g) toggleActive(g); else if (activeG) { activeG = 0; sync(); }
      hoverG = g; sync();
    }
    canvas.style.cursor = hoverG ? "pointer" : "grab";
  };
  canvas.addEventListener("pointerup", end);
  canvas.addEventListener("pointercancel", () => { drag = null; canvas.style.cursor = "grab"; });
  canvas.addEventListener("pointerleave", () => { if (!drag && hoverG) { hoverG = 0; sync(); } });
  canvas.addEventListener("dblclick", () => { yaw = HOME.yaw; pitch = HOME.pitch; dirty = true; });

  (function loop() { if (dirty) render(); requestAnimationFrame(loop); })();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { dirty = true; });
})();
