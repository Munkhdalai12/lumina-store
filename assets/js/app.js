/* ==========================================================
   ДЭЛГҮҮРИЙН НҮҮР ТАЛ (Storefront)
   Hash routing: #home, #shop, #shop-ring, #product-p01, #cart,
                 #checkout, #done, #track, #howto, #contact
   ========================================================== */
(function () {
  // Өөр хуудасны дотор (iframe) нээгдсэн бол доод цэсийг толгойн хэсэгт шилжүүлнэ
  try {
    if (window.top !== window.self) {
      document.body.classList.add("in-frame");
      const tb = document.querySelector(".tabbar"), hd = document.querySelector("header");
      if (tb && hd) hd.appendChild(tb);
    }
  } catch { document.body.classList.add("in-frame"); }
  const { CFG, CATEGORIES, ORDER_STATUS, STATUS_FLOW, esc, money, catName, productImage, placeholderImage, rackImage } = U;
  const app = document.getElementById("app");

  const state = {
    products: [],
    cat: "all",
    q: "",
    avail: "all",
    sort: "new",
    lastOrder: null
  };
  try { state.lastOrder = JSON.parse(sessionStorage.getItem("lumina.lastOrder") || "null"); } catch {}

  /* ---------------- Жижиг бүрэлдэхүүнүүд ---------------- */
  // Бэлэн бараа дуусвал автоматаар "захиалгаар авах" болгоно
  const SOLDOUT_PREORDER_DAYS = 14;
  async function loadProducts() {
    const list = await Store.listProducts();
    for (const p of list) {
      if (p.availability === "ready" && !(p.stock > 0)) {
        p.availability = "preorder";
        p.preorderDays = p.preorderDays || SOLDOUT_PREORDER_DAYS;
        p.restock = true;
      }
    }
    return list;
  }
  function availBadge(p) {
    if (p.availability === "preorder") {
      return `<span class="badge badge-pre">Захиалгаар${p.preorderDays ? " · " + esc(p.preorderDays) + " хоног" : ""}</span>`;
    }
    return p.stock > 0
      ? `<span class="badge badge-ready">Бэлэн</span>`
      : `<span class="badge badge-out">Дууссан</span>`;
  }

  function productCard(p) {
    return `<a class="product-card fade-in" href="#product-${esc(p.id)}">
      <div class="ph"><img loading="lazy" src="${esc(productImage(p))}" alt="${esc(p.name)}"></div>
      <h3 class="mt-3 text-[15px] leading-snug">${esc(p.name)}</h3>
      <div class="mt-1.5 flex items-center justify-between gap-2 flex-wrap">
        <span class="price text-gold font-semibold">${money(p.price)}</span>${availBadge(p)}
      </div>
    </a>`;
  }

  function emptyState(title, text, cta = `<a href="#shop" class="btn-gold mt-6">Дэлгүүр үзэх</a>`) {
    return `<div class="card px-6 py-14 text-center max-w-lg mx-auto">
      <img src="assets/img/logo.svg" alt="" width="56" height="56" class="mx-auto opacity-80">
      <h2 class="font-display text-[30px] mt-4">${title}</h2>
      <p class="text-muted mt-2">${text}</p>${cta}</div>`;
  }

  const wrap = inner => `<section class="max-w-site mx-auto px-4 sm:px-6 py-10 sm:py-14 fade-in">${inner}</section>`;

  /* ---------------- НҮҮР = ӨЛГҮҮР (Rack) ----------------
     Бүх бараа алтлаг өлгүүрт өлгөөтэй. Дээр нь очиход томорно,
     дарахад "тайз" дээр томоор гарч, хэмжээг шошгоор сонгоно. */
  const HOOK = `<svg class="hook" viewBox="0 0 30 34" aria-hidden="true"><defs><linearGradient id="hk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbe9b8"/><stop offset="1" stop-color="#8a6a32"/></linearGradient></defs><path d="M15 34 V20 C15 13 22 12 22 6.5 C22 2 18 0 15 0 C11.5 0 9 2.5 9 5.5" fill="none" stroke="url(#hk)" stroke-width="2.4" stroke-linecap="round"/></svg>`;
  const HANGER = `<svg class="hook" viewBox="0 0 30 34" aria-hidden="true"><path d="M15 16 V9 C15 5 19 5 19 2.5 C19 .8 17.4 0 15.6 0 C13.6 0 12.5 1.2 12.5 2.6" fill="none" stroke="#d4af6a" stroke-width="2.2" stroke-linecap="round"/><path d="M15 16 L2 30 H28 Z" fill="none" stroke="#b8924f" stroke-width="2.4" stroke-linejoin="round"/></svg>`;
  const hookFor = p => (p.category === "apparel" ? HANGER : HOOK);
  const isPhoto = (p, i = 0) => !!(p.images && p.images[i]);
  // Ар талыг нь арилгасан зураг (PNG/WebP) — өөрөө өлгүүртэй тул бидний дэгээг зурахгүй
  const isCutout = (p, i = 0) => isPhoto(p, i) && /(\.(png|webp)(\?|$))|^data:image\/(png|webp)/i.test(p.images[i]);
  const pieceCls = (p, i = 0) => isCutout(p, i) ? " cutout" : isPhoto(p, i) ? " photo" : "";
  const priceLine = p => `${money(p.price)} · ${p.availability === "preorder" ? "Захиалгаар" : p.stock > 0 ? "Бэлэн" : "Дууссан"}`;

  let rackAC = null;
  const catCount = id => state.products.filter(p => id === "all" || p.category === id).length;
  const chipLabel = (name, n) => `${name}<span class="chip-n">${n}</span>`;
  function rackItems() {
    return state.products.filter(p => state.cat === "all" || p.category === state.cat);
  }

  async function renderHome() {
    const list = rackItems();
    app.innerHTML = `
    <section class="rack-home pt-6 sm:pt-10">
      <div class="max-w-site mx-auto px-4 sm:px-6 text-center">
        <p class="text-gold text-[13px] tracking-[.18em] uppercase">${esc(CFG.store.fullName)}</p>
        <h1 class="font-display text-[34px] sm:text-[46px] leading-[1.05] mt-2" style="text-wrap:balance">Өлгүүрээс сонгоорой</h1>
        <div class="chips-wrap mt-5 justify-center">
          <button class="chip" data-rcat="all" aria-pressed="${state.cat === "all"}">${chipLabel("Бүгд", catCount("all"))}</button>
          ${CATEGORIES.map(c => `<button class="chip${catCount(c.id) ? "" : " is-empty"}" data-rcat="${c.id}" aria-pressed="${state.cat === c.id}">${chipLabel(c.name, catCount(c.id))}</button>`).join("")}
        </div>
      </div>
      <div class="rack-wrap mt-10">
        <div class="rack-scroll" id="rackScroll">
          <ul class="rack" id="rack" style="--n:${Math.max(list.length, 6)}">
            <span class="rail" aria-hidden="true"></span>
            ${list.map((p, i) => `<li><button class="hang" style="--i:${i}" data-look="${esc(p.id)}" aria-label="${esc(p.name)}, ${esc(money(p.price))}">
              ${isCutout(p) ? "" : hookFor(p)}<span class="piece${pieceCls(p)}"><img src="${esc(rackImage(p))}" alt="" loading="lazy"></span>
            </button></li>`).join("")}
          </ul>
        </div>
        <button class="rack-arrow prev" data-rscroll="-1" aria-label="Өмнөх бараанууд"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg></button>
        <button class="rack-arrow next" data-rscroll="1" aria-label="Дараагийн бараанууд"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg></button>
        <div class="rack-progress" id="rackProgress" hidden><span></span></div>
        ${list.length ? "" : `<div class="text-center py-14 px-4"><p class="font-display text-[26px]">${esc(catName(state.cat))} удахгүй нэмэгдэнэ</p>
          <p class="text-muted mt-2">Одоогоор энэ ангилалд бэлэн бараа алга. Захиалгаар авах бол <a class="text-gold underline" href="tel:${esc(CFG.store.phone.replace(/\s/g, ""))}">${esc(CFG.store.phone)}</a> дугаарт залгаарай.</p></div>`}
      </div>
      <div class="rack-label max-w-site mx-auto px-4" aria-live="polite">
        <p id="rackName" class="font-display text-[24px] sm:text-[28px] leading-tight">&nbsp;</p>
        <p id="rackMeta" class="text-gold text-[15px] mt-1"><span class="hidden sm:inline">Зүүн, баруун тийш гүйлгэж бүх барааг үзээд, дарж сонгоно уу</span><span class="sm:hidden">Зүүн, баруун тийш гүйлгэж, бараан дээр дарна уу</span></p>
      </div>
      <div class="text-center mt-4 mb-10"><a href="#shop" class="btn-ghost">Бүх барааг жагсаалтаар харах</a></div>
      <div class="marquee" aria-hidden="true"><div class="track">${
        Array(2).fill(["ХЭЗЭЭ Ч ХЯМДРАЛ ЗАРЛАХГҮЙ", "100% ОРИГИНАЛ", "ШИНЭ БАРАА", "БЭЛЭН БОЛОН ЗАХИАЛГААР", "УЛААНБААТАР", "LUMINA"]
          .map(t => `<span>&nbsp;&nbsp;${t}&nbsp;&nbsp;·</span>`).join("")).join("")
      }</div></div>
    </section>

    <section id="howto" class="max-w-site mx-auto px-4 sm:px-6 pt-16">
      <h2 class="font-display text-[34px] sm:text-[40px] leading-none mb-6">Хэрхэн захиалах вэ</h2>
      <ol class="grid gap-4 md:grid-cols-3">
        ${[
          ["Бараагаа сонго", "Өлгүүрээс бараа дээр дарж хэмжээгээ шошгоноос сонгоод сагсандаа нэмнэ."],
          ["Захиалгаа баталгаажуул", "Нэр, утас, хүргэлтийн хаягаа оруулахад танд захиалгын код олгоно."],
          ["Дансаар төл", `Гүйлгээний утга дээр кодоо бичээд шилжүүлнэ. Төлбөр баталгаажмагц бид ${esc(CFG.store.phone)} дугаараас холбогдоно.`]
        ].map(([t, d], i) => `
          <li class="card p-6">
            <span class="font-display text-[44px] leading-none gold-text">${i + 1}</span>
            <h3 class="text-[17px] font-semibold mt-3">${t}</h3>
            <p class="text-muted mt-1.5 text-[15px]">${d}</p>
          </li>`).join("")}
      </ol>
    </section>`;

    // Хулгана/фокус дээр нэр, үнэ харуулах
    const nameEl = document.getElementById("rackName"), metaEl = document.getElementById("rackMeta");
    const defMeta = metaEl.innerHTML;
    const show = id => {
      const p = state.products.find(x => x.id === id);
      if (!p) { nameEl.innerHTML = "&nbsp;"; metaEl.innerHTML = defMeta; return; }
      nameEl.textContent = p.name; metaEl.textContent = priceLine(p);
    };
    const rack = document.getElementById("rack");
    rack.addEventListener("pointerover", e => { const b = e.target.closest("[data-look]"); if (b) show(b.dataset.look); });
    rack.addEventListener("pointerleave", () => show(null));
    rack.addEventListener("focusin", e => { const b = e.target.closest("[data-look]"); if (b) show(b.dataset.look); });

    // Өлгүүрийг зүүн/баруун тийш гүйлгэх
    rackAC?.abort(); rackAC = new AbortController();
    const sig = { signal: rackAC.signal };
    const sc = document.getElementById("rackScroll"), wrap = sc.parentElement;
    const prog = document.getElementById("rackProgress"), bar = prog.firstElementChild;
    const update = () => {
      const max = sc.scrollWidth - sc.clientWidth;
      wrap.classList.toggle("can-left", sc.scrollLeft > 4);
      wrap.classList.toggle("can-right", sc.scrollLeft < max - 4);
      prog.hidden = max <= 4;
      if (max > 4) bar.style.transform = `scaleX(${Math.min(1, (sc.clientWidth + sc.scrollLeft) / sc.scrollWidth)})`;
    };
    sc.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true, ...sig });
    sc.querySelectorAll("img").forEach(im => im.addEventListener("load", update, { once: true }));
    update(); requestAnimationFrame(update);
    // Хулганаар чирж гүйлгэх (утсанд хуруугаар шууд гүйлгэнэ)
    let drag = null;
    sc.addEventListener("pointerdown", e => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      drag = { x: e.clientX, left: sc.scrollLeft, moved: false };
    });
    window.addEventListener("pointermove", e => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) > 6) { drag.moved = true; sc.classList.add("dragging"); }
      if (drag.moved) sc.scrollLeft = drag.left - dx;
    }, sig);
    window.addEventListener("pointerup", () => {
      if (drag?.moved) { const stop = ev => { ev.stopPropagation(); ev.preventDefault(); }; sc.addEventListener("click", stop, { capture: true, once: true }); setTimeout(() => sc.removeEventListener("click", stop, true), 50); }
      drag = null; sc.classList.remove("dragging");
    }, sig);
    // Хулганы дугуйг босоо гүйлгэхэд өлгүүр хэвтээгээр гүйнэ (төгсгөлд нь хүрвэл хуудас үргэлжлэн гүйнэ)
    sc.addEventListener("wheel", e => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) return;
      const max = sc.scrollWidth - sc.clientWidth;
      if ((e.deltaY > 0 && sc.scrollLeft >= max - 2) || (e.deltaY < 0 && sc.scrollLeft <= 2)) return;
      e.preventDefault(); sc.scrollLeft += e.deltaY;
    }, { passive: false });

    app.onclick = e => {
      const c = e.target.closest("[data-rcat]");
      if (c) { state.cat = c.dataset.rcat; renderHome(); return; }
      const ar = e.target.closest("[data-rscroll]");
      if (ar) { sc.scrollBy({ left: Number(ar.dataset.rscroll) * sc.clientWidth * 0.8, behavior: "smooth" }); return; }
      const b = e.target.closest("[data-look]");
      if (b) openStage(b.dataset.look);
    };
  }

  /* ---------------- ТАЙЗ: нэг барааг томоор ---------------- */
  function openStage(id) {
    const list = rackItems().length ? rackItems() : state.products;
    let idx = Math.max(0, list.findIndex(p => p.id === id));
    let side = 0, size = "";
    const el = document.createElement("div");
    el.className = "stage";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    document.body.appendChild(el);
    document.body.style.overflow = "hidden";

    function draw() {
      const p = list[idx];
      const prev = list[(idx - 1 + list.length) % list.length], next = list[(idx + 1) % list.length];
      const sizes = p.sizes || [];
      if (!sizes.includes(size)) size = sizes.length === 1 ? sizes[0] : "";
      const soldOut = p.availability === "ready" && p.stock <= 0;
      const twoSides = (p.images && p.images.length > 1) || (!isPhoto(p) && p.category === "apparel");
      el.setAttribute("aria-label", p.name);
      el.innerHTML = `
        <div class="stage-top">
          <span class="text-muted text-[13px] tracking-[.14em] uppercase">${esc(catName(p.category))} · ${idx + 1}/${list.length}</span>
          <button class="btn-ghost btn-sm" data-s="close">Хаах ✕</button>
        </div>
        <div class="stage-main">
          <span class="stage-rail" aria-hidden="true"></span>
          <div class="ghost">${list.length > 1 ? `<div class="hook-sp" style="height:44px"></div><img src="${esc(rackImage(prev))}" alt="">` : ""}</div>
          <div class="hero-hang">
            ${isCutout(p, side) ? "" : hookFor(p).replace('class="hook"', 'class="hook" style="width:44px;height:50px"')}
            <div class="piece${pieceCls(p, side)}"><img id="stageImg" src="${esc(rackImage(p, side))}" alt="${esc(p.name)}"></div>
            ${sizes.length ? `<div class="tags" role="group" aria-label="Хэмжээ">${sizes.map((s, i) => `
              <button class="tag" style="--o:${i % 3}" data-size="${esc(s)}" aria-pressed="${s === size}" aria-label="Хэмжээ ${esc(s)}">
                <span class="str"></span><span class="card">${esc(s)}</span></button>`).join("")}</div>` : ""}
          </div>
          <div class="ghost">${list.length > 1 ? `<div style="height:44px"></div><img src="${esc(rackImage(next))}" alt="">` : ""}</div>
          ${list.length > 1 ? `<button class="stage-nav prev" data-s="prev" aria-label="Өмнөх">←</button><button class="stage-nav next" data-s="next" aria-label="Дараах">→</button>` : ""}
        </div>
        <div class="text-center px-5 pb-8 pt-4">
          <h2 class="font-display text-[28px] sm:text-[36px] leading-tight" style="text-wrap:balance">${esc(p.name)}</h2>
          <p class="text-gold mt-1 text-[16px]"><span class="price font-semibold">${money(p.price)}</span> · ${availBadge(p)}</p>
          ${twoSides ? `<div class="seg mt-4" role="group" aria-label="Тал"><button data-side="0" aria-pressed="${side === 0}">УРД</button><button data-side="1" aria-pressed="${side === 1}">АР</button></div>` : ""}
          <p id="stageErr" class="err-msg mt-2"></p>
          <div class="flex flex-wrap gap-3 justify-center mt-2">
            <button class="btn-gold" data-s="add" ${soldOut ? "disabled" : ""}>${soldOut ? "Дууссан" : sizes.length && !size ? "Хэмжээ сонгоод нэмэх" : "Сагсанд нэмэх"}</button>
            <a class="btn-ghost" href="#product-${esc(p.id)}" data-s="more">Дэлгэрэнгүй →</a>
          </div>
        </div>`;
      el.querySelector('[data-s="close"]').focus({ preventScroll: true });
    }

    function close() {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      el.remove();
    }
    function go(d) { idx = (idx + d + list.length) % list.length; side = 0; size = ""; draw(); }
    function onKey(e) {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    }
    document.addEventListener("keydown", onKey);

    // Утсан дээр хуруугаар шударч шилжих
    let sx = null;
    el.addEventListener("touchstart", e => { sx = e.touches[0].clientX; }, { passive: true });
    el.addEventListener("touchend", e => {
      if (sx == null) return;
      const dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 60 && !e.target.closest(".tags")) go(dx < 0 ? 1 : -1);
    });

    el.addEventListener("click", e => {
      const t = e.target.closest("[data-size]");
      if (t) { size = t.dataset.size; draw(); el.querySelector(`[data-size="${CSS.escape(size)}"]`)?.classList.add("swing"); return; }
      const sd = e.target.closest("[data-side]");
      if (sd) { side = +sd.dataset.side; draw(); return; }
      const a = e.target.closest("[data-s]");
      if (!a) { if (e.target === el) close(); return; }
      const s = a.dataset.s;
      if (s === "close") close();
      if (s === "prev") go(-1);
      if (s === "next") go(1);
      if (s === "more") close();
      if (s === "add") {
        const p = list[idx];
        if ((p.sizes || []).length && !size) {
          document.getElementById("stageErr").textContent = "Шошгоноос хэмжээгээ сонгоно уу";
          el.querySelectorAll(".tag").forEach(tg => { tg.classList.remove("swing"); void tg.offsetWidth; tg.classList.add("swing"); });
          return;
        }
        const inCart = Store.cart.get().filter(l => l.productId === p.id).reduce((n, l) => n + l.qty, 0);
        if (p.availability === "ready" && inCart + 1 > p.stock) { U.toast(`Үлдэгдэл ${p.stock} ширхэг`, "err"); return; }
        Store.cart.add(p.id, size, 1);
        U.toast("Сагсанд нэмэгдлээ", "ok", { href: "#cart", label: "Сагс үзэх" });
      }
    });
    draw();
  }

  /* ---------------- ДЭЛГҮҮР (каталог) ---------------- */
  function filtered() {
    const q = state.q.trim().toLowerCase();
    let list = state.products.filter(p =>
      (state.cat === "all" || p.category === state.cat) &&
      (state.avail === "all" ||
        (state.avail === "ready" && p.availability === "ready" && p.stock > 0) ||
        (state.avail === "preorder" && p.availability === "preorder")) &&
      (!q || (p.name + " " + (p.material || "") + " " + catName(p.category)).toLowerCase().includes(q))
    );
    const by = {
      new: (a, b) => String(b.createdAt).localeCompare(String(a.createdAt)),
      asc: (a, b) => a.price - b.price,
      desc: (a, b) => b.price - a.price
    }[state.sort];
    return list.sort(by);
  }

  function renderGrid() {
    const list = filtered();
    const grid = document.getElementById("grid");
    const count = document.getElementById("count");
    if (!grid) return;
    count.textContent = `${list.length} бараа`;
    grid.innerHTML = list.length
      ? list.map(productCard).join("")
      : `<div class="col-span-full">${state.cat !== "all" && !catCount(state.cat) && !state.q
          ? emptyState(`${esc(catName(state.cat))} удахгүй`, `Одоогоор энэ ангилалд бэлэн бараа алга. Захиалгаар авах бол ${esc(CFG.store.phone)} дугаарт залгаарай.`,
              `<button class="btn-ghost mt-6" data-action="clear-filters">Бүх бараа харах</button>`)
          : emptyState("Бараа олдсонгүй", "Хайлтын үг эсвэл шүүлтүүрээ өөрчилж үзнэ үү.",
              `<button class="btn-ghost mt-6" data-action="clear-filters">Шүүлтүүр арилгах</button>`)}</div>`;
    document.querySelectorAll("[data-cat]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.cat === state.cat)));
  }

  async function renderShop() {
    app.innerHTML = wrap(`
      <div class="flex items-end justify-between gap-4 flex-wrap">
        <h1 class="font-display text-[40px] sm:text-[48px] leading-none">Дэлгүүр</h1>
        <span id="count" class="text-muted text-[15px]"></span>
      </div>
      <div class="mt-6 grid grid-cols-2 gap-3 md:grid-cols-[1fr_auto_auto]">
        <input id="search" class="input col-span-2 md:col-span-1" type="search" placeholder="Бараа хайх… (жишээ нь: гинж, бөгж, hoodie)" value="${esc(state.q)}" aria-label="Бараа хайх">
        <select id="avail" class="input !text-[15px] md:w-44" aria-label="Бэлэн эсэх">
          <option value="all">Бүгд</option><option value="ready">Бэлэн байгаа</option><option value="preorder">Захиалгаар</option>
        </select>
        <select id="sort" class="input !text-[15px] md:w-48" aria-label="Эрэмбэлэх">
          <option value="new">Шинэ нь эхэнд</option><option value="asc">Үнэ: бага → их</option><option value="desc">Үнэ: их → бага</option>
        </select>
      </div>
      <div class="chips-wrap mt-4">
        <button class="chip" data-cat="all">${chipLabel("Бүгд", catCount("all"))}</button>
        ${CATEGORIES.map(c => `<button class="chip${catCount(c.id) ? "" : " is-empty"}" data-cat="${c.id}">${chipLabel(c.name, catCount(c.id))}</button>`).join("")}
      </div>
      <div id="grid" class="mt-8 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8"></div>`);
    document.getElementById("avail").value = state.avail;
    document.getElementById("sort").value = state.sort;
    document.getElementById("search").addEventListener("input", U.debounce(e => { state.q = e.target.value; renderGrid(); }, 150));
    document.getElementById("avail").addEventListener("change", e => { state.avail = e.target.value; renderGrid(); });
    document.getElementById("sort").addEventListener("change", e => { state.sort = e.target.value; renderGrid(); });
    renderGrid();
  }

  /* ---------------- БАРААНЫ ДЭЛГЭРЭНГҮЙ ---------------- */
  async function renderProduct(id) {
    const p = state.products.find(x => x.id === id);
    if (!p) { app.innerHTML = wrap(emptyState("Бараа олдсонгүй", "Энэ бараа зарагдаж дууссан эсвэл устгагдсан байж магадгүй.")); return; }

    const ready = p.availability === "ready";
    const soldOut = ready && p.stock <= 0;
    const maxQty = ready ? Math.max(1, p.stock) : 10;
    const imgs = p.images && p.images.length ? p.images : [placeholderImage(p.category)];
    const sel = { size: p.sizes && p.sizes.length === 1 ? p.sizes[0] : "", qty: 1, img: 0 };
    const related = state.products.filter(x => x.category === p.category && x.id !== p.id).slice(0, 4);

    app.innerHTML = wrap(`
      <nav class="text-[14px] text-muted mb-6"><a href="#shop" class="hover:text-gold">Дэлгүүр</a> /
        <a href="#shop-${esc(p.category)}" class="hover:text-gold">${esc(catName(p.category))}</a></nav>
      <div class="grid gap-8 md:gap-12 md:grid-cols-2">
        <div>
          <div class="card overflow-hidden aspect-square"><img id="mainImg" src="${esc(imgs[0])}" alt="${esc(p.name)}" class="w-full h-full object-cover"></div>
          ${imgs.length > 1 ? `<div class="flex gap-2 mt-3 overflow-x-auto no-scrollbar">${imgs.map((src, i) => `
            <button data-action="thumb" data-i="${i}" class="w-20 h-20 shrink-0 rounded-xl overflow-hidden border ${i === 0 ? "border-gold" : "border-line"}" aria-label="Зураг ${i + 1}">
              <img src="${esc(src)}" alt="" class="w-full h-full object-cover"></button>`).join("")}</div>` : ""}
        </div>
        <div>
          <div class="flex items-center gap-2 flex-wrap">${availBadge(p)}
            ${ready && p.stock > 0 && p.stock <= 3 ? `<span class="text-[13px] text-gold">Үлдэгдэл ${esc(p.stock)} ширхэг</span>` : ""}</div>
          <h1 class="font-display text-[36px] sm:text-[44px] leading-[1.05] mt-3" style="text-wrap:balance">${esc(p.name)}</h1>
          <p class="price text-[28px] text-gold font-semibold mt-3">${money(p.price)}</p>

          ${p.sizes && p.sizes.length ? `
          <div class="mt-6">
            <p class="text-[14px] text-muted mb-2">Хэмжээ сонгох</p>
            <div class="flex flex-wrap gap-2" id="sizes">${p.sizes.map(s =>
              `<button class="chip" data-action="size" data-size="${esc(s)}" aria-pressed="${s === sel.size}">${esc(s)}</button>`).join("")}</div>
            <p id="sizeErr" class="err-msg"></p>
          </div>` : ""}

          <div class="mt-5 flex items-center gap-3 flex-wrap">
            <div class="qty" aria-label="Тоо ширхэг">
              <button data-action="dec" aria-label="Хасах">−</button><span class="qtyv">1</span><button data-action="inc" aria-label="Нэмэх">+</button>
            </div>
            <button class="btn-gold" data-action="add" ${soldOut ? "disabled" : ""}>${soldOut ? "Дууссан" : "Сагсанд нэмэх"}</button>
            ${soldOut ? "" : `<button class="btn-ghost" data-action="buy">Шууд захиалах</button>`}
          </div>
          <div class="mbar">
            <div class="qty" aria-label="Тоо ширхэг">
              <button data-action="dec" aria-label="Хасах">−</button><span class="qtyv">1</span><button data-action="inc" aria-label="Нэмэх">+</button>
            </div>
            <button class="btn-gold" data-action="add" ${soldOut ? "disabled" : ""}>${soldOut ? "Дууссан" : "Сагсанд нэмэх"}</button>
          </div>
          ${p.restock ? `<p class="text-muted text-[14px] mt-3">Бэлэн нь дууссан тул захиалгаар авах боломжтой.</p>` : ""}
          ${soldOut ? `<p class="text-muted text-[14px] mt-3">Дахин ирэх эсэхийг <a class="text-gold underline" href="${esc(CFG.store.instagramUrl)}" target="_blank" rel="noopener">Instagram</a>-аар эсвэл ${esc(CFG.store.phone)} дугаараас асуугаарай.</p>` : ""}

          <dl class="mt-8 divide-y divide-[#2a2a2f] border-y border-line text-[15px]">
            ${p.material ? `<div class="py-3 grid grid-cols-[8.5rem_1fr] gap-3"><dt class="text-muted">Материал</dt><dd>${esc(p.material)}</dd></div>` : ""}
            <div class="py-3 grid grid-cols-[8.5rem_1fr] gap-3"><dt class="text-muted">Хүргэлт</dt>
              <dd>Улаанбаатарт ${money(CFG.delivery.ubFee)}${CFG.delivery.freeOver ? `, ${money(CFG.delivery.freeOver)}-өөс дээш үнэгүй` : ""}. Очиж авч болно.</dd></div>
            ${!ready ? `<div class="py-3 grid grid-cols-[8.5rem_1fr] gap-3"><dt class="text-muted">Ирэх хугацаа</dt><dd>Захиалснаас хойш ойролцоогоор ${esc(p.preorderDays || 14)} хоног</dd></div>` : ""}
          </dl>
          <p class="mt-6 text-[16px] leading-relaxed whitespace-pre-line">${esc(p.description)}</p>
        </div>
      </div>
      ${related.length ? `<h2 class="font-display text-[32px] mt-16 mb-5">Төстэй бараа</h2>
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8">${related.map(productCard).join("")}</div>` : ""}`);

    // Энэ хуудасны үйлдлүүд
    app.onclick = e => {
      const b = e.target.closest("[data-action]");
      if (!b) return;
      const a = b.dataset.action;
      if (a === "thumb") {
        sel.img = +b.dataset.i;
        document.getElementById("mainImg").src = imgs[sel.img];
        app.querySelectorAll('[data-action="thumb"]').forEach((t, i) => t.classList.toggle("border-gold", i === sel.img));
      }
      if (a === "size") {
        sel.size = b.dataset.size;
        app.querySelectorAll('[data-action="size"]').forEach(c => c.setAttribute("aria-pressed", String(c.dataset.size === sel.size)));
        document.getElementById("sizeErr").textContent = "";
      }
      if (a === "inc" || a === "dec") {
        sel.qty = Math.min(maxQty, Math.max(1, sel.qty + (a === "inc" ? 1 : -1)));
        app.querySelectorAll(".qtyv").forEach(q => { q.textContent = sel.qty; });
        if (a === "inc" && sel.qty === maxQty && ready) U.toast(`Үлдэгдэл ${p.stock} ширхэг`);
      }
      if (a === "add" || a === "buy") {
        if (p.sizes && p.sizes.length && !sel.size) {
          document.getElementById("sizeErr").textContent = "Хэмжээгээ сонгоно уу";
          document.getElementById("sizes").scrollIntoView({ behavior: "smooth", block: "center" });
          U.toast("Эхлээд хэмжээгээ сонгоно уу", "err");
          return;
        }
        const inCart = Store.cart.get().filter(l => l.productId === p.id).reduce((s, l) => s + l.qty, 0);
        if (ready && inCart + sel.qty > p.stock) { U.toast(`Сагсанд аль хэдийн ${inCart} ширхэг байна. Үлдэгдэл ${p.stock}.`, "err"); return; }
        if (inCart + sel.qty > 20) { U.toast("Нэг дор 20-оос олныг захиалах бол бидэнтэй холбогдоно уу", "err"); return; }
        Store.cart.add(p.id, sel.size, sel.qty);
        if (a === "buy") location.hash = "checkout";
        else U.toast("Сагсанд нэмэгдлээ", "ok", { href: "#cart", label: "Сагс үзэх" });
      }
    };
  }

  /* ---------------- САГС ---------------- */
  function cartLines() {
    return Store.cart.get().map(l => {
      const p = state.products.find(x => x.id === l.productId);
      return p ? { ...l, p } : null;
    }).filter(Boolean);
  }

  async function renderCart() {
    const lines = cartLines();
    if (!lines.length) { app.innerHTML = wrap(emptyState("Сагс хоосон байна", "Таалагдсан бараагаа сагсандаа нэмээрэй.")); return; }
    const subtotal = lines.reduce((s, l) => s + l.p.price * l.qty, 0);
    const d = CFG.delivery;
    app.innerHTML = wrap(`
      <h1 class="font-display text-[40px] sm:text-[48px] leading-none mb-8">Сагс</h1>
      <div class="grid gap-8 lg:grid-cols-[1fr_360px] items-start">
        <ul class="divide-y divide-[#2a2a2f] border-y border-line">
          ${lines.map(l => `
          <li class="py-5 grid grid-cols-[84px_1fr] sm:grid-cols-[96px_1fr_auto] gap-4 items-center">
            <a href="#product-${esc(l.p.id)}" class="block aspect-square rounded-xl overflow-hidden border border-line"><img src="${esc(productImage(l.p))}" alt="" class="w-full h-full object-cover"></a>
            <div>
              <a href="#product-${esc(l.p.id)}" class="hover:text-gold leading-snug block">${esc(l.p.name)}</a>
              <p class="text-muted text-[14px] mt-0.5">${l.size ? "Хэмжээ: " + esc(l.size) + " · " : ""}${money(l.p.price)}</p>
              <div class="flex items-center gap-3 mt-2">
                <div class="qty"><button data-action="q" data-d="-1" data-id="${esc(l.p.id)}" data-size="${esc(l.size)}" aria-label="Хасах">−</button><span>${l.qty}</span><button data-action="q" data-d="1" data-id="${esc(l.p.id)}" data-size="${esc(l.size)}" aria-label="Нэмэх">+</button></div>
                <button class="text-[14px] text-muted hover:text-[#ffb4b4]" data-action="rm" data-id="${esc(l.p.id)}" data-size="${esc(l.size)}">Устгах</button>
              </div>
            </div>
            <p class="price font-semibold col-start-2 sm:col-start-auto sm:text-right">${money(l.p.price * l.qty)}</p>
          </li>`).join("")}
        </ul>
        <aside class="card p-6 lg:sticky lg:top-24">
          <div class="flex justify-between"><span class="text-muted">Барааны дүн</span><span class="price">${money(subtotal)}</span></div>
          <p class="text-muted text-[14px] mt-3">Хүргэлт: Улаанбаатарт ${money(d.ubFee)}, орон нутагт ${money(d.ruralFee)}${d.freeOver ? `. ${money(d.freeOver)}-өөс дээш захиалгад үнэгүй` : ""}. Очиж авбал үнэгүй.</p>
          ${d.freeOver && subtotal < d.freeOver ? `<p class="text-[14px] text-gold mt-2">Үнэгүй хүргэлт хүртэл ${money(d.freeOver - subtotal)} дутуу.</p>` : ""}
          <a href="#checkout" class="btn-gold w-full mt-6">Захиалах</a>
          <a href="#shop" class="btn-ghost w-full mt-2">Үргэлжлүүлж үзэх</a>
        </aside>
      </div>
      <div class="mbar">
        <div class="leading-tight"><p class="text-muted text-[12px]">Барааны дүн</p><p class="price font-semibold text-gold text-[17px]">${money(subtotal)}</p></div>
        <a href="#checkout" class="btn-gold">Захиалах</a>
      </div>`);

    app.onclick = e => {
      const b = e.target.closest("[data-action]");
      if (!b) return;
      const { id, size } = b.dataset;
      if (b.dataset.action === "rm") { Store.cart.remove(id, size); renderCart(); }
      if (b.dataset.action === "q") {
        const line = Store.cart.get().find(l => l.productId === id && l.size === size);
        const p = state.products.find(x => x.id === id);
        const next = line.qty + Number(b.dataset.d);
        if (p.availability === "ready" && next > p.stock) { U.toast(`Үлдэгдэл ${p.stock} ширхэг`, "err"); return; }
        if (next > 20) { U.toast("Нэг дор 20-оос олныг захиалах бол бидэнтэй холбогдоно уу", "err"); return; }
        Store.cart.setQty(id, size, next);
        renderCart();
      }
    };
  }

  /* ---------------- ЗАХИАЛГА ӨГӨХ (Checkout) ---------------- */
  async function renderCheckout() {
    const lines = cartLines();
    if (!lines.length) { location.hash = "cart"; return; }
    const subtotal = lines.reduce((s, l) => s + l.p.price * l.qty, 0);

    app.innerHTML = wrap(`
      <h1 class="font-display text-[40px] sm:text-[48px] leading-none mb-8">Захиалга баталгаажуулах</h1>
      <form id="coForm" class="grid gap-8 lg:grid-cols-[1fr_380px] items-start" novalidate>
        <div class="space-y-8">
          <fieldset class="space-y-4">
            <legend class="font-display text-[26px] mb-3">Таны мэдээлэл</legend>
            <div class="grid gap-4 sm:grid-cols-2">
              <div class="field"><label for="f-name">Нэр *</label><input id="f-name" name="name" class="input" autocomplete="name" maxlength="80" required><p class="err-msg" data-err="name"></p></div>
              <div class="field"><label for="f-phone">Утасны дугаар *</label><input id="f-phone" name="phone" class="input" type="tel" inputmode="numeric" maxlength="12" autocomplete="tel" placeholder="99112233" required><p class="err-msg" data-err="phone"></p></div>
            </div>
          </fieldset>

          <fieldset class="space-y-3">
            <legend class="font-display text-[26px] mb-3">Хүргэлт</legend>
            <label class="choice"><input type="radio" name="delivery" value="delivery" checked>
              <span><b class="block">Хаягаар хүргүүлэх</b><span class="text-muted text-[14px]">Улаанбаатарт ${money(CFG.delivery.ubFee)}, орон нутагт ${money(CFG.delivery.ruralFee)}</span></span></label>
            <label class="choice"><input type="radio" name="delivery" value="pickup">
              <span><b class="block">Очиж авах</b><span class="text-muted text-[14px]">${esc(CFG.store.pickupAddress)}</span></span></label>
            <div id="addrBox" class="grid gap-4 sm:grid-cols-[220px_1fr] pt-2">
              <div class="field"><label for="f-district">Дүүрэг *</label>
                <select id="f-district" name="district" class="input"><option value="">Сонгох</option>${CFG.delivery.districts.map(d => `<option value="${esc(d)}">${esc(d)}</option>`).join("")}</select>
                <p class="err-msg" data-err="district"></p></div>
              <div class="field"><label for="f-address">Дэлгэрэнгүй хаяг *</label><input id="f-address" name="address" class="input" placeholder="Хороо, байр, орц, тоот" autocomplete="street-address" maxlength="300"><p class="err-msg" data-err="address"></p></div>
            </div>
          </fieldset>

          <fieldset class="space-y-3">
            <legend class="font-display text-[26px] mb-3">Төлбөр</legend>
            <label class="choice"><input type="radio" name="payment" value="bank" checked>
              <span><b class="block">Дансаар шилжүүлэх</b><span class="text-muted text-[14px]">Захиалга өгсний дараа дансны мэдээлэл болон гүйлгээний утга харагдана</span></span></label>
            <label class="choice"><input type="radio" name="payment" value="qpay" ${CFG.payments.qpay ? "" : "disabled"}>
              <span><b class="block">QPay</b><span class="text-muted text-[14px]">${CFG.payments.qpay ? "QR кодоор төлөх" : "Тун удахгүй"}</span></span></label>
          </fieldset>

          <div class="field"><label for="f-note">Нэмэлт тэмдэглэл</label><textarea id="f-note" name="note" class="input" maxlength="500" placeholder="Жишээ нь: хүргэлтийн цаг, бөгжний сийлбэрийн текст"></textarea></div>
        </div>

        <aside class="card p-6 lg:sticky lg:top-24">
          <h2 class="font-display text-[24px] mb-4">Таны захиалга</h2>
          <ul class="space-y-3 text-[15px]">${lines.map(l => `
            <li class="flex justify-between gap-3"><span>${esc(l.p.name)}${l.size ? ` <span class="text-muted">(${esc(l.size)})</span>` : ""} <span class="text-muted">× ${l.qty}</span></span><span class="price">${money(l.p.price * l.qty)}</span></li>`).join("")}
          </ul>
          <div class="border-t border-line mt-4 pt-4 space-y-2 text-[15px]">
            <div class="flex justify-between"><span class="text-muted">Барааны дүн</span><span class="price">${money(subtotal)}</span></div>
            <div class="flex justify-between"><span class="text-muted">Хүргэлт</span><span class="price" id="sumFee"></span></div>
            <div class="flex justify-between text-[18px] font-semibold pt-2"><span>Нийт</span><span class="price text-gold" id="sumTotal"></span></div>
          </div>
          <button type="submit" id="placeBtn" class="btn-gold w-full mt-6">Захиалга өгөх</button>
          <p class="text-muted text-[13px] mt-3">Захиалга өгснөөр бид таны утсаар холбогдож баталгаажуулна.</p>
        </aside>
      </form>
      <div class="mbar">
        <div class="leading-tight"><p class="text-muted text-[12px]">Нийт төлөх</p><p class="price font-semibold text-gold text-[17px]" id="sumTotal2"></p></div>
        <button type="submit" form="coForm" id="placeBtn2" class="btn-gold">Захиалга өгөх</button>
      </div>`);

    const form = document.getElementById("coForm");
    const val = n => (form.elements[n].value || "").trim();
    const method = () => form.elements.delivery.value;

    function updateSummary() {
      const fee = U.deliveryFee(subtotal, method(), val("district"));
      document.getElementById("sumFee").textContent = method() === "pickup" ? "Очиж авна" : (val("district") ? (fee ? money(fee) : "Үнэгүй") : "Дүүрэг сонгоно уу");
      document.getElementById("sumTotal").textContent = money(subtotal + fee);
      document.getElementById("sumTotal2").textContent = money(subtotal + fee);
      document.getElementById("addrBox").style.display = method() === "pickup" ? "none" : "";
    }
    form.addEventListener("change", updateSummary);
    updateSummary();

    function setErr(name, msg) {
      const p = form.querySelector(`[data-err="${name}"]`);
      if (p) p.textContent = msg || "";
      const inp = form.elements[name];
      if (inp && inp.classList) inp.classList.toggle("invalid", !!msg);
      return !msg;
    }

    form.addEventListener("submit", async e => {
      e.preventDefault();
      const pickup = method() === "pickup";
      const ok = [
        setErr("name", val("name").length >= 2 ? "" : "Нэрээ оруулна уу"),
        setErr("phone", U.isValidPhone(val("phone")) ? "" : "8 оронтой утасны дугаар оруулна уу"),
        setErr("district", pickup || val("district") ? "" : "Дүүргээ сонгоно уу"),
        setErr("address", pickup || val("address").length >= 5 ? "" : "Хаягаа дэлгэрэнгүй бичнэ үү")
      ].every(Boolean);
      if (!ok) {
        const first = form.querySelector(".invalid");
        if (first) { first.scrollIntoView({ behavior: "smooth", block: "center" }); first.focus({ preventScroll: true }); }
        return;
      }

      const btns = [document.getElementById("placeBtn"), document.getElementById("placeBtn2")];
      btns.forEach(b => { b.disabled = true; b.textContent = "Илгээж байна…"; });
      try {
        const order = await Store.placeOrder({
          customer: {
            name: val("name"), phone: val("phone"),
            district: pickup ? "" : val("district"), address: pickup ? "" : val("address"), note: val("note")
          },
          deliveryMethod: method(),
          paymentMethod: form.elements.payment.value,
          // Устсан/нуугдсан бараа сагсанд үлдсэн бол хасна
          lines: cartLines().map(l => ({ productId: l.productId, size: l.size, qty: l.qty }))
        });
        Store.cart.clear();
        state.lastOrder = order;
        try { sessionStorage.setItem("lumina.lastOrder", JSON.stringify(order)); } catch {}
        state.products = await loadProducts();
        window.I18N?.registerProducts(state.products);
        location.hash = "done";
      } catch (err) {
        U.toast(err.message || "Алдаа гарлаа", "err");
        btns.forEach(b => { b.disabled = false; b.textContent = "Захиалга өгөх"; });
      }
    });
  }

  /* ---------------- ЗАХИАЛГА АМЖИЛТТАЙ ---------------- */
  async function renderDone() {
    const o = state.lastOrder;
    if (!o) { location.hash = "home"; return; }
    const desc = `${o.code} ${o.customer ? o.customer.phone : ""}`.trim();
    const B = CFG.bank;
    const row = (label, value, copy) => `
      <div class="flex items-center justify-between gap-3 py-3 border-b border-line">
        <div><p class="text-muted text-[13px]">${label}</p><p class="text-[17px] font-semibold break-all">${esc(value)}</p></div>
        ${copy ? `<button class="btn-ghost btn-sm shrink-0" data-copy="${esc(copy)}">Хуулах</button>` : ""}
      </div>`;
    app.innerHTML = wrap(`
      <div class="max-w-2xl mx-auto">
        <div class="text-center">
          <img src="assets/img/logo.svg" alt="" width="64" height="64" class="mx-auto">
          <h1 class="font-display text-[40px] sm:text-[48px] leading-tight mt-4">Захиалга хүлээн авлаа</h1>
          <p class="text-muted mt-2">Захиалгын код</p>
          <p class="font-display text-[44px] gold-text font-semibold tracking-wide">${esc(o.code)}</p>
        </div>
        <div class="card p-6 mt-8">
          <h2 class="font-display text-[26px]">Дансаар шилжүүлэх</h2>
          <p class="text-muted text-[15px] mt-1">${esc(B.note)}</p>
          <div class="mt-3">
            ${row("Банк", B.bankName)}
            ${row("Дансны дугаар", B.accountNumber, B.accountNumber)}
            ${B.iban ? row("IBAN", B.iban, B.iban) : ""}
            ${row("Хүлээн авагч", B.accountHolder)}
            ${row("Төлөх дүн", money(o.total), String(o.total))}
            ${row("Гүйлгээний утга", desc, desc)}
          </div>
          <p class="text-[14px] text-muted mt-4">Төлбөр баталгаажмагц бид ${esc(CFG.store.phone)} дугаараас холбогдож хүргэлтийг тохирно.</p>
        </div>
        <div class="flex flex-wrap gap-3 justify-center mt-8">
          <a href="#track" class="btn-gold">Захиалгаа шалгах</a>
          <a href="#shop" class="btn-ghost">Дэлгүүр рүү буцах</a>
        </div>
      </div>`);
    app.onclick = e => {
      const b = e.target.closest("[data-copy]");
      if (b) U.copyText(b.dataset.copy);
    };
  }

  /* ---------------- ЗАХИАЛГА ШАЛГАХ ---------------- */
  function timeline(o) {
    if (o.status === "cancelled") {
      return `<p class="badge tone-red text-[14px] !px-3 !py-1.5">Захиалга цуцлагдсан</p>
        <p class="text-muted mt-3 text-[15px]">Асуух зүйл байвал ${esc(CFG.store.phone)} дугаарт холбогдоно уу.</p>`;
    }
    const idx = STATUS_FLOW.indexOf(o.status);
    const when = s => (o.history || []).filter(h => h.status === s).pop();
    return `<ol class="relative border-l border-line ml-2 space-y-6 mt-2">${STATUS_FLOW.map((s, i) => {
      const done = i <= idx, h = when(s);
      return `<li class="pl-6 relative">
        <span class="absolute -left-[7px] top-1.5 w-3.5 h-3.5 rounded-full ${done ? "bg-gold" : "bg-[#2a2a2f]"}"></span>
        <p class="${done ? "" : "text-muted"} ${i === idx ? "font-semibold" : ""}">${ORDER_STATUS[s].label}</p>
        ${h ? `<p class="text-muted text-[13px]">${U.fmtDate(h.at)}</p>` : ""}
      </li>`;
    }).join("")}</ol>`;
  }

  async function renderTrack() {
    const last = state.lastOrder;
    app.innerHTML = wrap(`
      <div class="max-w-xl mx-auto">
        <h1 class="font-display text-[40px] sm:text-[48px] leading-none">Захиалга шалгах</h1>
        <p class="text-muted mt-3">Захиалгын код болон захиалахдаа оруулсан утасны дугаараа бичнэ үү.</p>
        <form id="trackForm" class="card p-6 mt-6 grid gap-4 sm:grid-cols-[1fr_1fr_auto] items-end" novalidate>
          <div class="field"><label for="t-code">Захиалгын код</label><input id="t-code" class="input uppercase" placeholder="LM-XXXXXX" value="${last ? esc(last.code) : ""}"></div>
          <div class="field"><label for="t-phone">Утасны дугаар</label><input id="t-phone" class="input" inputmode="tel" placeholder="99112233" value="${last && last.customer ? esc(last.customer.phone) : ""}"></div>
          <button class="btn-gold">Шалгах</button>
        </form>
        <div id="trackResult" class="mt-6" aria-live="polite"></div>
      </div>`);
    const form = document.getElementById("trackForm");
    form.addEventListener("submit", async e => {
      e.preventDefault();
      const code = document.getElementById("t-code").value, phone = document.getElementById("t-phone").value;
      const out = document.getElementById("trackResult");
      if (!code.trim() || !phone.trim()) { out.innerHTML = `<p class="text-[#ffb4b4]">Код болон утасны дугаараа хоёуланг нь оруулна уу.</p>`; return; }
      try {
        const o = await Store.trackOrder(code, phone);
        out.innerHTML = o ? `<div class="card p-6 fade-in">
            <div class="flex justify-between items-baseline gap-3 flex-wrap">
              <h2 class="font-display text-[28px]">${esc(o.code)}</h2><span class="text-muted text-[14px]">${U.fmtDate(o.createdAt)}</span></div>
            <p class="text-muted text-[15px] mb-4">${o.items.map(i => `${esc(i.name)} × ${esc(i.qty)}`).join(", ")} · <span class="text-ink price">${money(o.total)}</span></p>
            ${timeline(o)}</div>`
          : `<p class="text-[#ffb4b4]">Захиалга олдсонгүй. Код болон утасны дугаараа дахин шалгана уу.</p>`;
      } catch (err) { out.innerHTML = `<p class="text-[#ffb4b4]">${esc(err.message)}</p>`; }
    });
    if (last) form.requestSubmit();
  }

  /* ---------------- ROUTER ---------------- */
  function setActiveNav(name) {
    const map = { checkout: "cart", done: "track", product: "shop" };
    const n = map[name] || name;
    document.querySelectorAll("[data-nav]").forEach(a =>
      a.classList.toggle(a.closest(".tabbar") ? "on" : "text-gold", a.dataset.nav === n));
    document.body.classList.toggle("has-mbar", !!app.querySelector(".mbar"));
  }

  async function route() {
    const h = decodeURIComponent(location.hash.slice(1)) || "home";

    if (h === "contact") { document.getElementById("contact").scrollIntoView({ behavior: "smooth" }); return; }

    app.onclick = null;
    try { state.products = await loadProducts(); window.I18N?.registerProducts(state.products); }
    catch (e) { app.innerHTML = wrap(emptyState("Холболтын алдаа", esc(e.message), "")); return; }

    let nav = h;
    if (h === "howto") { await renderHome(); nav = "home"; document.getElementById("howto").scrollIntoView(); setActiveNav(nav); return; }
    if (h.startsWith("product-")) { await renderProduct(h.slice(8)); nav = "shop"; }
    else if (h.startsWith("shop-")) { state.cat = h.slice(5); await renderShop(); nav = "shop"; }
    else if (h === "shop") { await renderShop(); }
    else if (h === "cart") await renderCart();
    else if (h === "checkout") await renderCheckout();
    else if (h === "done") await renderDone();
    else if (h === "track") await renderTrack();
    else { await renderHome(); nav = "home"; }
    setActiveNav(nav);
    window.scrollTo(0, 0);
  }

  /* Шүүлтүүрийн товчнууд (дэлгүүр хуудас) */
  document.addEventListener("click", e => {
    const c = e.target.closest("[data-cat]");
    if (c) {
      state.cat = c.dataset.cat;
      history.replaceState(null, "", state.cat === "all" ? "#shop" : "#shop-" + state.cat);
      renderGrid();
    }
    if (e.target.closest('[data-action="clear-filters"]')) {
      state.cat = "all"; state.q = ""; state.avail = "all";
      history.replaceState(null, "", "#shop");
      renderShop();
    }
  });

  /* ---------------- Header, footer ---------------- */
  function updateCartCount() {
    const n = Store.cart.count();
    document.querySelectorAll(".cart-count").forEach(el => {
      el.textContent = n;
      el.classList.toggle("hidden", n === 0);
    });
  }
  window.addEventListener("cart:change", updateCartCount);
  window.addEventListener("storage", e => {
    if (e.key === Store.KEYS.cart) updateCartCount();
    if (e.key === Store.KEYS.products) route(); // админ бараа өөрчилбөл шинэчилнэ
  });

  document.getElementById("callBtn").href = "tel:" + CFG.store.phoneRaw;

  /* Утсандаа апп болгон суулгах (Android Chrome) */
  let installEvt = null;
  window.addEventListener("beforeinstallprompt", e => {
    e.preventDefault(); installEvt = e;
    document.getElementById("installBtn").classList.remove("hidden");
  });
  document.getElementById("installBtn").addEventListener("click", async () => {
    if (!installEvt) return;
    installEvt.prompt();
    await installEvt.userChoice.catch(() => {});
    installEvt = null;
    document.getElementById("installBtn").classList.add("hidden");
  });

  if (CFG.demoMode) document.getElementById("demoBar").classList.remove("hidden");
  document.getElementById("year").textContent = new Date().getFullYear();
  document.getElementById("footIntro").textContent = CFG.store.intro + " " + CFG.store.tagline + ".";
  const S = CFG.store;
  document.getElementById("footContact").innerHTML = `
    <li><span class="text-muted">Утас:</span> <a class="hover:text-gold whitespace-nowrap" href="tel:${esc(S.phoneRaw)}">${esc(S.phone)}</a></li>
    <li><span class="text-muted">Instagram:</span> <a class="hover:text-gold break-all" href="${esc(S.instagramUrl)}" target="_blank" rel="noopener">${esc(S.instagramHandle)}</a></li>
    ${S.facebookUrl ? `<li><a class="hover:text-gold" href="${esc(S.facebookUrl)}" target="_blank" rel="noopener">Facebook</a></li>` : ""}
    <li><span class="text-muted">Цагийн хуваарь:</span> ${esc(S.hours)}</li>
    <li><span class="text-muted">Байршил:</span> ${esc(S.city)}</li>`;

  window.addEventListener("hashchange", route);
  // Дэлгүүрээс устсан барааг сагснаас цэвэрлэнэ
  Store.listProducts().then(list => {
    const ids = new Set(list.map(p => p.id));
    const lines = Store.cart.get();
    const kept = lines.filter(l => ids.has(l.productId));
    if (kept.length !== lines.length) Store.cart.set(kept);
  }).catch(() => {});
  updateCartCount();
  route();
})();
