/* 오브제 고르기: 하단 독 아이콘에 호버하면 가운데 5:3 박스에 해당 오브제가 크게 나타남 */
(function () {
  const dock = document.getElementById("dock");
  const stage = document.getElementById("pickStage");
  if (!dock || !stage) return;
  const items = Array.from(dock.querySelectorAll(".dock-item"));
  const $ = (id) => document.getElementById(id);
  const KEYS = ["bee", "termite", "moth"];     // 아이콘 2개씩: 0·1 벌 / 2·3 흰개미 / 4·5 나방
  const INFO = {
    bee: { eyebrow: "DESIGN 01", name: "허니비", sub: "벌", bg: "linear-gradient(135deg, #eef2e0, #c9d6ab)",
      note: "온도·습도·공기 흐름에 민감한 벌처럼, 공기가 달라지면 가장 먼저 알아채요.", tags: ["민감한 감각", "가장 먼저 알아채요", "날렵한 실루엣"] },
    termite: { eyebrow: "DESIGN 02", name: "터마이트", sub: "흰개미", bg: "linear-gradient(135deg, #e8eff0, #bccdd0)",
      note: "작은 변화도 놓치지 않는 흰개미의 섬세한 감각을 담았어요.", tags: ["섬세한 감각", "작은 변화도 놓치지 않아요", "듬직한 실루엣"] },
    moth: { eyebrow: "DESIGN 03", name: "모스", sub: "나방", bg: "linear-gradient(135deg, #f6f4ea, #dbe5e6)",
      note: "빛을 따라 모이는 나방처럼, 은은한 무드등으로 공간에 어울려요.", tags: ["빛을 따라 모여요", "은은한 무드등", "부드러운 날개선"] },
  };

  function render(key) {
    const d = INFO[key], a = (typeof DESIGN_ASSETS !== "undefined" && DESIGN_ASSETS[key]) || {};
    $("pickImgEl").src = (a.img && a.img.normal) || ("assets/obj-" + key + "-normal.png");
    $("pickImgEl").alt = d.name + " (" + d.sub + ") 오브제";
    $("pickEyebrow").textContent = d.eyebrow;
    $("pickName").textContent = d.name; $("pickSub").textContent = d.sub;
    $("pickPrice").textContent = a.priceSale || "129,000원"; $("pickOrigin").textContent = a.priceOrigin || "";
    $("pickNote").textContent = d.note;
    $("pickTags").innerHTML = d.tags.map((t) => "<li>" + t + "</li>").join("");
  }
  const selectedKey = () => (typeof currentDesign !== "undefined" ? currentDesign : "bee");
  let shownKey = null;
  function setStage(key, hot) {
    if (key !== shownKey) {
      stage.classList.add("is-swap");
      setTimeout(() => { render(key); stage.classList.remove("is-swap"); }, 110);
      shownKey = key;
    }
    stage.classList.toggle("is-hot", hot);
  }
  function markSelected() {
    const k = KEYS.indexOf(selectedKey());
    items.forEach((it, i) => it.classList.toggle("is-selected", Math.floor(i / 2) === k));
  }
  function rest() { setStage(selectedKey(), false); markSelected(); }
  render(selectedKey()); shownKey = selectedKey(); markSelected();

  // 독 확대 · 물결 모션: 아이콘 2개가 한 묶음으로 같이 올라옴
  function moveDock(clientX) {
    const maxScale = 1.8, range = 150, maxLift = 40;
    for (let g = 0; g < 3; g++) {
      const a = items[g * 2].getBoundingClientRect(), b = items[g * 2 + 1].getBoundingClientRect();
      const center = (a.left + b.right) / 2;                 // 묶음의 가운데
      const inf = Math.max(0, 1 - Math.abs(clientX - center) / range);
      const tf = `translateY(${-Math.pow(inf, 1.5) * maxLift}px) scale(${1 + inf * (maxScale - 1)})`;
      items[g * 2].style.transform = tf; items[g * 2 + 1].style.transform = tf;
    }
  }
  function resetDock() { items.forEach((item) => { item.style.transform = "translateY(0) scale(1)"; }); }

  let cur = -1;
  dock.addEventListener("pointermove", (e) => {
    moveDock(e.clientX);
    // 아이콘이 솟아도 깜빡이지 않도록, 가장 가까운 묶음 기준으로 미리보기를 정함
    let best = -1, bd = 1e9;
    for (let g = 0; g < 3; g++) {
      const ra = items[g * 2].getBoundingClientRect(), rb = items[g * 2 + 1].getBoundingClientRect();
      const d = e.clientX < ra.left ? ra.left - e.clientX : e.clientX > rb.right ? e.clientX - rb.right : 0;
      if (d < bd) { bd = d; best = g; }
    }
    const w = items[0].getBoundingClientRect().width;
    if (bd < w * 0.6) { if (best !== cur) { cur = best; setStage(KEYS[best], true); } }
    else if (cur !== -1) { cur = -1; rest(); }
  });
  dock.addEventListener("pointerleave", () => { resetDock(); cur = -1; rest(); });
  items.forEach((item, i) => {
    item.addEventListener("focus", () => setStage(KEYS[Math.floor(i / 2)], true));
    item.addEventListener("blur", rest);
  });

  // 선택: 아이콘(또는 박스)을 누르면 구매 영역에 반영
  function choose(key) {
    if (typeof setDesign === "function") setDesign(key);
    if (typeof burstAround === "function") burstAround(stage, key);
    shownKey = null; setStage(key, stage.classList.contains("is-hot")); markSelected();
    setTimeout(() => {
      const hero = document.getElementById("mallBuyBox");
      if (hero) hero.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 1100);
  }
  items.forEach((item, i) => item.addEventListener("click", () => choose(KEYS[Math.floor(i / 2)])));
  stage.addEventListener("click", () => choose(shownKey || selectedKey()));
  stage.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(shownKey || selectedKey()); } });
})();
