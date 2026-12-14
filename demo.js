/* SAFORM 제품 시연: 벌 오브제(좌우 ±75° 회전) + 유해공기 계기판 + 클릭 연기 */
(function () {
  const card = document.getElementById("demoCard");
  const sc = document.getElementById("demoScene");
  const gc = document.getElementById("demoGauge");
  const smc = document.getElementById("demoSmoke");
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
  let ventOpen = 0, ventTimer = 0;
  function drawWindow(ctx, x, y, w, h, o) {
    // 바깥 풍경(하늘 + 언덕)
    const sky = ctx.createLinearGradient(0, y, 0, y + h); sky.addColorStop(0, "#9fd3ea"); sky.addColorStop(1, "#d9efe0");
    ctx.fillStyle = sky; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.beginPath(); ctx.ellipse(x + w * 0.3, y + h * 0.25, w * 0.16, h * 0.07, 0, 0, 7); ctx.ellipse(x + w * 0.42, y + h * 0.22, w * 0.1, h * 0.06, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#a9d49a"; ctx.beginPath(); ctx.ellipse(x + w * 0.3, y + h * 1.0, w * 0.6, h * 0.22, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#8cc48a"; ctx.beginPath(); ctx.ellipse(x + w * 0.85, y + h * 1.02, w * 0.5, h * 0.18, 0, 0, 7); ctx.fill();
    // 문틀
    const fr = Math.max(4, w * 0.035);
    ctx.strokeStyle = "#f6f6f0"; ctx.lineWidth = fr; ctx.strokeRect(x - fr / 2, y - fr / 2, w + fr, h + fr);
    // 양쪽 문짝: 닫힘(o=0)일 때 전체 폭의 절반씩, 열리면 가장자리로 접히며 좁아짐
    const half = w / 2, k = Math.cos(o * 1.25), pw = Math.max(half * 0.12, half * k), sk = o * h * 0.07;
    [-1, 1].forEach((side) => {
      const hx = side < 0 ? x : x + w, ex = hx - side * -pw;          // 경첩 쪽 고정, 반대편이 경첩 쪽으로 이동
      const fx2 = side < 0 ? x + pw : x + w - pw;
      ctx.beginPath();
      ctx.moveTo(hx, y); ctx.lineTo(fx2, y + sk); ctx.lineTo(fx2, y + h - sk); ctx.lineTo(hx, y + h); ctx.closePath();
      ctx.fillStyle = `rgba(214,236,240,${0.55 - 0.3 * o})`; ctx.fill();
      ctx.strokeStyle = "#f6f6f0"; ctx.lineWidth = fr * 0.8; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(hx, y + h * 0.5); ctx.lineTo(fx2, y + h * 0.5); ctx.stroke();
    });
  }
  function drawRoom(ctx, W, H, px) {
    // px: 시점 이동(-1~1) → 약한 시차
    const vx = W * (0.5 + px * 0.03), vy = H * 0.5;
    const bw = W * 0.5, bh = H * 0.52;                 // 뒷벽 크기
    const L = vx - bw / 2, R = vx + bw / 2, T = vy - bh * 0.56, B = vy + bh * 0.44;
    const poly = (pts, fill) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); };
    ctx.fillStyle = "#bcd6da"; ctx.fillRect(0, 0, W, H);
    poly([[0, 0], [W, 0], [R, T], [L, T]], "#e3eee9");          // 천장
    poly([[0, H], [W, H], [R, B], [L, B]], "#a9cbb2");          // 바닥
    poly([[0, 0], [L, T], [L, B], [0, H]], "#a9cfd4");          // 왼쪽 벽
    poly([[W, 0], [R, T], [R, B], [W, H]], "#b3d6d6");          // 오른쪽 벽
    poly([[L, T], [R, T], [R, B], [L, B]], "#d3e6d0");          // 뒷벽
    // 바닥 판재 선
    ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 1;
    for (let i = -6; i <= 6; i++) {
      const bx = vx + i * bw / 6, ex = vx + i * W / 6 * 1.0;
      ctx.beginPath(); ctx.moveTo(bx, B); ctx.lineTo(vx + (ex - vx) * 1.9, H); ctx.stroke();
    }
    // 걸레받이
    poly([[L, B - bh * 0.035], [R, B - bh * 0.035], [R, B], [L, B]], "#f1f2ec");
    // 창문(뒷벽 왼쪽) — 환기하기를 누르면 양쪽 문이 열림
    drawWindow(ctx, L + bw * 0.07, T + bh * 0.1, bw * 0.34, bh * 0.56, ventOpen);
    // 액자(뒷벽 오른쪽)
    const fx = L + bw * 0.68, fy = T + bh * 0.16, fw = bw * 0.2, fh = bh * 0.3;
    poly([[fx, fy], [fx + fw, fy], [fx + fw, fy + fh], [fx, fy + fh]], "#f3f4ee");
    ctx.fillStyle = "#cdd9c0"; ctx.fillRect(fx + fw * 0.1, fy + fh * 0.1, fw * 0.8, fh * 0.8);
    ctx.fillStyle = "#bccdd0"; ctx.beginPath(); ctx.arc(fx + fw * 0.5, fy + fh * 0.5, fw * 0.22, 0, 7); ctx.fill();
    // 소파(왼쪽 바닥)
    const sx = L - bw * 0.1, sy = B - bh * 0.02, sw = bw * 0.5, sh = bh * 0.32;
    ctx.fillStyle = "#8fbcc4"; rr(ctx, sx, sy - sh, sw, sh, 14); ctx.fill();
    ctx.fillStyle = "#a3cbd0"; rr(ctx, sx - 10, sy - sh * 0.5, sw + 20, sh * 0.55, 12); ctx.fill();
    ctx.fillStyle = "#c6dfc0"; rr(ctx, sx + sw * 0.08, sy - sh * 0.95, sw * 0.38, sh * 0.5, 10); ctx.fill();
    // 협탁 + 화분(오른쪽)
    const tx = R - bw * 0.02, ty = B - bh * 0.02;
    ctx.fillStyle = "#bcd5b0"; rr(ctx, tx, ty - bh * 0.2, bw * 0.16, bh * 0.2, 6); ctx.fill();
    ctx.fillStyle = "#9fc27a"; ctx.beginPath(); ctx.ellipse(tx + bw * 0.08, ty - bh * 0.3, bw * 0.05, bh * 0.1, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#7fb3a6"; ctx.beginPath(); ctx.ellipse(tx + bw * 0.05, ty - bh * 0.27, bw * 0.03, bh * 0.07, -0.4, 0, 7); ctx.fill();
    ctx.fillStyle = "#e6e9e1"; rr(ctx, tx + bw * 0.045, ty - bh * 0.215, bw * 0.07, bh * 0.05, 5); ctx.fill();
    // 가장자리 연한 빛
    const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.95);
    v.addColorStop(0, "rgba(250,248,241,0)"); v.addColorStop(1, "rgba(250,248,241,.18)");
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
    // 뒷벽에 얇은 "존재감 연한" 안개막
    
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
    const cx = w / 2, cy = h * 0.66, R = w * 0.37, lw = w * 0.06;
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
    ctx.fillText(String(Math.round(v)), cx, h * 0.96);
  }
  function statusText(v) { return v < T1 ? "쾌적해요" : v < T2 ? "주의가 필요해요" : "위험해요! 환기하세요"; }

  // ---------- 연기 (참고 코드: 회색 방사형 그라디언트 + 세로로 늘어난 입자, 위로 흔들리며 상승) ----------
  // 스스스~ : 필터링한 노이즈로 만든 부드러운 바람/연기 소리
  let lastHiss = 0, noiseBuf = null;
  function playHiss(long) {
    try {
      const now = performance.now();
      if (now - lastHiss < (long ? 150 : 170)) return;
      lastHiss = now;
      const ac = typeof getAudio === "function" ? getAudio() : null; if (!ac) return;
      if (!noiseBuf) {
        noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
        const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      const dur = long ? 0.75 : 0.4, t0 = ac.currentTime;
      const src = ac.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
      const bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 0.9;
      bp.frequency.setValueAtTime(3200, t0); bp.frequency.linearRampToValueAtTime(5200, t0 + dur);
      const hp = ac.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 1800;
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(long ? 0.16 : 0.09, t0 + dur * 0.3);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(bp); bp.connect(hp); hp.connect(g); g.connect(ac.destination);
      src.start(t0); src.stop(t0 + dur + 0.05);
    } catch (e) { /* 소리를 쓸 수 없으면 무시 */ }
  }
  // 후우~ : 창문이 열릴 때의 바람 소리 (저역 통과 노이즈 + 천천히 일렁이는 돌풍)
  function playWind() {
    try {
      const ac = typeof getAudio === "function" ? getAudio() : null; if (!ac) return;
      if (!noiseBuf) {
        noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
        const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      const t0 = ac.currentTime, dur = 2.8;
      const src = ac.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
      const bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 0.7;
      bp.frequency.setValueAtTime(380, t0); bp.frequency.linearRampToValueAtTime(900, t0 + dur * 0.45); bp.frequency.linearRampToValueAtTime(420, t0 + dur);
      const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2400;
      const gust = ac.createGain(); gust.gain.value = 1;                      // 돌풍(느린 출렁임)
      const lfo = ac.createOscillator(), lfoG = ac.createGain(); lfo.frequency.value = 1.6; lfoG.gain.value = 0.28;
      lfo.connect(lfoG); lfoG.connect(gust.gain);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.5, t0 + 0.7);
      g.gain.linearRampToValueAtTime(0.38, t0 + dur * 0.65);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(bp); bp.connect(lp); lp.connect(gust); gust.connect(g); g.connect(ac.destination);
      src.start(t0); lfo.start(t0); src.stop(t0 + dur + 0.05); lfo.stop(t0 + dur + 0.05);
    } catch (e) { /* 소리를 쓸 수 없으면 무시 */ }
  }
  const puffs = [];
  function spawnSmoke(x, y, n) {
    const k = Math.max(0.7, W / 1440);
    for (let j = 0; j < (n || 30); j++) {
      const ang = Math.random() * Math.PI * 2, burst = (1.5 + Math.random() * 3.2) * k;
      puffs.push({
        x: x + (Math.random() - 0.5) * 30 * k, y: y + (Math.random() - 0.5) * 20 * k,
        vx: Math.cos(ang) * burst, vy: Math.sin(ang) * burst * 0.55,
        size: (22 + Math.random() * 40) * k, grow: (0.05 + Math.random() * 0.07) * k,
        speed: (0.35 + Math.random() * 0.8) * k, alpha: 0.045 + Math.random() * 0.06,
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
      if (ventTimer > 0) { p.x -= 2.2 * f; p.t += dt * 0.8; }
      const env = Math.min(1, life * 10) * Math.pow(1 - life, 1.1), al = p.alpha * env;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.scale(1.1, 1.8);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, p.size);
      g.addColorStop(0, `rgba(200,199,196,${al})`);
      g.addColorStop(0.5, `rgba(176,175,172,${al * 0.5})`);
      g.addColorStop(1, "rgba(160,159,157,0)");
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
    spawnSmoke(x, y); playHiss(true);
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
        spawnSmoke(x, y, 9); playHiss(false);
        level = Math.min(100, level + 2.5);
        lastClick = performance.now();
        lastDrag = [x, y];
      }
    }
    const r = card.getBoundingClientRect();
    const k = (e.clientX - r.left) / r.width * 2 - 1;      // -1(왼쪽 끝) ~ 1(오른쪽 끝)
    yawTarget = clampYaw(k * MOUSE_RANGE);
  });

  const statEl = document.getElementById("demoStatus");
  const vent = document.getElementById("demoVent");
  if (vent) {
    vent.addEventListener("pointerdown", (e) => e.stopPropagation());
    vent.addEventListener("pointermove", (e) => e.stopPropagation());
    vent.addEventListener("click", () => { ventTimer = 2.6; lastClick = 0; playWind(); });
  }
  const legend = Array.from(document.querySelectorAll("#demoLegend li"));
  let legendOn = -1;
  function updateLegend(v) {
    const i = v < 40 ? 0 : v < 60 ? 1 : v < 75 ? 2 : 3;
    if (i === legendOn) return; legendOn = i;
    legend.forEach((li, k) => li.classList.toggle("is-on", k === i));
  }
  // ---------- 루프 ----------
  let prev = performance.now(), visible = true;
  if (window.IntersectionObserver) new IntersectionObserver((en) => { visible = en[0].isIntersecting; }).observe(card);
  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible) { prev = now; return; }
    const dt = Math.min(0.1, (now - prev) / 1000); prev = now;
    if (now - lastClick > 700) level = Math.max(0, level - 6.5 * dt);      // 천천히 내려감(환기)
    if (ventTimer > 0) { ventTimer -= dt; level = Math.max(0, level - 42 * dt); }   // 창문이 열려 공기가 빠져나감
    ventOpen += ((ventTimer > 0 ? 1 : 0) - ventOpen) * Math.min(1, dt * 3.2);
    shown += (level - shown) * Math.min(1, dt * 5);
    yawOff += (yawTarget - yawOff) * Math.min(1, dt * 10);
    const col = smoothColor(shown);
    const glowAmt = 0.5;                       // 클릭해도 밝기가 변하지 않도록 고정
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sctx.fillStyle = "#faf8f1"; sctx.fillRect(0, 0, W, H);
    sctx.globalAlpha = 0.88; drawRoom(sctx, W, H, yawOff / MAXYAW); sctx.globalAlpha = 1;
    // 쌓인 연기 안개: 게이지가 높을수록 장면이 뿌옇고 따뜻하게
    if (ventOpen > 0.04) {                                   // 바람 줄기: 창문에서 방 안쪽으로
      const tm = now / 1000, wx0 = W * 0.34, wy0 = H * 0.3;
      sctx.lineCap = "round";
      for (let i = 0; i < 9; i++) {
        const ph = (tm * 0.55 + i * 0.37) % 1, yy = wy0 + (i - 4) * H * 0.045 + Math.sin(tm * 2 + i) * 6;
        const x0 = wx0 + ph * W * 0.5, len = W * 0.12;
        sctx.strokeStyle = `rgba(255,255,255,${0.75 * ventOpen * Math.sin(ph * Math.PI)})`; sctx.lineWidth = 3;
        sctx.beginPath(); sctx.moveTo(x0, yy); sctx.bezierCurveTo(x0 + len * 0.3, yy - 10, x0 + len * 0.6, yy + 10, x0 + len, yy); sctx.stroke();
      }
    }
    drawBee(sctx, col, glowAmt, Math.min(1, shown / 10) * 0.9);
    if (shown >= T2) { sctx.fillStyle = `rgba(245,42,31,${Math.min(0.12, (shown - T2) / 25 * 0.12)})`; sctx.fillRect(0, 0, W, H); }
    drawGauge(shown, col);
    updateLegend(shown);
    if (statEl) { const t = statusText(shown); if (statEl.textContent !== t) statEl.textContent = t; statEl.parentNode.style.setProperty("--dot", css(col)); }
    drawSmoke(dt);
  }
  requestAnimationFrame(frame);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => {});

  // 테스트/디버그용
  window.__demo = { setLevel: (v) => { level = v; shown = v; }, get yaw() { return yawOff; }, setYaw: (v) => { yawTarget = clampYaw(v); } };
})();
