
// ---- 공용: 흰색 파티클 · 플라스틱 톡톡 소리 ----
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

let audioCtx = null;
function getAudio() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  audioCtx = audioCtx || new AC();
  if (audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}
// 벌 클릭: 작고 귀여운 아기벌 "왱왱~" (통통 튀는 두 번의 짧은 윙)
function playBuzz() {
  try {
    const ac = getAudio(); if (!ac) return;
    const t0 = ac.currentTime, vol = 0.2;   // vol: 전체 소리 크기(작게)
    const comp = ac.createDynamicsCompressor(); comp.connect(ac.destination);
    // [시작 시간, 시작 음, 끝 음, 길이]  → 위로 통통 튀는 두 번의 윙
    [[0, 560, 700, 0.22], [0.2, 660, 860, 0.34]].forEach(([d, fa, fb, len]) => {
      const t = t0 + d;
      const master = ac.createGain();
      master.gain.setValueAtTime(0.0001, t);
      master.gain.exponentialRampToValueAtTime(vol, t + 0.03);
      master.gain.exponentialRampToValueAtTime(0.0001, t + len);
      const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2400;
      // 작은 날개가 파르르: 볼륨만 빠르게 떨림
      const am = ac.createGain(); am.gain.value = 0.72;
      const lfo = ac.createOscillator(); lfo.frequency.value = 95;
      const ld = ac.createGain(); ld.gain.value = 0.26;
      lfo.connect(ld); ld.connect(am.gain);
      am.connect(lp); lp.connect(master); master.connect(comp);
      [["triangle", 1, 0.7], ["sine", 2, 0.22]].forEach(([type, mul, vv]) => {
        const o = ac.createOscillator(); o.type = type;
        o.frequency.setValueAtTime(fa * mul, t);
        o.frequency.exponentialRampToValueAtTime(fb * mul, t + len * 0.7);
        const g = ac.createGain(); g.gain.value = vv;
        o.connect(g); g.connect(am);
        o.start(t); o.stop(t + len);
      });
      lfo.start(t); lfo.stop(t + len);
    });
  } catch (err) {}
}
function playTokTok() {
  try {
    if (!getAudio()) return;
    [0, 0.11].forEach((delay, k) => {
      const t0 = audioCtx.currentTime + delay;
      // 딱딱한 플라스틱 '톡': 짧은 노이즈 + 빠르게 떨어지는 사인파
      const len = Math.floor(audioCtx.sampleRate * 0.04);
      const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
      const noise = audioCtx.createBufferSource();
      noise.buffer = buf;
      const bp = audioCtx.createBiquadFilter();
      bp.type = "bandpass"; bp.frequency.value = 2200 - k * 300; bp.Q.value = 1.2;
      const ng = audioCtx.createGain();
      ng.gain.setValueAtTime(0.5, t0); ng.gain.exponentialRampToValueAtTime(0.001, t0 + 0.04);
      noise.connect(bp); bp.connect(ng); ng.connect(audioCtx.destination);
      noise.start(t0);

      const osc = audioCtx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(620 - k * 80, t0);
      osc.frequency.exponentialRampToValueAtTime(190, t0 + 0.07);
      const og = audioCtx.createGain();
      og.gain.setValueAtTime(0.45, t0); og.gain.exponentialRampToValueAtTime(0.001, t0 + 0.08);
      osc.connect(og); og.connect(audioCtx.destination);
      osc.start(t0); osc.stop(t0 + 0.09);
    });
  } catch (err) { /* 소리를 쓸 수 없는 환경이면 무시 */ }
}

const siteHeader = document.getElementById("siteHeader");
const heroVideo = document.getElementById("heroVideo");

// 스크롤 시 헤더 상태 전환
function updateHeaderOnScroll() {
  siteHeader.classList.toggle("is-scrolled", window.scrollY > 40);
}
window.addEventListener("scroll", updateHeaderOnScroll, { passive: true });
updateHeaderOnScroll();

