/* ==========================================================
   ДЭЛГҮҮРИЙН НҮҮР ТАЛ (Storefront)
   Hash routing: #home, #shop, #shop-ring, #product-p01, #cart,
                 #checkout, #done, #track, #howto, #contact
   ========================================================== */
(function () {
  const { CFG, CATEGORIES, ORDER_STATUS, STATUS_FLOW, esc, money, catName, productImage, placeholderImage } = U;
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

  /* Нүүр хуудасны том очир — дэлгүүрийн лого санаагаар */
  const heroGem = `<svg viewBox="0 0 520 460" class="w-full h-full" role="img" aria-label="Алтлаг очир">
    <defs>
      <linearGradient id="hg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbeac0"/><stop offset=".5" stop-color="#d4af6a"/><stop offset="1" stop-color="#6e5226"/></linearGradient>
      <linearGradient id="hf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3dfae" stop-opacity=".35"/><stop offset="1" stop-color="#d4af6a" stop-opacity=".05"/></linearGradient>
      <radialGradient id="halo" cx=".5" cy=".45" r=".5"><stop offset="0" stop-color="#d4af6a" stop-opacity=".35"/><stop offset="1" stop-color="#d4af6a" stop-opacity="0"/></radialGradient>
      <linearGradient id="stand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2622"/><stop offset="1" stop-color="#121212"/></linearGradient>
    </defs>
    <circle class="gem-glow" cx="260" cy="190" r="200" fill="url(#halo)"/>
    <g stroke="#d4af6a" stroke-opacity=".25" stroke-width="1">
      <path d="M260 20 V0 M120 60 L95 35 M400 60 L425 35 M60 190 H25 M460 190 H495"/>
    </g>
    <ellipse cx="260" cy="410" rx="170" ry="26" fill="#000" opacity=".55"/>
    <path d="M110 392 Q260 352 410 392 L410 412 Q260 440 110 412 Z" fill="url(#stand)" stroke="#3a342c"/>
    <g stroke="url(#hg)" stroke-linejoin="round" fill="none">
      <path d="M130 160 L185 90 H335 L390 160 L260 360 Z" fill="url(#hf)" stroke-width="4"/>
      <path d="M130 160 H390" stroke-width="3"/>
      <path d="M185 90 L222 160 L260 90 L298 160 L335 90" stroke-width="2.5"/>
      <path d="M222 160 L260 360 L298 160" stroke-width="2.5"/>
      <path d="M130 160 L260 360 M390 160 L260 360" stroke-width="1.5" stroke-opacity=".6"/>
    </g>
    <path d="M200 104 L214 104 L196 150 Z" fill="#fff" opacity=".35"/>
    <g fill="#fff3d0"><path d="M405 92 l4 12 12 4 -12 4 -4 12 -4 -12 -12 -4 12 -4z" class="gem-glow"/><path d="M118 250 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z" opacity=".7"/></g>
  </svg>`;

  /* ---------------- НҮҮР ---------------- */
  async function renderHome() {
    const featured = state.products.filter(p => p.featured).slice(0, 8);
    const list = featured.length ? featured : state.products.slice(0, 8);
    app.innerHTML = `
    <section class="velvet border-b border-line">
      <div class="max-w-site mx-auto px-4 sm:px-6 py-10 sm:py-16 grid gap-8 md:grid-cols-[1fr_1.05fr] items-center">
        <div class="order-2 md:order-1 fade-in">
          <p class="text-gold text-[15px]">${esc(CFG.store.fullName)}</p>
          <h1 class="font-display text-[44px] sm:text-[60px] leading-[1.02] mt-2 font-semibold" style="text-wrap:balance">
            Оригинал гоёл, <span class="gold-text">Улаанбаатарт бэлэн</span>
          </h1>
          <p class="text-muted text-[17px] mt-5 max-w-[46ch]">${esc(CFG.store.intro)}</p>
          <div class="flex flex-wrap gap-3 mt-7">
            <a href="#shop" class="btn-gold">Дэлгүүр үзэх</a>
            <a href="${esc(CFG.store.instagramUrl)}" target="_blank" rel="noopener" class="btn-ghost">Instagram</a>
          </div>
          <ul class="mt-9 grid grid-cols-3 gap-3 max-w-md text-[13px] sm:text-[14px]">
            <li class="border-l border-gold/40 pl-3"><b class="block text-ink">100% оригинал</b><span class="text-muted">Өндөр чанар</span></li>
            <li class="border-l border-gold/40 pl-3"><b class="block text-ink">Бэлэн, захиалгат</b><span class="text-muted">Хоёр сонголт</span></li>
            <li class="border-l border-gold/40 pl-3"><b class="block text-ink">Тогтвортой үнэ</b><span class="text-muted">${esc(CFG.store.tagline)}</span></li>
          </ul>
        </div>
        <div class="order-1 md:order-2 aspect-[52/46] max-h-[460px] w-full">${heroGem}</div>
      </div>
    </section>

    <section class="max-w-site mx-auto px-4 sm:px-6 pt-12">
      <div class="flex items-end justify-between gap-4 mb-5">
        <h2 class="font-display text-[34px] sm:text-[40px] leading-none">Ангилал</h2>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        ${CATEGORIES.map(c => `
          <a href="#shop-${c.id}" class="group card overflow-hidden flex flex-col">
            <img src="${placeholderImage(c.id)}" alt="" class="aspect-[4/3] object-cover w-full opacity-90 group-hover:opacity-100 transition-opacity">
            <span class="px-4 py-3 flex items-center justify-between text-[15px]">${c.name}
              <span class="text-muted text-[13px]">${state.products.filter(p => p.category === c.id).length}</span></span>
          </a>`).join("")}
      </div>
    </section>

    <section class="max-w-site mx-auto px-4 sm:px-6 pt-14">
      <div class="flex items-end justify-between gap-4 mb-5">
        <h2 class="font-display text-[34px] sm:text-[40px] leading-none">Онцлох бараа</h2>
        <a href="#shop" class="text-gold text-[15px] hover:underline whitespace-nowrap">Бүгдийг үзэх →</a>
      </div>
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8">${list.map(productCard).join("")}</div>
    </section>

    <section id="howto" class="max-w-site mx-auto px-4 sm:px-6 pt-16">
      <h2 class="font-display text-[34px] sm:text-[40px] leading-none mb-6">Хэрхэн захиалах вэ</h2>
      <ol class="grid gap-4 md:grid-cols-3">
        ${[
          ["Бараагаа сонго", "Хэмжээ, тоо ширхэгээ сонгоод сагсандаа нэмнэ. Захиалгат бараа ирэх хугацаа нь бараан дээр бичигдсэн."],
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
      : `<div class="col-span-full">${emptyState("Бараа олдсонгүй", "Хайлтын үг эсвэл шүүлтүүрээ өөрчилж үзнэ үү.",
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
      <div class="mt-4 -mx-4 px-4 sm:mx-0 sm:px-0 flex gap-2 overflow-x-auto no-scrollbar pb-1">
        <button class="chip" data-cat="all">Бүгд</button>
        ${CATEGORIES.map(c => `<button class="chip" data-cat="${c.id}">${c.name}</button>`).join("")}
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

          <div class="mt-5 hidden md:flex items-center gap-3 flex-wrap">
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
          <a href="#checkout" class="btn-gold w-full mt-6 hide-m">Захиалах</a>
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
              <div class="field"><label for="f-name">Нэр *</label><input id="f-name" name="name" class="input" autocomplete="name" required><p class="err-msg" data-err="name"></p></div>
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
                <select id="f-district" name="district" class="input"><option value="">Сонгох</option>${CFG.delivery.districts.map(d => `<option>${esc(d)}</option>`).join("")}</select>
                <p class="err-msg" data-err="district"></p></div>
              <div class="field"><label for="f-address">Дэлгэрэнгүй хаяг *</label><input id="f-address" name="address" class="input" placeholder="Хороо, байр, орц, тоот" autocomplete="street-address"><p class="err-msg" data-err="address"></p></div>
            </div>
          </fieldset>

          <fieldset class="space-y-3">
            <legend class="font-display text-[26px] mb-3">Төлбөр</legend>
            <label class="choice"><input type="radio" name="payment" value="bank" checked>
              <span><b class="block">Дансаар шилжүүлэх</b><span class="text-muted text-[14px]">Захиалга өгсний дараа дансны мэдээлэл болон гүйлгээний утга харагдана</span></span></label>
            <label class="choice"><input type="radio" name="payment" value="qpay" ${CFG.payments.qpay ? "" : "disabled"}>
              <span><b class="block">QPay</b><span class="text-muted text-[14px]">${CFG.payments.qpay ? "QR кодоор төлөх" : "Тун удахгүй"}</span></span></label>
          </fieldset>

          <div class="field"><label for="f-note">Нэмэлт тэмдэглэл</label><textarea id="f-note" name="note" class="input" placeholder="Жишээ нь: хүргэлтийн цаг, бөгжний сийлбэрийн текст"></textarea></div>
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
          <button type="submit" id="placeBtn" class="btn-gold w-full mt-6 hide-m">Захиалга өгөх</button>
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
        state.products = await Store.listProducts();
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
    try { state.products = await Store.listProducts(); }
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
