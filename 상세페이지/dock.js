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
    $("pickEyebrow").textContent = d.eyebrow;
    $("pickName").textContent = d.name; $("pickSub").textContent = d.sub;
    $("pickPrice").textContent = a.priceSale || "129,000원"; $("pickOrigin").textContent = a.priceOrigin || "";
    $("pickNote").textContent = d.note;
    $("pickTags").innerHTML = d.tags.map((t) => "<li>" + t + "</li>").join("");
  }
  // 오브제 3개는 항상 같은 순서(벌 · 흰개미 · 나방). 선택된 것이 가운데로 슬라이드하고 나머지는 양옆에 어둡게
  const cell = $("pickImg"), objs = Array.from(cell.querySelectorAll(".pick-obj"));
  function layout(key) {
    const k = KEYS.indexOf(key), cw = cell.offsetWidth, ch = cell.offsetHeight;
    const S = Math.min(cw * 0.96, ch * 0.96);
    objs.forEach((el, i) => {
      const d = i - k, far = Math.abs(d) > 1;
      const x = d === 0 ? 0 : d < 0 ? -(cw * 0.5 + S * 0.36) * -d : (cw * 1.5 + S * 0.36) + (d - 1) * S * 0.5;
      el.style.width = el.style.height = S + "px";
      el.style.transform = `translate(-50%, -50%) translateX(${x}px) scale(${d === 0 ? 1 : 0.62})`;
      el.style.opacity = far ? 0 : 1;
      el.classList.toggle("is-active", d === 0);
    });
  }
  const wrap = $("pickWrap");
  const selectedKey = () => (typeof currentDesign !== "undefined" ? currentDesign : "bee");
  let shownKey = null;
  function setStage(key, hot) {
    if (key !== shownKey) {
      stage.classList.add("is-swap"); wrap.classList.add("is-swap");
      layout(key);
      setTimeout(() => { render(key); stage.classList.remove("is-swap"); wrap.classList.remove("is-swap"); }, 110);
      shownKey = key;
    }
    stage.classList.toggle("is-hot", hot);
  }
  function markSelected() {}   // 클릭 선택은 사용하지 않음
  function rest() { setStage(selectedKey(), false); markSelected(); }
  render(selectedKey()); layout(selectedKey()); shownKey = selectedKey(); markSelected();

  if (window.ResizeObserver) new ResizeObserver(() => layout(shownKey || selectedKey())).observe(cell); else window.addEventListener("resize", () => layout(shownKey || selectedKey()));

  // 독 확대 · 물결 모션: 아이콘 하나하나가 마우스와의 거리에 따라 따로 올라옴
  function moveDock(clientX) {
    const maxScale = 1.8, range = 130, maxLift = 35;
    items.forEach((item) => {
      const r = item.getBoundingClientRect();
      const inf = Math.max(0, 1 - Math.abs(clientX - (r.left + r.width / 2)) / range);
      item.style.transform = `translateY(${-Math.pow(inf, 1.5) * maxLift}px) scale(${1 + inf * (maxScale - 1)})`;
    });
  }
  function resetDock() { items.forEach((item) => { item.style.transform = "translateY(0) scale(1)"; }); }

  let cur = -1;
  dock.addEventListener("pointermove", (e) => {
    moveDock(e.clientX);
    // 아이콘이 솟아도 깜빡이지 않도록, 가장 가까운 아이콘 기준. 이미지는 아이콘 2개당 하나
    let best = -1, bd = 1e9;
    items.forEach((it, i) => { const r = it.getBoundingClientRect(); const d = Math.abs(e.clientX - (r.left + r.width / 2)); if (d < bd) { bd = d; best = i; } });
    const w = items[0].getBoundingClientRect().width;
    if (bd < w * 0.9) { const g = Math.floor(best / 2); if (g !== cur) { cur = g; setStage(KEYS[g], true); } }
    else if (cur !== -1) { cur = -1; rest(); }
  });
  dock.addEventListener("pointerleave", () => { resetDock(); cur = -1; rest(); });
  items.forEach((item, i) => {
    item.addEventListener("focus", () => setStage(KEYS[Math.floor(i / 2)], true));
    item.addEventListener("blur", rest);
  });

})();