// =========================================================
// 1. 키비주얼 영상: 상시 사운드 재생 + 1회 재생 후 5초 정지 반복
// =========================================================
if (heroVideo) {
  heroVideo.loop = false;
  heroVideo.muted = false;

  const tryPlayUnmuted = () => {
    heroVideo.muted = false;
    const playPromise = heroVideo.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        // 브라우저 정책으로 유음 자동재생이 차단된 경우 무음 시작 후 첫 상호작용 시 즉시 소리 켜기
        heroVideo.muted = true;
        heroVideo.play().catch(() => {});
        const enableSoundOnce = () => {
          heroVideo.muted = false;
          if (heroVideo.paused) heroVideo.play().catch(() => {});
        };
        window.addEventListener("pointerdown", enableSoundOnce, { once: true });
        window.addEventListener("keydown", enableSoundOnce, { once: true });
      });
    }
  };

  tryPlayUnmuted();

  // 한 번 재생 후 멈춤 → 영상을 클릭하면 처음부터 다시 재생
  const heroCard = document.getElementById("heroCard");
  heroVideo.addEventListener("ended", () => {
    if (heroCard) heroCard.classList.add("is-ended");
  });
  heroVideo.addEventListener("play", () => {
    if (heroCard) heroCard.classList.remove("is-ended");
  });
  // 영상이 화면에서 완전히 벗어나면 소리를 빠르게 페이드 아웃, 다시 보이면 페이드 인
  let fadeRaf = 0;
  function fadeVolume(target, ms) {
    cancelAnimationFrame(fadeRaf);
    const from = heroVideo.volume;
    const t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / ms);
      heroVideo.volume = Math.max(0, Math.min(1, from + (target - from) * k));
      if (k < 1) fadeRaf = requestAnimationFrame(step);
    };
    fadeRaf = requestAnimationFrame(step);
  }
  if (heroCard && window.IntersectionObserver) {
    new IntersectionObserver((entries) => {
      fadeVolume(entries[0].isIntersecting ? 1 : 0, entries[0].isIntersecting ? 400 : 450);
    }, { threshold: 0 }).observe(heroCard);
  }
  const replayBtn = document.getElementById("heroReplayBtn");
  if (replayBtn) {
    replayBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      heroVideo.currentTime = 0;
      heroVideo.muted = false;
      heroVideo.play().catch(() => {
        heroVideo.muted = true;
        heroVideo.play().catch(() => {});
      });
    });
  }
  if (heroCard) {
    heroCard.addEventListener("click", (e) => {
      if (e.target.closest(".hero-cta, .hero-replay-btn")) return;
      if (!heroVideo.ended && !heroVideo.paused) return;
      heroVideo.currentTime = 0;
      heroVideo.muted = false;
      heroVideo.play().catch(() => {
        heroVideo.muted = true;
        heroVideo.play().catch(() => {});
      });
    });
  }
}

// =========================================================
// 2. 제품 2가지 탭 전환 (가스경보기 & 가스감지기 SET / 개별구매)
// =========================================================
const tabButtons = document.querySelectorAll(".filter-chip[data-tab]");
const panelSet = document.getElementById("panel-set");
const panelIndividual = document.getElementById("panel-individual");

tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const tab = btn.dataset.tab;
    tabButtons.forEach((b) => {
      const active = b === btn;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", active ? "true" : "false");
    });

    if (panelSet) panelSet.hidden = tab !== "set";
    if (panelIndividual) panelIndividual.hidden = tab !== "individual";
  });
});



// =========================================================
// 4. 안전 교육 영상 썸네일 클릭 상태
// =========================================================
const episodeCards = document.querySelectorAll(".episode-card");
const toastEl = document.getElementById("toast");
let toastTimer = null;
function showToast() {
  if (!toastEl) return;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toastEl.hidden = true; }, 1000); // 1초 뒤 자동 사라짐
}
const playingTitle = document.getElementById("playingTitle");
const playingSubtitle = document.getElementById("playingSubtitle");
const eduVideoPlayer = document.getElementById("eduVideoPlayer");

