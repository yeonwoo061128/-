/* 장바구니 (메인 · 상세 공용). 목록은 localStorage에 저장되어 두 페이지가 공유합니다. */
(function () {
  var KEY = "saform_cart_v1";
  var items = [];
  function load() { try { items = JSON.parse(localStorage.getItem(KEY) || "[]") || []; } catch (e) { items = []; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) {} }
  function won(n) { return n.toLocaleString("ko-KR") + "원"; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  // 이 페이지 기준 루트 경로 (상세페이지는 ../)
  var script = document.currentScript;
  var base = script && /\.\.\//.test(script.getAttribute("src") || "") ? "../" : "";

  var overlay = document.createElement("div");
  overlay.className = "cart-overlay"; overlay.id = "cartOverlay";
  var panel = document.createElement("aside");
  panel.className = "cart-panel"; panel.id = "cartPanel";
  panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "장바구니"); panel.setAttribute("aria-hidden", "true");
  panel.innerHTML =
    '<div class="cart-head"><h2>장바구니</h2><button type="button" class="cart-close" id="cartClose" aria-label="닫기">✕</button></div>' +
    '<ul class="cart-list" id="cartList"></ul>' +
    '<div class="cart-foot">' +
    '<div class="cart-total"><span>합계</span><strong id="cartTotal">0원</strong></div>' +
    '<p class="cart-note" id="cartNote"></p>' +
    '<button type="button" class="pill pill--dark cart-buy" id="cartBuy"><span class="pill-label">구매하기</span><span class="pill-arrow"></span></button>' +
    '</div>';
  document.body.appendChild(overlay);
  document.body.appendChild(panel);

  var listEl = panel.querySelector("#cartList");
  var totalEl = panel.querySelector("#cartTotal");
  var noteEl = panel.querySelector("#cartNote");
  var buyBtn = panel.querySelector("#cartBuy");

  function render() {
    var count = items.reduce(function (s, i) { return s + i.qty; }, 0);
    var total = items.reduce(function (s, i) { return s + i.qty * i.price; }, 0);
    document.querySelectorAll(".cart-count").forEach(function (el) { el.textContent = count; });
    totalEl.textContent = won(total);
    buyBtn.disabled = !items.length;
    if (!items.length) {
      listEl.innerHTML = '<li class="cart-empty">담긴 상품이 없어요.</li>';
      return;
    }
    listEl.innerHTML = items.map(function (i, idx) {
      var thumb = i.img ? '<img src="' + esc(base + i.img) + '" alt="" />' : '<span>이미지<br>준비중</span>';
      return '<li class="cart-item" data-i="' + idx + '">' +
        '<div class="cart-thumb">' + thumb + '</div>' +
        '<div class="cart-info"><p class="cart-name">' + esc(i.name) + '</p><p class="cart-price">' + won(i.price) + '</p>' +
        '<div class="cart-qty"><button type="button" data-act="minus" aria-label="수량 줄이기">−</button><b>' + i.qty + '</b><button type="button" data-act="plus" aria-label="수량 늘리기">+</button></div></div>' +
        '<button type="button" class="cart-remove" data-act="remove">삭제</button></li>';
    }).join("");
  }

  function open() {
    noteEl.textContent = "";
    panel.classList.add("is-open"); overlay.classList.add("is-open");
    panel.setAttribute("aria-hidden", "false");
  }
  function close() {
    panel.classList.remove("is-open"); overlay.classList.remove("is-open");
    panel.setAttribute("aria-hidden", "true");
  }

  listEl.addEventListener("click", function (e) {
    var btn = e.target.closest("button[data-act]"); if (!btn) return;
    var li = btn.closest(".cart-item"); var i = +li.dataset.i; var it = items[i]; if (!it) return;
    var act = btn.dataset.act;
    if (act === "plus") it.qty = Math.min(99, it.qty + 1);
    if (act === "minus") it.qty = Math.max(1, it.qty - 1);
    if (act === "remove") items.splice(i, 1);
    save(); render();
  });
  buyBtn.addEventListener("click", function () {
    if (!items.length) return;
    noteEl.textContent = "주문·결제 기능은 준비중입니다.";
  });
  overlay.addEventListener("click", close);
  panel.querySelector("#cartClose").addEventListener("click", close);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-cart-open]");
    if (b) { e.preventDefault(); open(); }
  });
  window.addEventListener("storage", function () { load(); render(); });

  function add(item) {
    load();
    var found = items.filter(function (i) { return i.id === item.id; })[0];
    if (found) found.qty = Math.min(99, found.qty + 1);
    else items.push({ id: item.id, name: item.name, price: item.price, img: item.img || "", qty: 1 });
    save(); render();
  }
  window.SaformCart = { add: add, open: open, close: close };

  load(); render();
})();
