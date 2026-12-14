/* 오브제 고르기: 하단 독(Dock) 아이콘에 호버하면 가운데에 벌 · 흰개미 · 나방 이미지가 나타남 */
(function () {
  const dock = document.getElementById("dock");
  const preview = document.getElementById("dockPreview");
  const img = document.getElementById("dockPreviewImg");
  const cap = document.getElementById("dockPreviewCap");
  if (!dock || !preview) return;
  const items = Array.from(dock.querySelectorAll(".dock-item"));

  // 아이콘 두 개씩 같은 이미지를 공유 (0·1 벌 / 2·3 흰개미 / 4·5 나방)
  const GROUPS = [
    { src: "assets/obj-bee-normal.png", caption: "허니비 · 벌", bg: "linear-gradient(135deg, #eef2e0, #c9d6ab)" },
    { src: "assets/obj-termite-normal.png", caption: "터마이트 · 흰개미", bg: "linear-gradient(135deg, #e8eff0, #bccdd0)" },
    { src: "assets/obj-moth-normal.png", caption: "모스 · 나방", bg: "linear-gradient(135deg, #f6f4ea, #dbe5e6)" },
  ];

  // 독 확대 · 물결 모션
  function moveDock(clientX) {
    const maxScale = 1.8, range = 130, maxLift = 35;
    items.forEach((item) => {
      const r = item.getBoundingClientRect();
      const d = Math.abs(clientX - (r.left + r.width / 2));
      const inf = Math.max(0, 1 - d / range);
      item.style.transform = `translateY(${-Math.pow(inf, 1.5) * maxLift}px) scale(${1 + inf * (maxScale - 1)})`;
    });
  }
  function resetDock() { items.forEach((item) => { item.style.transform = "translateY(0) scale(1)"; }); }
  let cur = -1;
  dock.addEventListener("pointermove", (e) => {
    moveDock(e.clientX);
    // 아이콘이 위로 솟아 커서 밑에서 빠져도 깜빡이지 않도록, 가장 가까운 아이콘 기준으로 미리보기를 정함
    let best = -1, bd = 1e9;
    items.forEach((it, i) => { const r = it.getBoundingClientRect(); const d = Math.abs(e.clientX - (r.left + r.width / 2)); if (d < bd) { bd = d; best = i; } });
    const w = items[0].getBoundingClientRect().width;
    if (bd < w * 0.9) { if (best !== cur) { cur = best; show(best); } } else if (cur !== -1) { cur = -1; hide(); }
  });
  dock.addEventListener("pointerleave", () => { resetDock(); cur = -1; hide(); });

  function show(i) {
    const g = GROUPS[Math.floor(i / 2)];
    img.src = g.src; img.alt = g.caption; cap.textContent = g.caption;
    preview.style.background = g.bg;
    preview.classList.add("show");
  }
  function hide() { preview.classList.remove("show"); }
  items.forEach((item, i) => {
    item.addEventListener("focus", () => show(i));
    item.addEventListener("blur", hide);
    item.addEventListener("click", () => { preview.classList.contains("show") ? hide() : show(i); });   // 터치 기기용
  });
})();