episodeCards.forEach((card) => {
  card.addEventListener("click", () => {
    if (card.classList.contains("is-soon")) {
      showToast();
      return;
    }
    episodeCards.forEach((btn) => btn.classList.remove("is-selected"));
    card.classList.add("is-selected");

    if (playingTitle && card.dataset.ep) {
      playingTitle.textContent = card.dataset.ep;
    }
    if (playingSubtitle && card.dataset.sub) {
      playingSubtitle.textContent = card.dataset.sub;
    }
    if (eduVideoPlayer && eduVideoPlayer.paused) {
      eduVideoPlayer.play().catch(() => {});
    }
  });
});

// =========================================================
// 5. PnA 상담센터 & 제품 사양·FAQ 모달 제어
// =========================================================
const openSupportBtn = document.getElementById("openSupportBtn");
const closeSupportBtn = document.getElementById("closeSupportBtn");
const supportBackdrop = document.getElementById("supportBackdrop");
const supportModal = document.getElementById("supportModal");
const supportForm = document.getElementById("supportForm");
const supportFeedback = document.getElementById("supportFeedback");

function toggleSupportModal(open) {
  if (!supportModal) return;
  supportModal.hidden = !open;
  if (open && supportFeedback) {
    supportFeedback.hidden = true;
  }
}

if (openSupportBtn) openSupportBtn.addEventListener("click", () => toggleSupportModal(true));
if (closeSupportBtn) closeSupportBtn.addEventListener("click", () => toggleSupportModal(false));
if (supportBackdrop) supportBackdrop.addEventListener("click", () => toggleSupportModal(false));
if (supportForm) {
  supportForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (supportFeedback) supportFeedback.hidden = false;
    supportForm.reset();
  });
}

const openSpecFaqBtn = document.getElementById("openSpecFaqBtn");
const closeSpecFaqBtn = document.getElementById("closeSpecFaqBtn");
const specFaqBackdrop = document.getElementById("specFaqBackdrop");
const specFaqModal = document.getElementById("specFaqModal");

function toggleSpecFaqModal(open) {
  if (!specFaqModal) return;
  specFaqModal.hidden = !open;
}

if (openSpecFaqBtn) openSpecFaqBtn.addEventListener("click", () => toggleSpecFaqModal(true));
if (closeSpecFaqBtn) closeSpecFaqBtn.addEventListener("click", () => toggleSpecFaqModal(false));
if (specFaqBackdrop) specFaqBackdrop.addEventListener("click", () => toggleSpecFaqModal(false));

// Esc 로 모달 닫기
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  toggleSupportModal(false);
  toggleSpecFaqModal(false);
});

// 움직임 줄이기 설정이면 브랜드 비전의 작은 벌 애니메이션도 정지
if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const journeySvg = document.getElementById("beeLayer");
  if (journeySvg && journeySvg.pauseAnimations) journeySvg.pauseAnimations();
}

// =========================================================
// 브랜드 비전: 벌 클릭 → 흰색 파티클 / 도형이 마우스에 반응해 흔들림
// =========================================================
(function initVisionPlay() {
  const journey = document.querySelector(".journey");
  const bee = document.getElementById("journeyBee");
  if (journey && bee) {
    bee.addEventListener("click", () => {
      playBuzz();
      const jr = journey.getBoundingClientRect();
      const br = bee.getBoundingClientRect();
      const cx = br.left + br.width / 2 - jr.left;
      const cy = br.top + br.height / 2 - jr.top;
    });
  }

  // 도형 근처로 마우스가 가면 살랑살랑 흔들림 (브랜드 비전 · 제품 라인업)
  function enableSway(section, selector) {
    if (!section) return;
    const shapes = Array.from(section.querySelectorAll(selector));
    let busy = false;
    section.addEventListener("mousemove", (e) => {
      if (busy) return;
      busy = true;
      requestAnimationFrame(() => {
        busy = false;
        const near = parseFloat(getComputedStyle(document.documentElement).fontSize) * 7;
        shapes.forEach((s) => {
          if (s.classList.contains("is-wiggle")) return;
          const r = s.getBoundingClientRect();
          const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
          if (d < near + Math.max(r.width, r.height) / 2) {
            s.classList.add("is-wiggle");
            s.addEventListener("animationend", () => s.classList.remove("is-wiggle"), { once: true });
          }
        });
      });
    });
  }
})();

