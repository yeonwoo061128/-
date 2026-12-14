/* SAFORM 메인 히어로: 벌 오브제(좌우 ±75° 회전) + 유해공기 계기판 + 클릭 연기 */
(function () {
  const card = document.getElementById("heroCard");
  const sc = document.getElementById("heroScene");
  const gc = document.getElementById("heroGauge");
  const smc = document.getElementById("heroSmoke");
  if (!card || !sc || !gc || !smc || !window.HONEYBEE_OBJ_TEXT) return;
  const sctx = sc.getContext("2d"), gctx = gc.getContext("2d"), mctx = smc.getContext("2d");
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const css = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a == null ? 1 : a})`;
  const LAMP = hex("#ebeae6"), YELLOW = hex("#fbe28a"), RED = hex("#f52a1f");

  // ---------- 상태 ----------
  let level = 0, shown = 0;           // 0~100
  const T1 = 40, T2 = 75;
  const levelColor = (v) => v < T1 ? LAMP : v < T2 ? YELLOW : RED;
  function smoothColor(v) {           // 경계에서 부드럽게 전환
    if (v < T1 - 4) return LAMP;
    if (v < T1) return mix(LAMP, YELLOW, (v - (T1 - 4)) / 4);
    if (v < T2 - 4) return YELLOW;
    if (v < T2) return mix(YELLOW, RED, (v - (T2 - 4)) / 4);
    return RED;
  }

  // ---------- OBJ ----------
  const V = [], parts = {}; let cur = null;
  window.HONEYBEE_OBJ_TEXT.split("\n").forEach((line) => {
    const p = line.trim().split(/\s+/);
    if (p[0] === "o") { cur = p[1]; parts[cur] = []; }
    else if (p[0] === "v") V.push([+p[1], +p[2], +p[3]]);
    else if (p[0] === "f" && cur) parts[cur].push(p.slice(1, 4).map((x) => parseInt(x, 10) - 1));
  });
  const SPECIAL = { Body_Speaker: "#3d3d38", Body_Peg_L: "#3d3d38", Body_Peg_R: "#3d3d38", Body_Hanger: "#3d3d38", Body_Plate: "#c9c8c2", Body_Module: "#b9c4c6" };
  const GLOW = { Abdomen_Base: 1, Abdomen_Tail: 1 };       // 조명이 켜지는 부분
  const tris = [];
  let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  Object.keys(parts).forEach((name) => {
    const base = hex(SPECIAL[name] || "#ebeae6");
    const glow = name.indexOf("Abdomen") === 0 || name === "Wing_Front" || name === "Wing_Back";
    parts[name].forEach((f) => {
      const P = f.map((i) => V[i]);
      const a = [P[1][0] - P[0][0], P[1][1] - P[0][1], P[1][2] - P[0][2]];
      const b = [P[2][0] - P[0][0], P[2][1] - P[0][1], P[2][2] - P[0][2]];
      let n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      const ln = Math.hypot(n[0], n[1], n[2]); if (ln < 1e-12) return;
      n = n.map((v) => v / ln);
      P.forEach((q) => { for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], q[k]); mx[k] = Math.max(mx[k], q[k]); } });
      tris.push({ P, n, base, glow, dark: !!SPECIAL[name] && name.indexOf("Body_") === 0 && name !== "Body_Plate" && name !== "Body_Module" });
    });
  });
  const C = [0, 1, 2].map((k) => (mn[k] + mx[k]) / 2);
  const RADIUS = Math.hypot(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]) / 2;

  // ---------- 회전 (정면 기준 ±75°) ----------
  const MAXYAW = 75 * Math.PI / 180;
  const MOUSE_RANGE = 34 * Math.PI / 180;     // 마우스로 움직이는 범위(좌우 끝 기준)
  const FRONT = window.HERO_FRONT_YAW || 0;   // 모델의 정면 yaw 보정
  let yawOff = 0, pitch = -0.08, yawTarget = 0;
  const clampYaw = (v) => Math.max(-MAXYAW, Math.min(MAXYAW, v));

  let W = 0, H = 0, dpr = 1;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    W = card.clientWidth; H = card.clientHeight;
    [sc, smc].forEach((c) => { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); });
    const gw = gc.clientWidth, gh = gc.clientHeight;
    gc.width = Math.round(gw * dpr); gc.height = Math.round(gh * dpr);
  }
  if (window.ResizeObserver) new ResizeObserver(resize).observe(card); else addEventListener("resize", resize);
  resize();

  // ---------- 배경: 채도 낮은 가정집 (1점 투시) ----------
  function drawRoom(ctx, W, H, px) {
    // px: 시점 이동(-1~1) → 약한 시차
    const vx = W * (0.5 + px * 0.03), vy = H * 0.5;
    const bw = W * 0.5, bh = H * 0.52;                 // 뒷벽 크기
    const L = vx - bw / 2, R = vx + bw / 2, T = vy - bh * 0.56, B = vy + bh * 0.44;
    const poly = (pts, fill) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); };
    ctx.fillStyle = "#dbe5e6"; ctx.fillRect(0, 0, W, H);
    poly([[0, 0], [W, 0], [R, T], [L, T]], "#e9efee");          // 천장
    poly([[0, H], [W, H], [R, B], [L, B]], "#c7d3cc");          // 바닥
    poly([[0, 0], [L, T], [L, B], [0, H]], "#d3dfdf");          // 왼쪽 벽
    poly([[W, 0], [R, T], [R, B], [W, H]], "#d8e3e2");          // 오른쪽 벽
    poly([[L, T], [R, T], [R, B], [L, B]], "#e4ebe6");          // 뒷벽
    // 바닥 판재 선
    ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 1;
    for (let i = -6; i <= 6; i++) {
      const bx = vx + i * bw / 6, ex = vx + i * W / 6 * 1.0;
      ctx.beginPath(); ctx.moveTo(bx, B); ctx.lineTo(vx + (ex - vx) * 1.9, H); ctx.stroke();
    }
    // 걸레받이
    poly([[L, B - bh * 0.035], [R, B - bh * 0.035], [R, B], [L, B]], "#f1f2ec");
    // 창문(뒷벽 왼쪽)
    const wx = L + bw * 0.1, wy = T + bh * 0.14, ww = bw * 0.26, wh = bh * 0.46;
    poly([[wx - 5, wy - 5], [wx + ww + 5, wy - 5], [wx + ww + 5, wy + wh + 5], [wx - 5, wy + wh + 5]], "#f3f4ee");
    const g = ctx.createLinearGradient(0, wy, 0, wy + wh); g.addColorStop(0, "#eef4f3"); g.addColorStop(1, "#d6e4e5");
    ctx.fillStyle = g; ctx.fillRect(wx, wy, ww, wh);
    ctx.fillStyle = "#f3f4ee"; ctx.fillRect(wx + ww / 2 - 2, wy, 4, wh); ctx.fillRect(wx, wy + wh * 0.5 - 2, ww, 4);
    // 액자(뒷벽 오른쪽)
    const fx = L + bw * 0.68, fy = T + bh * 0.16, fw = bw * 0.2, fh = bh * 0.3;
    poly([[fx, fy], [fx + fw, fy], [fx + fw, fy + fh], [fx, fy + fh]], "#f3f4ee");
    ctx.fillStyle = "#cdd9c0"; ctx.fillRect(fx + fw * 0.1, fy + fh * 0.1, fw * 0.8, fh * 0.8);
    ctx.fillStyle = "#bccdd0"; ctx.beginPath(); ctx.arc(fx + fw * 0.5, fy + fh * 0.5, fw * 0.22, 0, 7); ctx.fill();
    // 소파(왼쪽 바닥)
    const sx = L - bw * 0.1, sy = B - bh * 0.02, sw = bw * 0.5, sh = bh * 0.32;
    ctx.fillStyle = "#c3d0cf"; rr(ctx, sx, sy - sh, sw, sh, 14); ctx.fill();
    ctx.fillStyle = "#cfdad8"; rr(ctx, sx - 10, sy - sh * 0.5, sw + 20, sh * 0.55, 12); ctx.fill();
    ctx.fillStyle = "#d9e3dd"; rr(ctx, sx + sw * 0.08, sy - sh * 0.95, sw * 0.38, sh * 0.5, 10); ctx.fill();
    // 협탁 + 화분(오른쪽)
    const tx = R - bw * 0.02, ty = B - bh * 0.02;
    ctx.fillStyle = "#d3dccf"; rr(ctx, tx, ty - bh * 0.2, bw * 0.16, bh * 0.2, 6); ctx.fill();
    ctx.fillStyle = "#c9d6ab"; ctx.beginPath(); ctx.ellipse(tx + bw * 0.08, ty - bh * 0.3, bw * 0.05, bh * 0.1, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#bccdd0"; ctx.beginPath(); ctx.ellipse(tx + bw * 0.05, ty - bh * 0.27, bw * 0.03, bh * 0.07, -0.4, 0, 7); ctx.fill();
    ctx.fillStyle = "#e6e9e1"; rr(ctx, tx + bw * 0.045, ty - bh * 0.215, bw * 0.07, bh * 0.05, 5); ctx.fill();
    // 가장자리 연한 빛
    const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.95);
    v.addColorStop(0, "rgba(250,248,241,0)"); v.addColorStop(1, "rgba(250,248,241,.28)");
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
    // 뒷벽에 얇은 "존재감 연한" 안개막
    ctx.fillStyle = "rgba(250,248,241,.18)"; ctx.fillRect(0, 0, W, H);
  }
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  // ---------- 벌 렌더 ----------
  let drawnTris = [];
  function hitBee(px, py) {
    for (let i = drawnTris.length - 1; i >= 0; i--) {
      const p = drawnTris[i].pts;
      const d = (p[1][1] - p[2][1]) * (p[0][0] - p[2][0]) + (p[2][0] - p[1][0]) * (p[0][1] - p[2][1]);
      if (Math.abs(d) < 1e-9) continue;
      const a = ((p[1][1] - p[2][1]) * (px - p[2][0]) + (p[2][0] - p[1][0]) * (py - p[2][1])) / d;
      const b = ((p[2][1] - p[0][1]) * (px - p[2][0]) + (p[0][0] - p[2][0]) * (py - p[2][1])) / d;
      if (a >= 0 && b >= 0 && 1 - a - b >= 0) return true;
    }
    return false;
  }
  function drawBee(ctx, glowCol, glowAmt, tintAmt) {
    const yaw = FRONT + yawOff;
    const cy_ = Math.cos(yaw), sy_ = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const D = 7, S = Math.min(W * 0.55, H) * 0.5 / (RADIUS * 0.8) * 0.92;
    const cx = W * 0.62, cy = H * 0.5;
    const rot = (p) => {
      const x = p[0] - C[0], y = p[1] - C[1], z = p[2] - C[2];
      const x1 = x * cy_ + z * sy_, z1 = -x * sy_ + z * cy_;
      return [x1, y * cp - z1 * sp, y * sp + z1 * cp];
    };
    // 그림자
    ctx.fillStyle = "rgba(60,80,76,.12)";
    ctx.beginPath(); ctx.ellipse(cx, H * 0.88, S * RADIUS * 0.55, S * RADIUS * 0.06, 0, 0, 7); ctx.fill();
    // 조명처럼 빛나는 오브제: 방을 살짝 어둡게 해 빛이 보이게 하고, 오브제 주변에 후광
    const pulse = 0.5 + 0.5 * Math.sin(performance.now() / 700);
    ctx.fillStyle = "rgba(48,66,66,0.16)"; ctx.fillRect(0, 0, W, H);
    const gr = S * RADIUS * (1.9 + 0.12 * pulse);
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, gr);
    const ga = 0.75 + 0.2 * pulse;
    g.addColorStop(0, css(glowCol, ga)); g.addColorStop(0.35, css(glowCol, ga * 0.5)); g.addColorStop(1, css(glowCol, 0));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const list = tris.map((t) => {
      const q = t.P.map(rot);
      const nx = t.n[0] * cy_ + t.n[2] * sy_, nz1 = -t.n[0] * sy_ + t.n[2] * cy_;
      const n2 = [nx, t.n[1] * cp - nz1 * sp, t.n[1] * sp + nz1 * cp];
      const pts = q.map((v) => { const k = D / (D - v[2]); return [cx + v[0] * k * S, cy - v[1] * k * S]; });
      return { t, pts, z: (q[0][2] + q[1][2] + q[2][2]) / 3, n2 };
    }).sort((a, b) => a.z - b.z);
    drawnTris = list;
    ctx.lineJoin = "round"; ctx.lineWidth = 0.6;
    list.forEach((o) => {
      const t = o.t;
      const sh = 0.82 + 0.18 * Math.abs(o.n2[0] * -0.4 + o.n2[1] * 0.6 + o.n2[2] * 0.7) / 0.95;
      let col = t.base.map((v) => v * Math.min(1, sh));
      col = mix(col, glowCol, t.dark ? tintAmt * 0.7 : tintAmt);
      ctx.beginPath();
      ctx.moveTo(o.pts[0][0], o.pts[0][1]); ctx.lineTo(o.pts[1][0], o.pts[1][1]); ctx.lineTo(o.pts[2][0], o.pts[2][1]); ctx.closePath();
      ctx.fillStyle = css(col); ctx.fill();
      ctx.strokeStyle = css(col.map((v) => v * 0.7), 0.35); ctx.stroke();
    });
    // 발광 번짐
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    const bl = ctx.createRadialGradient(cx, cy, 0, cx, cy, S * RADIUS * 1.1);
    bl.addColorStop(0, css(glowCol, 0.14 + 0.06 * pulse)); bl.addColorStop(1, css(glowCol, 0));
    ctx.fillStyle = bl; ctx.fillRect(0, 0, W, H); ctx.restore();
  }

  // ---------- 계기판 (배경 없이 게이지바만) ----------
  function drawGauge(v, col) {
    const ctx = gctx, w = gc.width / dpr, h = gc.height / dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const INK = "38,38,34";
    const cx = w / 2, cy = h * 0.62, R = w * 0.42, lw = w * 0.06;
    const ang = (val) => Math.PI + (val / 100) * Math.PI;
    ctx.lineCap = "round";
    ctx.strokeStyle = `rgba(${INK},.11)`; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI, 2 * Math.PI); ctx.stroke();
    if (v > 0.5) {
      ctx.strokeStyle = `rgba(${INK},.42)`; ctx.lineWidth = lw + 3;           // 흰색일 때도 보이도록 얇은 윤곽
      ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI, ang(v)); ctx.stroke();
      ctx.strokeStyle = css(col); ctx.lineWidth = lw;
      ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI, ang(v)); ctx.stroke();
    }
    for (let i = 0; i <= 20; i++) {
      const a = ang(i * 5), big = i % 5 === 0, r1 = R - lw * 1.2, r2 = r1 - (big ? lw * 0.95 : lw * 0.45);
      ctx.strokeStyle = `rgba(${INK},${big ? .6 : .28})`; ctx.lineWidth = big ? 1.8 : 1.2; ctx.lineCap = "butt";
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2); ctx.stroke();
    }
    ctx.fillStyle = `rgba(${INK},.7)`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = `700 ${w * 0.05}px SoyoMaple, sans-serif`;
    [25, 50, 75].forEach((n) => { const a = ang(n), r = R - lw * 3.2; ctx.fillText(String(n), cx + Math.cos(a) * r, cy + Math.sin(a) * r); });
    // 바늘
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang(v));
    const nl = R - lw * 1.6;
    ctx.beginPath(); ctx.moveTo(nl, 0); ctx.lineTo(0, -w * 0.014); ctx.lineTo(-w * 0.05, 0); ctx.lineTo(0, w * 0.014); ctx.closePath();
    ctx.fillStyle = css(col); ctx.fill(); ctx.strokeStyle = `rgba(${INK},.55)`; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.restore();
    ctx.fillStyle = css(col); ctx.strokeStyle = `rgba(${INK},.55)`; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(cx, cy, w * 0.032, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = `rgb(${INK})`; ctx.beginPath(); ctx.arc(cx, cy, w * 0.012, 0, 7); ctx.fill();
    // 수치 + 상태
    ctx.textBaseline = "alphabetic"; ctx.fillStyle = `rgb(${INK})`;
    ctx.font = `800 ${w * 0.2}px SoyoMaple, sans-serif`;
    ctx.fillText(String(Math.round(v)), cx, h * 0.97);
  }
  function statusText(v) { return v < T1 ? "쾌적해요" : v < T2 ? "주의가 필요해요" : "위험해요! 환기하세요"; }

  // ---------- 연기 (참고 코드: 회색 방사형 그라디언트 + 세로로 늘어난 입자, 위로 흔들리며 상승) ----------
  const puffs = [];
  function spawnSmoke(x, y, n) {
    const k = Math.max(0.7, W / 1440);
    for (let j = 0; j < (n || 30); j++) {
      const ang = Math.random() * Math.PI * 2, burst = (1.5 + Math.random() * 3.2) * k;
      puffs.push({
        x: x + (Math.random() - 0.5) * 30 * k, y: y + (Math.random() - 0.5) * 20 * k,
        vx: Math.cos(ang) * burst, vy: Math.sin(ang) * burst * 0.55,
        size: (22 + Math.random() * 40) * k, grow: (0.05 + Math.random() * 0.07) * k,
        speed: (0.35 + Math.random() * 0.8) * k, alpha: 0.07 + Math.random() * 0.09,
        phase: Math.random() * Math.PI * 2, t: -Math.random() * 0.15, dur: 2.4 + Math.random() * 1.6
      });
    }
  }
  function drawSmoke(dt) {
    const ctx = mctx, f = dt * 60;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    for (let i = puffs.length - 1; i >= 0; i--) {
      const p = puffs[i];
      p.t += dt;
      if (p.t >= p.dur) { puffs.splice(i, 1); continue; }
      if (p.t < 0) continue;
      const life = p.t / p.dur;
      const damp = Math.pow(0.93, f);
      p.vx *= damp; p.vy *= damp;                                   // 퍼지는 힘은 금세 줄고
      p.x += p.vx * f + Math.sin(life * 5 + p.phase) * 0.6 * f;     // 좌우로 일렁이며
      p.y += p.vy * f - p.speed * f * (0.4 + life);                 // 위로 피어오름
      p.size += p.grow * f;
      const env = Math.min(1, life * 10) * Math.pow(1 - life, 1.1), al = p.alpha * env;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.scale(1.1, 1.8);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, p.size);
      g.addColorStop(0, `rgba(214,190,158,${al})`);
      g.addColorStop(0.5, `rgba(190,160,124,${al * 0.5})`);
      g.addColorStop(1, "rgba(170,140,106,0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, p.size, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  // ---------- 입력: 클릭 = 연기, 마우스 좌우 이동 = 회전 ----------
  let lastClick = 0;
  const local = (e) => { const r = card.getBoundingClientRect(); return [(e.clientX - r.left) * (W / r.width), (e.clientY - r.top) * (H / r.height)]; };
  card.addEventListener("pointerdown", (e) => {
    const [x, y] = local(e);
    if (hitBee(x, y) && typeof playTokTok === "function") playTokTok();   // 제품·옵션의 3D 오브제와 같은 소리
    spawnSmoke(x, y);
    level = Math.min(100, level + 9);
    lastClick = performance.now();
  });
  let lastDrag = null;
  card.addEventListener("pointerup", () => { lastDrag = null; });
  card.addEventListener("pointercancel", () => { lastDrag = null; });
  card.addEventListener("pointerleave", () => { lastDrag = null; });
  card.addEventListener("pointermove", (e) => {
    if (e.buttons & 1) {                                   // 드래그하는 동안 지나간 자리마다 연기
      const [x, y] = local(e);
      if (!lastDrag) lastDrag = [x, y];
      if (Math.hypot(x - lastDrag[0], y - lastDrag[1]) > Math.max(28, W * 0.022)) {
        spawnSmoke(x, y, 9);
        level = Math.min(100, level + 2.5);
        lastClick = performance.now();
        lastDrag = [x, y];
      }
    }
    const r = card.getBoundingClientRect();
    const k = (e.clientX - r.left) / r.width * 2 - 1;      // -1(왼쪽 끝) ~ 1(오른쪽 끝)
    yawTarget = clampYaw(k * MOUSE_RANGE);
  });

  const statEl = document.getElementById("heroStatus");
  const vent = document.getElementById("heroVent");
  if (vent) {
    vent.addEventListener("pointerdown", (e) => e.stopPropagation());
    vent.addEventListener("pointermove", (e) => e.stopPropagation());
    vent.addEventListener("click", () => { level = 0; lastClick = 0; });
  }
  // ---------- 루프 ----------
  let prev = performance.now(), visible = true;
  if (window.IntersectionObserver) new IntersectionObserver((en) => { visible = en[0].isIntersecting; }).observe(card);
  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible) { prev = now; return; }
    const dt = Math.min(0.1, (now - prev) / 1000); prev = now;
    if (now - lastClick > 700) level = Math.max(0, level - 9 * dt);      // 천천히 내려감(환기)
    shown += (level - shown) * Math.min(1, dt * 5);
    yawOff += (yawTarget - yawOff) * Math.min(1, dt * 10);
    const col = smoothColor(shown);
    const glowAmt = Math.min(1, 0.15 + shown / 60);
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sctx.fillStyle = "#faf8f1"; sctx.fillRect(0, 0, W, H);
    sctx.globalAlpha = 0.5; drawRoom(sctx, W, H, yawOff / MAXYAW); sctx.globalAlpha = 1;
    // 쌓인 연기 안개: 게이지가 높을수록 장면이 뿌옇고 따뜻하게
    drawBee(sctx, col, glowAmt, Math.min(1, shown / 10) * 0.9);
    const haze = Math.min(0.55, shown / 100 * 0.6);
    if (haze > 0.01) { sctx.fillStyle = `rgba(245,245,240,${haze * 0.55})`; sctx.fillRect(0, 0, W, H); }
    if (shown >= T2) { sctx.fillStyle = `rgba(245,42,31,${Math.min(0.12, (shown - T2) / 25 * 0.12)})`; sctx.fillRect(0, 0, W, H); }
    drawGauge(shown, col);
    if (statEl) { const t = statusText(shown); if (statEl.textContent !== t) statEl.textContent = t; statEl.parentNode.style.setProperty("--dot", css(col)); }
    drawSmoke(dt);
  }
  requestAnimationFrame(frame);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => {});

  // 테스트/디버그용
  window.__hero = { setLevel: (v) => { level = v; shown = v; }, get yaw() { return yawOff; }, setYaw: (v) => { yawTarget = clampYaw(v); } };
})();
