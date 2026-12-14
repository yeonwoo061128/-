/* 02 제품 소개: 허니비 3D 오브제 (메인 페이지에서 옮겨 온 뷰어) */
(function () {
let audioCtx = null;
function getAudio() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  audioCtx = audioCtx || new AC();
  if (audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}
// 벌 클릭: 작고 귀여운 아기벌 "왱왱~" (통통 튀는 두 번의 짧은 윙)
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

// =========================================================
// 3. 허니비 조명 3D 뷰어
//    - 360° 회전(드래그) · 확대/축소(스크롤, + − 버튼)
//    - 마우스를 올리면 모델이 살짝 밝아지며 커서가 바뀜
//    - 모델을 클릭하면 흰색 → 연노랑 → 빨간색 순서로 색 변경
//    - 모델: assets/허니비 조명.obj (assets/honeybee-model.js 에 같은 데이터 내장)
// =========================================================
const viewerCard = document.getElementById("viewer3dDropzone");
const viewerWrap = document.getElementById("viewerCanvasWrap");
const objCanvas = document.getElementById("objCanvas");
const objStatusText = document.getElementById("objStatusText");
const resetViewBtn = document.getElementById("resetViewBtn");
const viewerTip = document.getElementById("viewerTip");
const viewerFallback = document.getElementById("viewerFallback");
const zoomInBtn = document.getElementById("zoomInBtn");
const zoomOutBtn = document.getElementById("zoomOutBtn");
const stateButtons = document.querySelectorAll(".mode-btn[data-state]");

// 순서: 평상시(아이보리빛 연회색) → 무드등(연노랑) → 비상시(쨍한 빨강)
// 밝은 배경에서도 형태가 보이도록 흰색/노랑은 밝기를 낮춤
const LAMP_STATES = [
  { label: "흰색", mode: "평상시", color: 0xebeae6, emissive: 0.1, msgs: ["우리집이 안전해요!", "공기가 좋아요!"] },
  { label: "연노랑색", mode: "무드등", color: 0xfbe28a, emissive: 0.14, msgs: ["잘 시간이에요!", "조명이 예뻐요!"] },
  { label: "빨간색", mode: "비상시", color: 0xf52a1f, emissive: 0.28, msgs: ["공기가 안 좋아요!", "환기해주세요!"] },
];

// 모드 안내 메시지: 아래에서 위로 나타났다가 페이드로 사라짐
const lampMsg = document.getElementById("lampMsg");
const msgTurn = [0, 0, 0]; // 모드별로 두 문구를 번갈아 사용
function showLampMsg(stateIndex, pos) {
  if (!lampMsg) return;
  const list = LAMP_STATES[stateIndex].msgs;
  lampMsg.textContent = list[msgTurn[stateIndex] % list.length];
  msgTurn[stateIndex] += 1;
  if (pos && viewerCard) {
    const rc = viewerCard.getBoundingClientRect();
    lampMsg.classList.add("at-pointer");
    lampMsg.style.left = `${pos.x - rc.left}px`;
    lampMsg.style.top = `${pos.y - rc.top}px`;
  } else {
    lampMsg.classList.remove("at-pointer");
    lampMsg.style.left = "";
    lampMsg.style.top = "";
  }
  lampMsg.classList.remove("is-show");
  void lampMsg.offsetWidth; // 애니메이션 재시작
  lampMsg.classList.add("is-show");
}

let lampState = 0;
let applyLampState = () => {};

function setLampState(index, announce) {
  lampState = ((index % LAMP_STATES.length) + LAMP_STATES.length) % LAMP_STATES.length;
  const s = LAMP_STATES[lampState];

  if (viewerCard) viewerCard.dataset.state = String(lampState);
  if (objStatusText) {
    objStatusText.textContent = `클릭하면 멘트가 나옵니다 · 현재 ${s.label} (${s.mode})`;
  }
  stateButtons.forEach((el) => {
    const on = Number(el.dataset.state) === lampState;
    el.classList.toggle("is-active", on);
    el.setAttribute("aria-pressed", on ? "true" : "false");
  });
  applyLampState(s);
  if (announce) showLampMsg(lampState);
}

// 아래 단계 카드·색상 점을 눌러도 같은 색으로 바뀜
stateButtons.forEach((el) => {
  el.addEventListener("click", () => setLampState(Number(el.dataset.state), true));
});

function showViewerFallback(message) {
  if (viewerFallback) {
    if (message) viewerFallback.textContent = message;
    viewerFallback.hidden = false;
  }
  if (objStatusText) objStatusText.textContent = "3D 뷰어를 불러오지 못했습니다.";
}

function init3DViewer() {
  if (!objCanvas || !viewerWrap) return;

  const hasThree = window.THREE && window.THREE.OBJLoader && window.THREE.OrbitControls;
  if (!hasThree) {
    showViewerFallback();
    return;
  }

  const THREE = window.THREE;
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const scene = new THREE.Scene();
  const width = viewerWrap.clientWidth || 900;
  const height = viewerWrap.clientHeight || 500;

  const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
  const HOME_POS = new THREE.Vector3(0.7, 0.2, 6.0);
  camera.position.copy(HOME_POS);

  const renderer = new THREE.WebGLRenderer({ canvas: objCanvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height, false);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.setClearColor(0x000000, 0); // 배경 투명

  // 조명: 밝기를 낮춰 흰색/노랑이 배경에 묻히지 않게 함
  scene.add(new THREE.HemisphereLight(0xffffff, 0x6b7478, 0.55));
  const key = new THREE.DirectionalLight(0xfffaf0, 0.55);
  key.position.set(2.5, 3.5, 5);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xe8eef0, 0.3);
  rim.position.set(-4, -1.5, -3);
  scene.add(rim);
  const glowLight = new THREE.PointLight(0xffffff, 0.5, 7);
  glowLight.position.set(0, 0, 1.6);
  scene.add(glowLight);

  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.enablePan = false;
  controls.minDistance = 2.6;
  controls.maxDistance = 12;
  controls.autoRotate = !reduceMotion;
  controls.autoRotateSpeed = 1.1;

  // 램프 재질 (모든 부품이 같은 재질을 공유 → 색이 한 번에 변함)
  const lampMaterial = new THREE.MeshStandardMaterial({
    color: LAMP_STATES[0].color,
    emissive: LAMP_STATES[0].color,
    emissiveIntensity: LAMP_STATES[0].emissive,
    roughness: 0.55,
    metalness: 0,
    flatShading: true,
    side: THREE.DoubleSide,
  });

  const tint = new THREE.Color(LAMP_STATES[0].color);
  const tintTarget = new THREE.Color(LAMP_STATES[0].color);
  let emissiveTarget = LAMP_STATES[0].emissive;
  let emissiveNow = emissiveTarget;
  let needsGlowSync = false;

  applyLampState = (s) => {
    tintTarget.setHex(s.color);
    emissiveTarget = s.emissive;
    needsGlowSync = true;
  };

  // 본체(Body*) 부품: 색이 변하지 않는 중성 회색 재질
  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: 0x121212,
    roughness: 0.6,
    metalness: 0.1,
    flatShading: true,
    side: THREE.DoubleSide,
  });

  // 모델 루트: 호버 시 이 그룹의 스케일만 조절
  const root = new THREE.Group();
  scene.add(root);
  let hovering = false;
  let scaleNow = 1;

  function mountModel(objectGroup) {
    objectGroup.traverse((child) => {
      if (child.isMesh) {
        const isBody = typeof child.name === "string" && child.name.indexOf("Body") === 0;
        child.material = isBody ? bodyMaterial : lampMaterial;
      }
    });
    const box = new THREE.Box3().setFromObject(objectGroup);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const fit = (2.3 * 1.4 * 0.85) / maxDim; // 기본 크기: 140%의 85%
    objectGroup.scale.setScalar(fit);
    objectGroup.position.sub(center.multiplyScalar(fit));
    root.add(objectGroup);
    controls.update();
    setLampState(lampState); // 문구·연동 요소 초기 동기화
  }

  const loader = new THREE.OBJLoader();
  const MODEL_PATH = "assets/허니비 조명.obj";

  if (typeof window.HONEYBEE_OBJ_TEXT === "string" && window.HONEYBEE_OBJ_TEXT.length > 0) {
    mountModel(loader.parse(window.HONEYBEE_OBJ_TEXT));
  } else {
    fetch(encodeURI(MODEL_PATH))
      .then((res) => {
        if (!res.ok) throw new Error(`파일을 찾을 수 없습니다. (${res.status})`);
        return res.text();
      })
      .then((text) => mountModel(loader.parse(text)))
      .catch((error) => {
        console.error("허니비 모델 로드 실패:", error);
        showViewerFallback(`3D 모델을 불러오지 못했습니다. ${MODEL_PATH} 경로와 서버 실행 상태를 확인해 주세요.`);
      });
  }

  // ---- 호버 · 클릭 (모델 위에서만 반응) ----
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  function hitModel(clientX, clientY) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    return raycaster.intersectObjects(root.children, true).length > 0;
  }

  let dragging = false;
  let downAt = null;

  function setHover(on, clientX, clientY) {
    hovering = on;
    viewerWrap.classList.toggle("is-hover", on && !dragging);
    if (viewerTip && false) {
      viewerTip.hidden = !(on && !dragging);
      if (on && !dragging) {
        const rect = viewerWrap.getBoundingClientRect();
        viewerTip.style.left = `${clientX - rect.left}px`;
        viewerTip.style.top = `${clientY - rect.top}px`;
      }
    }
  }

  renderer.domElement.addEventListener("pointermove", (e) => {
    if (dragging) return;
    setHover(hitModel(e.clientX, e.clientY), e.clientX, e.clientY);
  });
  renderer.domElement.addEventListener("pointerleave", () => setHover(false));

  renderer.domElement.addEventListener("pointerdown", (e) => {
    controls.autoRotate = false; // 사용자가 만지면 자동 회전 중지
    dragging = true;
    downAt = { x: e.clientX, y: e.clientY };
    viewerWrap.classList.add("is-dragging");
    setHover(false);
  });
  window.addEventListener("pointerup", (e) => {
    if (!dragging) return;
    dragging = false;
    viewerWrap.classList.remove("is-dragging");
    const moved = downAt ? Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) : 99;
    downAt = null;
    // 거의 움직이지 않았다면 '클릭' → 모델 위일 때 현재 색의 멘트 표시 (색은 바뀌지 않음)
    if (moved < 6 && e.target === renderer.domElement && hitModel(e.clientX, e.clientY)) {
      showLampMsg(lampState, { x: e.clientX, y: e.clientY });
      playTokTok();
      setHover(true, e.clientX, e.clientY);
    }
  });

  // 키보드: Enter / Space 로도 멘트 표시
  renderer.domElement.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      showLampMsg(lampState);
    }
  });

  // ---- 확대 · 축소 · 초기화 ----
  function dolly(factor) {
    const offset = camera.position.clone().sub(controls.target);
    const len = THREE.MathUtils.clamp(offset.length() * factor, controls.minDistance, controls.maxDistance);
    offset.setLength(len);
    camera.position.copy(controls.target).add(offset);
    controls.update();
  }
  if (zoomInBtn) zoomInBtn.addEventListener("click", () => dolly(0.8));
  if (zoomOutBtn) zoomOutBtn.addEventListener("click", () => dolly(1.25));

  if (resetViewBtn) {
    resetViewBtn.addEventListener("click", () => {
      camera.position.copy(HOME_POS);
      controls.target.set(0, 0, 0);
      controls.autoRotate = !reduceMotion;
      controls.update();
    });
  }

  // ---- 크기 변화 대응 ----
  function resizeRenderer() {
    const w = viewerWrap.clientWidth;
    const h = viewerWrap.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  if (window.ResizeObserver) {
    new ResizeObserver(resizeRenderer).observe(viewerWrap);
  } else {
    window.addEventListener("resize", resizeRenderer);
  }

  // 화면 밖에서는 렌더링을 멈춰 부하 줄이기
  let visible = true;
  if (window.IntersectionObserver) {
    new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
    }).observe(viewerWrap);
  }

  function animate() {
    requestAnimationFrame(animate);
    if (!visible) return;

    // 색 · 발광 부드럽게 전환
    tint.lerp(tintTarget, 0.14);
    lampMaterial.color.copy(tint);
    lampMaterial.emissive.copy(tint);
    glowLight.color.copy(tint);

    const hoverBoost = hovering ? 0.22 : 0;
    emissiveNow += (emissiveTarget + hoverBoost - emissiveNow) * 0.14;
    lampMaterial.emissiveIntensity = emissiveNow;
    glowLight.intensity = 0.4 + emissiveNow * 1.0;

    // 호버 시 살짝 커짐
    scaleNow += ((hovering ? 1.045 : 1) - scaleNow) * 0.12;
    root.scale.setScalar(scaleNow);

    controls.update();
    renderer.render(scene, camera);
  }
  animate();
}

init3DViewer();
setLampState(0);
})();