// =========================================================
// 사이트 전체: 마우스 클릭마다 흰색 파티클
// =========================================================
(function initClickSparks() {
  const layer = document.createElement("div");
  layer.id = "sparkLayer";
  document.body.appendChild(layer);
  let down = null;
  window.addEventListener("pointerdown", (e) => { down = { x: e.clientX, y: e.clientY }; }, true);
  window.addEventListener("click", (e) => {
    // 드래그(3D 회전 등)는 제외
    if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) return;
    spawnSparks(layer, e.clientX, e.clientY);

  }, true);
})();



// =========================================================
// 제품 카드: '담기' 버튼 → 장바구니 (cart.js)
// =========================================================
(function () {
  document.querySelectorAll(".product-card").forEach((card) => {
    const body = card.querySelector(".card-body");
    if (!body || !window.SaformCart) return;
    const name = (card.querySelector(".card-name") || {}).textContent || "";
    const price = parseInt(((card.querySelector(".card-price") || {}).textContent || "0").replace(/[^0-9]/g, ""), 10) || 0;
    const imgEl = card.querySelector(".card-media img");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "card-cart";
    btn.textContent = "장바구니 담기";
    btn.addEventListener("click", (e) => {
      e.preventDefault(); e.stopPropagation();
      window.SaformCart.add({ id: name.trim(), name: name.trim(), price, img: imgEl ? imgEl.getAttribute("src") : "" });
      btn.textContent = "담았어요 ✓";
      window.SaformCart.open();
      setTimeout(() => { btn.textContent = "장바구니 담기"; }, 1400);
    });
    body.appendChild(btn);
  });
})();

// =========================================================
// 3D 느낌 오브젝트: 투명 PNG를 겹겹이 쌓아 두께를 만들고 살살 떠다니게
// =========================================================
document.querySelectorAll(".obj3d").forEach((box) => {
  const src = box.dataset.src;
  const depth = parseFloat(box.dataset.depth || "2");
  const n = parseInt(box.dataset.layers || "12", 10);
  const probe = new Image();
  probe.onload = () => {
    const body = document.createElement("div");
    body.className = "obj3d-body";
    body.style.setProperty("--ar", (probe.naturalWidth / probe.naturalHeight).toFixed(4));
    for (let i = 0; i < n; i++) {
      const img = document.createElement("img");
      img.src = src; img.alt = ""; img.draggable = false;
      const z = (i / (n - 1) - 0.5) * depth;
      img.style.transform = `translateZ(${z.toFixed(3)}rem)`;
      if (i < n - 1 && !box.classList.contains("obj3d--old")) img.style.filter = `brightness(${(0.5 + 0.2 * (i / n)).toFixed(2)})`;
      body.appendChild(img);
    }
    const sh = document.createElement("div");
    sh.className = "obj3d-shadow";
    box.appendChild(body); box.appendChild(sh);
  };
  probe.src = src;
});

// =========================================================
// 디자인 철학: 스크롤에 맞춰 순서대로 올라오며 나타남
// =========================================================
(function () {
  const sec = document.getElementById("philosophy");
  if (!sec) return;
  const items = Array.from(sec.querySelectorAll(".phil-in"));
  // 같은 묶음 안에서 차례대로 올라오도록 지연 시간 부여
  sec.querySelectorAll(".phil-head, .phil-stage").forEach((grp) => {
    grp.querySelectorAll(".phil-in").forEach((el, i) => { el.style.transitionDelay = (i * 0.14) + "s"; });
  });
  function update() {
    const line = window.innerHeight * 0.86;
    items.forEach((el) => {
      const r = el.getBoundingClientRect();
      el.classList.toggle("is-in", r.top < line && r.bottom > 0);
    });
  }
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
})();

// =========================================================
// 사이트 전체 도형: 마우스가 다가가면 살랑살랑 흔들림 (Web Animations → 기존 움직임과 겹쳐서 동작)
// =========================================================
(function () {
  const SEL = ".shape, .float-shape, .flow-ast, .flow-bang, .flow-dot, .hero-cta__ast";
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
// 메인 페이지 전체: 스크롤하면 아래에서 위로 페이드하며 나타남
// =========================================================
(function () {
  if (!("IntersectionObserver" in window)) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const SEL = [
    ".products-section .section-title", ".option-filter", ".group-label", ".product-card",
    ".intro-section .section-title", ".flow-side", ".viewer-3d-card", ".mode-row",
    ".vision-section .section-title", ".vision-section .section-desc", ".journey-step",
    ".values-title", ".values-grid > li",
    ".safety-section .section-title", ".safety-section .section-desc", ".video-player-card", ".episode-card",
    ".pna-box", ".footer-inner",
  ].join(",");
  const els = Array.from(document.querySelectorAll(SEL));
  const timers = new WeakMap();
  function show(el) {
    clearTimeout(timers.get(el));
    const sibs = el.parentElement ? Array.from(el.parentElement.children).filter((c) => els.includes(c)) : [el];
    const idx = Math.max(0, sibs.indexOf(el)) % 4;
    el.style.transitionDelay = (idx * 0.12) + "s";
    el.classList.add("rv");
    requestAnimationFrame(() => {
      el.classList.add("rv-in");
      // 나타난 뒤에는 원래 호버 효과 등이 동작하도록 클래스 제거
      timers.set(el, setTimeout(() => {
        el.classList.remove("rv", "rv-in");
        el.style.transitionDelay = "";
      }, 1200 + idx * 120));
    });
  }
  function hide(el) {
    clearTimeout(timers.get(el));
    el.style.transitionDelay = "0s";
    el.classList.add("rv");
    el.classList.remove("rv-in");
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      const el = en.target;
      if (en.isIntersecting) {
        if (!el.dataset.rvShown || el.dataset.rvShown === "0") { el.dataset.rvShown = "1"; show(el); }
      } else if (en.boundingClientRect.top > 0) {
        // 화면 아래쪽으로 벗어남(스크롤을 올림) → 아래로 페이드하며 사라짐
        if (el.dataset.rvShown === "1") { el.dataset.rvShown = "0"; hide(el); }
      }
      // 위쪽으로 벗어난 경우(스크롤을 내림)는 그대로 둠
    });
  }, { threshold: 0.06, rootMargin: "0px 0px -6% 0px" });
  els.forEach((el) => { el.classList.add("rv"); el.dataset.rvShown = "0"; io.observe(el); });
})();

// 영상 위 "자세히 알아보기" 버튼: 마우스가 다가오면 살짝 흔들림
(function initCtaSway() {
  const card = document.getElementById("heroCard");
  const cta = card && card.querySelector(".hero-cta");
  if (!cta) return;
  card.addEventListener("mousemove", (e) => {
    if (cta.classList.contains("is-wiggle")) return;
    const r = cta.getBoundingClientRect();
    const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
    if (d < r.width * 1.1) {
      cta.classList.add("is-wiggle");
      cta.addEventListener("animationend", () => cta.classList.remove("is-wiggle"), { once: true });
    }
  });
})();
