/* ==========================================================
   АДМИН САМБАР
   Хяналт · Захиалга · Бараа · Нөөц/тохиргоо
   ========================================================== */
(function () {
  const { CFG, CATEGORIES, ORDER_STATUS, esc, money, catName, productImage } = U;
  const view = document.getElementById("view");
  const st = { tab: "dash", orders: [], products: [], oq: "", ostatus: "all", pq: "" };

  /* ---------------- Нэвтрэлт ---------------- */
  const isSb = Store.mode === "supabase";
  async function boot() {
    if (await Store.isLoggedIn()) return gate();
    document.getElementById("loginView").classList.remove("hidden");
    document.getElementById("emailField").classList.toggle("hidden", !isSb);
    document.getElementById("loginHint").textContent = isSb
      ? "Supabase Authentication хэсэгт үүсгэсэн админ хэрэглэгчээр нэвтэрнэ."
      : (CFG.demoMode ? "Туршилтын нууц үг: lumina2026 (config.js дээр заавал солино)." : "");
    document.getElementById("l-pass").focus();
  }
  document.getElementById("loginForm").addEventListener("submit", async e => {
    e.preventDefault();
    const ok = await Store.login(document.getElementById("l-email").value, document.getElementById("l-pass").value);
    if (!ok) { document.getElementById("loginErr").textContent = "Нууц үг буруу байна"; return; }
    document.getElementById("loginView").classList.add("hidden");
    gate();
  });

  /* ---------- 2 шаттай баталгаажуулалт ---------- */
  const mfaView = document.getElementById("mfaView"), mfaCard = document.getElementById("mfaCard");
  const brand = `<div class="flex items-center gap-2.5"><img src="assets/img/logo.svg" alt="" width="40" height="40">
    <span class="font-display text-[28px] gold-text font-semibold leading-none">Lumina</span></div>`;
  const codeField = `<div class="field mt-5"><label for="mfaCode">Апп дээрх 6 оронтой код</label>
    <input id="mfaCode" class="input text-center tracking-[.4em] text-[22px] font-mono" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]*" placeholder="••••••"></div>
    <p id="mfaErr" class="err-msg"></p>`;
  const outBtn = `<button type="button" class="block mx-auto text-[14px] text-muted hover:text-gold mt-5" data-mfa="out">Гарах</button>`;
  const mfaMsg = err => {
    const m = String(err?.message || err || "");
    if (/invalid|expired|totp/i.test(m)) return "Код буруу эсвэл хугацаа нь дууссан байна. Апп дээрх шинэ кодыг оруулна уу.";
    if (/rate|too many/i.test(m)) return "Хэт олон оролдлого хийлээ. Хэдэн минут хүлээгээд дахин оролдоно уу.";
    return "Алдаа гарлаа: " + m;
  };

  async function gate() {
    let s;
    try { s = await Store.mfaStatus(); }
    catch (e) { U.toast("Нэвтрэлтийг шалгаж чадсангүй: " + e.message, "err"); await Store.logout(); return boot(); }
    if (!s.required || s.level === "aal2") { mfaView.classList.add("hidden"); return showAdmin(); }
    document.getElementById("loginView").classList.add("hidden");
    mfaView.classList.remove("hidden");
    if (s.factorId) showMfaCode(s.factorId); else showMfaEnroll();
  }

  function wireCode(factorId, btnLabel) {
    const inp = document.getElementById("mfaCode"), err = document.getElementById("mfaErr"), btn = document.getElementById("mfaGo");
    let busy = false;
    const go = async () => {
      const code = inp.value.replace(/\D/g, "");
      if (code.length !== 6) { err.textContent = "6 оронтой кодоо оруулна уу"; return; }
      if (busy) return; busy = true; btn.disabled = true; btn.textContent = "Шалгаж байна…"; err.textContent = "";
      try { await Store.mfaVerify(factorId, code); U.toast("Баталгаажлаа"); mfaView.classList.add("hidden"); showAdmin(); }
      catch (e) { err.textContent = mfaMsg(e); inp.value = ""; inp.focus(); }
      finally { busy = false; btn.disabled = false; btn.textContent = btnLabel; }
    };
    inp.addEventListener("input", () => { inp.value = inp.value.replace(/\D/g, "").slice(0, 6); if (inp.value.length === 6) go(); });
    mfaCard.onsubmit = e => { e.preventDefault(); go(); };
    btn.addEventListener("click", go);
    mfaCard.onclick = async e => {
      const b = e.target.closest("[data-mfa]");
      if (!b) return;
      if (b.dataset.mfa === "out") { await Store.logout(); location.reload(); }
      if (b.dataset.mfa === "copy") U.copyText(b.dataset.v, "Түлхүүрийг хууллаа");
    };
    inp.focus();
  }

  function showMfaCode(factorId) {
    mfaCard.innerHTML = `${brand}
      <h1 class="font-display text-[28px] mt-5 leading-tight">Баталгаажуулах код</h1>
      <p class="text-muted text-[15px] mt-1">Утсан дээрх Google Authenticator аппыг нээж, <b>Lumina</b>-ийн 6 оронтой кодыг оруулна уу.</p>
      ${codeField}
      <button type="button" id="mfaGo" class="btn-gold w-full mt-3">Нэвтрэх</button>
      <p class="text-muted text-[13px] mt-4">Утсаа гээсэн бол: Supabase → Authentication → Users → өөрийн хэрэглэгч → MFA factor-ыг устгаад дахин тохируулна.</p>
      ${outBtn}`;
    wireCode(factorId, "Нэвтрэх");
  }

  async function showMfaEnroll() {
    mfaCard.innerHTML = `${brand}<p class="text-muted mt-6">Бэлтгэж байна…</p>`;
    let en;
    try { en = await Store.mfaEnroll(); }
    catch (e) { mfaCard.innerHTML = `${brand}<p class="err-msg mt-6">${esc(mfaMsg(e))}</p>${outBtn}`;
      mfaCard.onclick = async ev => { if (ev.target.closest('[data-mfa="out"]')) { await Store.logout(); location.reload(); } }; return; }
    const secret = (en.secret || "").replace(/(.{4})/g, "$1 ").trim();
    mfaCard.innerHTML = `${brand}
      <h1 class="font-display text-[26px] mt-5 leading-tight">2 шаттай баталгаажуулалт тохируулах</h1>
      <p class="text-muted text-[14px] mt-1">Нэг удаа тохируулна. Дараа нь нэвтрэх бүрт нууц үгийн дараа утсан дээрх кодыг оруулна.</p>
      <ol class="mt-5 grid gap-4 text-[15px]">
        <li><b>1.</b> Утсандаа <b>Google Authenticator</b> (эсвэл Microsoft Authenticator) аппыг App Store / Play Store-оос суулгана.</li>
        <li><b>2.</b> Апп дээр <b>+</b> дараад доорх QR кодыг уншуулна.
          <div class="mt-3 grid place-items-center"><img src="${esc(en.qr)}" alt="2FA QR код" width="180" height="180" class="rounded-xl bg-white p-2"></div>
          <p class="text-muted text-[13px] mt-3">Энэ утсаараа нээсэн бол QR уншуулах боломжгүй тул: <a class="text-gold underline" href="${esc(en.uri)}">аппаар нээх</a>, эсвэл апп дээр "Түлхүүр оруулах" сонгоод доорх кодыг бичнэ.</p>
          <div class="card p-3 mt-2 flex gap-2 items-center"><code class="flex-1 text-[13px] break-all">${esc(secret)}</code>
            <button type="button" class="btn-ghost btn-sm" data-mfa="copy" data-v="${esc(en.secret)}">Хуулах</button></div>
        </li>
        <li><b>3.</b> Апп дээр гарч ирсэн 6 оронтой кодыг энд оруулна.</li>
      </ol>
      ${codeField}
      <button type="button" id="mfaGo" class="btn-gold w-full mt-3">Баталгаажуулж идэвхжүүлэх</button>
      ${outBtn}`;
    wireCode(en.factorId, "Баталгаажуулж идэвхжүүлэх");
  }
  document.getElementById("logoutBtn").addEventListener("click", async () => { await Store.logout(); location.reload(); });

  async function showAdmin() {
    document.getElementById("adminView").classList.remove("hidden");
    await load();
    render();
    startOrderWatch();
  }

  /* ---------------- Шинэ захиалгын мэдэгдэл ---------------- */
  let seenCodes = null, watching = false, unseen = 0, audioCtx = null;
  const baseTitle = document.title;
  const NKEY = "lumina.notify";
  const notifyOn = () => { try { return localStorage.getItem(NKEY) === "1"; } catch { return false; } };

  function chime() {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const t = audioCtx.currentTime;
      [[880, 0], [1320, 0.16], [1760, 0.32]].forEach(([f, d]) => {
        const o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.type = "sine"; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(0.25, t + d + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.5);
        o.connect(g).connect(audioCtx.destination); o.start(t + d); o.stop(t + d + 0.55);
      });
    } catch {}
  }

  // Android Chrome дээр мэдэгдэл зөвхөн service worker-ээр харагддаг
  let swPromise = null;
  function swReg() {
    if (!("serviceWorker" in navigator)) return Promise.resolve(null);
    swPromise = swPromise || navigator.serviceWorker.register("sw.js").then(() => navigator.serviceWorker.ready).catch(() => null);
    return swPromise;
  }
  if ("serviceWorker" in navigator) navigator.serviceWorker.addEventListener("message", e => {
    if (e.data?.type === "open-orders") { st.tab = "orders"; render(); }
  });

  function updateNotifyBtn() {
    const b = document.getElementById("notifyBtn"), l = document.getElementById("notifyLbl");
    const on = notifyOn();
    b.setAttribute("aria-pressed", String(on));
    b.classList.toggle("text-gold", on);
    l.textContent = on ? "Мэдэгдэл асаалттай" : "Мэдэгдэл асаах";
  }

  document.getElementById("notifyBtn").addEventListener("click", async () => {
    if (notifyOn()) {
      try { localStorage.setItem(NKEY, "0"); } catch {}
      updateNotifyBtn(); U.toast("Мэдэгдэл унтарлаа"); return;
    }
    chime(); // утсан дээр дуу тоглуулахын тулд эхний дарах үйлдэл шаардлагатай
    let perm = "unsupported";
    if ("Notification" in window) { try { perm = await Notification.requestPermission(); } catch { perm = Notification.permission; } }
    try { localStorage.setItem(NKEY, "1"); } catch {}
    swReg();
    updateNotifyBtn();
    U.toast(perm === "granted"
      ? "Мэдэгдэл асаалаа. Шинэ захиалга ирэхэд дуу гарч, мэдэгдэл харагдана."
      : "Дууны мэдэгдэл асаалаа. Хөтөч дэлгэцийн мэдэгдлийг зөвшөөрөөгүй тул зөвхөн энэ хуудас дээр харагдана.");
  });

  function announce(newOrders) {
    unseen += newOrders.length;
    const o = newOrders[0];
    const msg = newOrders.length > 1 ? `${newOrders.length} шинэ захиалга ирлээ`
      : `Шинэ захиалга ${o.code} · ${o.customer?.name || ""} · ${U.money(o.total)}`;
    U.toast(msg, "ok", { label: "Харах", href: "#", onClick: () => { st.tab = "orders"; render(); } });
    document.title = `(${unseen}) Шинэ захиалга — ${baseTitle}`;
    if (!notifyOn()) return;
    chime();
    try { navigator.vibrate?.([200, 100, 200]); } catch {}
    if ("Notification" in window && Notification.permission === "granted" && document.visibilityState !== "visible") {
      const opts = { body: msg, icon: "assets/img/icon-192.png", badge: "assets/img/icon-192.png", tag: "lumina-order", renotify: true, vibrate: [200, 100, 200] };
      swReg().then(reg => {
        if (reg) return reg.showNotification("Lumina: шинэ захиалга", opts);
        const n = new Notification("Lumina: шинэ захиалга", opts);
        n.onclick = () => { window.focus(); st.tab = "orders"; render(); n.close(); };
      }).catch(() => {});
    }
  }

  async function checkNewOrders() {
    const before = seenCodes;
    try { await load(); } catch { return; }
    const codes = new Set(st.orders.map(o => o.code));
    if (before) {
      const fresh = st.orders.filter(o => !before.has(o.code));
      if (fresh.length) { announce(fresh); render(); }
    }
    seenCodes = codes;
  }

  function startOrderWatch() {
    seenCodes = new Set(st.orders.map(o => o.code));
    updateNotifyBtn();
    if (notifyOn()) swReg();
    if (watching) return;
    watching = true;
    try { Store.subscribeOrders(() => checkNewOrders()); } catch {}
    // Realtime тасарсан тохиолдолд 30 секунд тутам шалгана
    setInterval(() => { if (document.visibilityState === "visible" || notifyOn()) checkNewOrders(); }, 30000);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") { unseen = 0; document.title = baseTitle; checkNewOrders(); }
    });
  }

  async function load() {
    [st.orders, st.products] = await Promise.all([Store.listOrders(), Store.listProducts({ includeInactive: true })]);
    const n = st.orders.filter(o => o.status === "new").length;
    const b = document.getElementById("newBadge");
    b.textContent = n; b.className = n ? "ml-1 badge tone-gold" : "hidden";
    if (Store.mode === "supabase") Store.listConversations().then(cs => {
      const w = cs.filter(c => c.paused).length, bb = document.getElementById("botBadge");
      bb.textContent = w; bb.className = w ? "ml-1 badge tone-gold" : "hidden";
    }).catch(() => {});
  }

  document.getElementById("tabs").addEventListener("click", e => {
    const t = e.target.closest("[data-tab]");
    if (t) { st.tab = t.dataset.tab; render(); }
  });

  function render() {
    document.querySelectorAll("[data-tab]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.tab === st.tab)));
    view.onclick = null; view.oninput = null; view.onchange = null;
    ({ dash: renderDash, orders: renderOrders, products: renderProducts, bot: renderBot, settings: renderSettings })[st.tab]();
  }

  const statusBadge = s => `<span class="badge tone-${ORDER_STATUS[s].tone}">${ORDER_STATUS[s].label}</span>`;
  const h1 = t => `<h1 class="font-display text-[36px] sm:text-[42px] leading-none mb-6">${t}</h1>`;

  /* ---------------- ХЯНАЛТ ---------------- */
  function renderDash() {
    const valid = st.orders.filter(o => o.status !== "cancelled");
    const today = valid.filter(o => U.isToday(o.createdAt));
    const pending = st.orders.filter(o => o.status === "new");
    const low = st.products.filter(p => p.active !== false && p.availability === "ready" && p.stock <= 2);
    const sold = {};
    valid.forEach(o => o.items.forEach(i => { sold[i.name] = (sold[i.name] || 0) + i.qty; }));
    const top = Object.entries(sold).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const max = top.length ? top[0][1] : 1;

    const stat = (label, value, sub) => `<div class="card p-5">
      <p class="text-muted text-[14px]">${label}</p>
      <p class="font-display text-[clamp(30px,4vw,40px)] leading-tight mt-1 price">${value}</p>
      <p class="text-muted text-[13px]">${sub}</p></div>`;

    view.innerHTML = `${h1("Хяналт")}
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        ${stat("Өнөөдрийн захиалга", today.length, money(today.reduce((s, o) => s + o.total, 0)))}
        ${stat("Шинэ, төлбөр хүлээж буй", pending.length, "шалгах шаардлагатай")}
        ${stat("Нийт борлуулалт", money(valid.reduce((s, o) => s + o.total, 0)), `${valid.length} захиалга (цуцалснаас бусад)`)}
        ${stat("Үлдэгдэл цөөн", low.length, "2 ба түүнээс бага")}
      </div>
      <div class="grid gap-4 lg:grid-cols-2 mt-6">
        <section class="card p-5">
          <div class="flex justify-between items-center mb-3"><h2 class="font-display text-[24px]">Сүүлийн захиалгууд</h2>
            <button class="text-gold text-[14px]" data-go="orders">Бүгд →</button></div>
          ${st.orders.length ? `<ul class="divide-y divide-[#2a2a2f]">${st.orders.slice(0, 6).map(o => `
            <li class="py-3 flex items-center justify-between gap-3">
              <button class="text-left" data-detail="${esc(o.code)}"><b class="block">${esc(o.code)}</b>
                <span class="text-muted text-[13px]">${esc(o.customer.name)} · ${U.fmtDate(o.createdAt)}</span></button>
              <span class="flex items-center gap-2 flex-wrap justify-end"><span class="price">${money(o.total)}</span>${statusBadge(o.status)}</span>
            </li>`).join("")}</ul>` : `<p class="text-muted">Одоогоор захиалга алга. Дэлгүүрээс туршилтын захиалга өгч үзээрэй.</p>`}
        </section>
        <section class="card p-5">
          <h2 class="font-display text-[24px] mb-3">Их зарагдсан</h2>
          ${top.length ? top.map(([name, q]) => `
            <div class="mb-3"><div class="flex justify-between text-[14px] gap-3"><span class="truncate">${esc(name)}</span><span class="price text-muted">${q} ш</span></div>
            <div class="h-2 rounded-full bg-[#222] mt-1"><div class="h-2 rounded-full bg-gold" style="width:${(q / max) * 100}%"></div></div></div>`).join("")
            : `<p class="text-muted">Борлуулалтын мэдээлэл хараахан алга.</p>`}
          <h2 class="font-display text-[24px] mt-6 mb-3">Үлдэгдэл цөөн бараа</h2>
          ${low.length ? `<ul class="space-y-2 text-[15px]">${low.map(p => `<li class="flex justify-between gap-3">
              <button class="text-left hover:text-gold" data-edit="${esc(p.id)}">${esc(p.name)}</button>
              <span class="badge ${p.stock ? "tone-gold" : "tone-red"}">${p.stock} ш</span></li>`).join("")}</ul>`
            : `<p class="text-muted">Бүх бэлэн барааны үлдэгдэл хангалттай.</p>`}
        </section>
      </div>`;
    view.onclick = e => {
      const go = e.target.closest("[data-go]"); if (go) { st.tab = go.dataset.go; render(); }
      const d = e.target.closest("[data-detail]"); if (d) orderModal(d.dataset.detail);
      const ed = e.target.closest("[data-edit]"); if (ed) productModal(st.products.find(p => p.id === ed.dataset.edit));
    };
  }

  /* ---------------- ЗАХИАЛГА ---------------- */
  function filteredOrders() {
    const q = st.oq.trim().toLowerCase();
    return st.orders.filter(o =>
      (st.ostatus === "all" || o.status === st.ostatus) &&
      (!q || [o.code, o.customer.name, o.customer.phone].join(" ").toLowerCase().includes(q)));
  }

  function ordersTable() {
    const list = filteredOrders();
    if (!list.length) return `<p class="text-muted card p-8 text-center">Тохирох захиалга олдсонгүй.</p>`;
    return `<div class="card px-3 sm:px-4"><table class="tbl stack">
      <thead><tr><th>Код</th><th>Огноо</th><th>Захиалагч</th><th>Утас</th><th class="num">Дүн</th><th>Төлөв</th><th></th></tr></thead>
      <tbody>${list.map(o => `<tr>
        <td><b>${esc(o.code)}</b></td>
        <td class="whitespace-nowrap">${U.fmtDate(o.createdAt)}</td>
        <td>${esc(o.customer.name)}<span class="block text-muted text-[13px]">${o.deliveryMethod === "pickup" ? "Очиж авна" : esc(o.customer.district)}</span></td>
        <td class="whitespace-nowrap">${esc(o.customer.phone)}</td>
        <td class="num">${money(o.total)}</td>
        <td><select class="input !min-h-[38px] !py-1 !text-[14px] w-[190px]" data-status="${esc(o.code)}" aria-label="Төлөв өөрчлөх">
          ${Object.entries(ORDER_STATUS).map(([k, v]) => `<option value="${k}" ${k === o.status ? "selected" : ""}>${v.label}</option>`).join("")}</select></td>
        <td><button class="btn-ghost btn-sm" data-detail="${esc(o.code)}">Дэлгэрэнгүй</button></td>
      </tr>`).join("")}</tbody></table></div>`;
  }

  function renderOrders() {
    view.innerHTML = `${h1("Захиалга")}
      <div class="grid gap-3 md:grid-cols-[1fr_auto] mb-4">
        <input id="oq" class="input" type="search" placeholder="Код, нэр, утасны дугаараар хайх" value="${esc(st.oq)}">
        <button class="btn-ghost" data-act="csv">CSV татах</button>
      </div>
      <div class="flex gap-2 overflow-x-auto no-scrollbar pb-2 mb-4">
        <button class="chip" data-os="all" aria-pressed="${st.ostatus === "all"}">Бүгд (${st.orders.length})</button>
        ${Object.entries(ORDER_STATUS).map(([k, v]) => `<button class="chip" data-os="${k}" aria-pressed="${st.ostatus === k}">${v.label} (${st.orders.filter(o => o.status === k).length})</button>`).join("")}
      </div>
      <div id="otable">${ordersTable()}</div>`;

    view.oninput = U.debounce(e => {
      if (e.target.id === "oq") { st.oq = e.target.value; document.getElementById("otable").innerHTML = ordersTable(); }
    }, 150);
    view.onchange = async e => {
      const s = e.target.closest("[data-status]");
      if (!s) return;
      const next = s.value;
      if (next === "cancelled" && !(await U.confirmBox("Захиалгыг цуцлах уу? Бэлэн барааны үлдэгдэл буцаж нэмэгдэнэ.", "Цуцлах", true))) {
        s.value = st.orders.find(o => o.code === s.dataset.status).status; return;
      }
      await Store.updateOrderStatus(s.dataset.status, next);
      await load();
      U.toast(`${s.dataset.status}: ${ORDER_STATUS[next].label}`);
      renderOrders();
    };
    view.onclick = e => {
      const os = e.target.closest("[data-os]");
      if (os) { st.ostatus = os.dataset.os; renderOrders(); }
      const d = e.target.closest("[data-detail]"); if (d) orderModal(d.dataset.detail);
      if (e.target.closest('[data-act="csv"]')) exportCsv();
    };
  }

  function orderModal(code) {
    const o = st.orders.find(x => x.code === code);
    if (!o) return;
    const c = o.customer;
    const m = openModal(`
      <div class="flex justify-between items-start gap-3">
        <div><h2 class="font-display text-[30px] leading-none">${esc(o.code)}</h2><p class="text-muted text-[14px] mt-1">${U.fmtDate(o.createdAt)}</p></div>
        ${statusBadge(o.status)}
      </div>
      <dl class="grid grid-cols-[7.5rem_1fr] gap-x-3 gap-y-2 text-[15px] mt-5">
        <dt class="text-muted">Захиалагч</dt><dd>${esc(c.name)}</dd>
        <dt class="text-muted">Утас</dt><dd class="flex items-center gap-2 flex-wrap">${esc(c.phone)} <button class="btn-ghost btn-sm" data-copy="${esc(c.phone)}">Хуулах</button></dd>
        <dt class="text-muted">Хүргэлт</dt><dd>${o.deliveryMethod === "pickup" ? "Очиж авна" : `${esc(c.district)}, ${esc(c.address)}`}</dd>
        <dt class="text-muted">Төлбөр</dt><dd>${o.paymentMethod === "qpay" ? "QPay" : "Дансаар"}</dd>
        ${c.note ? `<dt class="text-muted">Тэмдэглэл</dt><dd class="whitespace-pre-line">${esc(c.note)}</dd>` : ""}
      </dl>
      <table class="tbl mt-5"><thead><tr><th>Бараа</th><th class="num">Тоо</th><th class="num">Дүн</th></tr></thead><tbody>
        ${o.items.map(i => `<tr><td>${esc(i.name)}${i.size ? ` <span class="text-muted">(${esc(i.size)})</span>` : ""}${i.fromStock ? "" : ` <span class="badge badge-pre">захиалгат</span>`}</td><td class="num">${i.qty}</td><td class="num">${money(i.price * i.qty)}</td></tr>`).join("")}
        <tr><td class="text-muted">Хүргэлт</td><td></td><td class="num">${money(o.deliveryFee)}</td></tr>
        <tr><td><b>Нийт</b></td><td></td><td class="num"><b class="text-gold">${money(o.total)}</b></td></tr>
      </tbody></table>
      <h3 class="font-display text-[20px] mt-5 mb-2">Түүх</h3>
      <ul class="text-[14px] space-y-1">${o.history.map(h => `<li><span class="text-muted">${U.fmtDate(h.at)}</span> — ${ORDER_STATUS[h.status].label}</li>`).join("")}</ul>
      <div class="flex justify-end mt-6"><button class="btn-gold" data-close>Хаах</button></div>`, "max-w-xl");
    m.addEventListener("click", e => { const b = e.target.closest("[data-copy]"); if (b) U.copyText(b.dataset.copy); });
  }

  function exportCsv() {
    const rows = [["Код", "Огноо", "Нэр", "Утас", "Дүүрэг", "Хаяг", "Бараа", "Барааны дүн", "Хүргэлт", "Нийт", "Төлөв"]];
    filteredOrders().forEach(o => rows.push([
      o.code, U.fmtDate(o.createdAt), o.customer.name, o.customer.phone, o.customer.district || "Очиж авна", o.customer.address || "",
      o.items.map(i => `${i.name}${i.size ? " (" + i.size + ")" : ""} x${i.qty}`).join("; "),
      o.subtotal, o.deliveryFee, o.total, ORDER_STATUS[o.status].label
    ]));
    const csv = "﻿" + rows.map(r => r.map(v => { let t = String(v ?? ""); if (/^[=+\-@\t\r]/.test(t)) t = "'" + t; return `"${t.replace(/"/g, '""')}"`; }).join(",")).join("\n");
    download(`lumina-orders-${new Date().toLocaleDateString("en-CA")}.csv`, csv, "text/csv");
  }

  /* ---------------- БАРАА ---------------- */
  function productsTable() {
    const q = st.pq.trim().toLowerCase();
    const list = st.products.filter(p => !q || (p.name + " " + catName(p.category)).toLowerCase().includes(q));
    if (!list.length) return `<p class="text-muted card p-8 text-center">Бараа олдсонгүй.</p>`;
    return `<div class="card px-3 sm:px-4"><table class="tbl stack">
      <thead><tr><th></th><th>Нэр</th><th>Ангилал</th><th class="num">Үнэ</th><th class="num">Үлдэгдэл</th><th>Төрөл</th><th>Нийтэд</th><th></th></tr></thead>
      <tbody>${list.map(p => `<tr class="${p.active === false ? "opacity-50" : ""}">
        <td><img src="${esc(productImage(p))}" alt="" class="w-12 h-12 rounded-lg object-cover border border-line"></td>
        <td>${esc(p.name)} ${p.featured ? `<span class="badge tone-gold">Онцлох</span>` : ""}</td>
        <td>${esc(catName(p.category))}</td>
        <td class="num">${money(p.price)}</td>
        <td class="num ${p.availability === "ready" && p.stock <= 2 ? "text-[#ffb4b4]" : ""}">${p.availability === "ready" ? p.stock : "—"}</td>
        <td>${p.availability === "ready" ? `<span class="badge badge-ready">Бэлэн</span>` : `<span class="badge badge-pre">Захиалгат</span>`}</td>
        <td>${p.active === false ? "Нуусан" : "Харагдана"}</td>
        <td class="whitespace-nowrap"><button class="btn-ghost btn-sm" data-edit="${esc(p.id)}">Засах</button>
          <button class="btn-ghost btn-sm" data-del="${esc(p.id)}" aria-label="Устгах">Устгах</button></td>
      </tr>`).join("")}</tbody></table></div>`;
  }

  function renderProducts() {
    view.innerHTML = `${h1("Бараа")}
      <div class="grid gap-3 md:grid-cols-[1fr_auto] mb-4">
        <input id="pq" class="input" type="search" placeholder="Бараа хайх" value="${esc(st.pq)}">
        <button class="btn-gold" data-act="new">+ Бараа нэмэх</button>
      </div>
      <div id="ptable">${productsTable()}</div>`;
    view.oninput = U.debounce(e => {
      if (e.target.id === "pq") { st.pq = e.target.value; document.getElementById("ptable").innerHTML = productsTable(); }
    }, 150);
    view.onclick = async e => {
      if (e.target.closest('[data-act="new"]')) productModal(null);
      const ed = e.target.closest("[data-edit]"); if (ed) productModal(st.products.find(p => p.id === ed.dataset.edit));
      const del = e.target.closest("[data-del]");
      if (del) {
        const p = st.products.find(x => x.id === del.dataset.del);
        if (await U.confirmBox(`"${p.name}" барааг устгах уу? Түр нуух бол "Засах" → "Нийтэд харуулах"-ыг унтраана уу.`, "Устгах", true)) {
          await Store.deleteProduct(p.id); await load(); renderProducts(); U.toast("Устгалаа");
        }
      }
    };
  }

  function productModal(p) {
    const isNew = !p;
    p = p ? structuredClone(p) : { name: "", category: "bracelet", price: 0, stock: 1, availability: "ready", preorderDays: 14, material: "", sizes: [], description: "", featured: false, active: true, images: [] };
    const m = openModal(`
      <h2 class="font-display text-[30px] mb-5">${isNew ? "Шинэ бараа" : "Бараа засах"}</h2>
      <form id="pForm" class="grid gap-4 sm:grid-cols-2" novalidate>
        <div class="field sm:col-span-2"><label for="p-name">Барааны нэр *</label><input id="p-name" class="input" value="${esc(p.name)}" required><p class="err-msg" data-err="name"></p></div>
        <div class="field"><label for="p-cat">Ангилал</label><select id="p-cat" class="input">${CATEGORIES.map(c => `<option value="${c.id}" ${c.id === p.category ? "selected" : ""}>${c.name}</option>`).join("")}</select></div>
        <div class="field"><label for="p-price">Үнэ (₮) *</label><input id="p-price" class="input" type="number" min="0" step="1000" inputmode="numeric" value="${esc(p.price)}"><p class="err-msg" data-err="price"></p></div>
        <div class="field"><label for="p-avail">Төрөл</label><select id="p-avail" class="input">
          <option value="ready" ${p.availability === "ready" ? "selected" : ""}>Бэлэн</option><option value="preorder" ${p.availability === "preorder" ? "selected" : ""}>Захиалгат</option></select></div>
        <div class="field" id="stockBox"><label for="p-stock">Үлдэгдэл (ш)</label><input id="p-stock" class="input" type="number" min="0" inputmode="numeric" value="${esc(p.stock)}"></div>
        <div class="field" id="preBox"><label for="p-pre">Ирэх хугацаа (хоног)</label><input id="p-pre" class="input" type="number" min="1" inputmode="numeric" value="${esc(p.preorderDays || 14)}"></div>
        <div class="field sm:col-span-2"><label for="p-mat">Материал</label><input id="p-mat" class="input" value="${esc(p.material)}" placeholder="925 мөнгө, циркон чулуу"></div>
        <div class="field sm:col-span-2"><label for="p-sizes">Хэмжээнүүд (таслалаар тусгаарлана)</label><input id="p-sizes" class="input" value="${esc((p.sizes || []).join(", "))}" placeholder="S, M, L эсвэл 18см, 20см"></div>
        <div class="field sm:col-span-2"><label for="p-desc">Тайлбар</label><textarea id="p-desc" class="input">${esc(p.description)}</textarea></div>
        <div class="field sm:col-span-2"><label for="p-name-en">Англи нэр <span class="text-muted">(гадаад зочдод, заавал биш)</span></label><input id="p-name-en" class="input" value="${esc(p.nameEn || "")}" placeholder="e.g. Black hoodie with striped sleeves"></div>
        <div class="field sm:col-span-2"><label for="p-desc-en">Англи тайлбар <span class="text-muted">(заавал биш)</span></label><textarea id="p-desc-en" class="input" placeholder="English description">${esc(p.descriptionEn || "")}</textarea></div>
        <div class="sm:col-span-2">
          <p class="text-[14px] text-muted mb-2">Зургууд (эхний зураг нүүр зураг болно)</p>
          <div id="imgs" class="flex flex-wrap gap-2"></div>
          <label class="btn-ghost btn-sm mt-3 cursor-pointer">Зураг нэмэх<input id="p-files" type="file" accept="image/*" multiple class="sr-only"></label>
          <p class="text-muted text-[13px] mt-2">Зургийг автоматаар 900px болгон жижигрүүлнэ. localStorage горимд нийт 5MB орчим хадгалах тул нэг бараанд 2–3 зураг хангалттай.</p>
        </div>
        <label class="flex items-center gap-3"><input id="p-feat" type="checkbox" class="w-5 h-5 accent-[#d4af6a]" ${p.featured ? "checked" : ""}> Нүүр хуудсанд онцлох</label>
        <label class="flex items-center gap-3"><input id="p-active" type="checkbox" class="w-5 h-5 accent-[#d4af6a]" ${p.active !== false ? "checked" : ""}> Нийтэд харуулах</label>
        <div class="sm:col-span-2 flex justify-end gap-2 mt-2">
          <button type="button" class="btn-ghost" data-close>Болих</button>
          <button class="btn-gold">${isNew ? "Нэмэх" : "Хадгалах"}</button>
        </div>
      </form>`, "max-w-2xl");

    const $ = id => m.querySelector("#" + id);
    const syncAvail = () => {
      const ready = $("p-avail").value === "ready";
      $("stockBox").style.display = ready ? "" : "none";
      $("preBox").style.display = ready ? "none" : "";
    };
    $("p-avail").addEventListener("change", syncAvail);
    syncAvail();

    const drawImgs = () => {
      $("imgs").innerHTML = p.images.map((src, i) => `<div class="relative w-20 h-20">
        <img src="${esc(src)}" alt="" class="w-full h-full object-cover rounded-lg border ${i === 0 ? "border-gold" : "border-line"}">
        <button type="button" data-rmimg="${i}" class="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-[#2a1616] text-[#ffb4b4] text-[14px]" aria-label="Зураг устгах">×</button></div>`).join("")
        || `<p class="text-muted text-[14px]">Зураггүй бол ангиллын алтлаг зураг харагдана.</p>`;
    };
    drawImgs();
    m.addEventListener("click", e => {
      const b = e.target.closest("[data-rmimg]");
      if (b) { p.images.splice(+b.dataset.rmimg, 1); drawImgs(); }
    });
    $("p-files").addEventListener("change", async e => {
      for (const f of e.target.files) {
        try { p.images.push(await U.resizeImage(f)); } catch (err) { U.toast(err.message, "err"); }
      }
      e.target.value = "";
      drawImgs();
    });

    $("pForm").addEventListener("submit", async e => {
      e.preventDefault();
      const name = $("p-name").value.trim(), price = Math.round(Number($("p-price").value));
      m.querySelector('[data-err="name"]').textContent = name ? "" : "Нэр оруулна уу";
      m.querySelector('[data-err="price"]').textContent = price > 0 ? "" : "Үнэ 0-ээс их байна";
      if (!name || !(price > 0)) return;
      Object.assign(p, {
        name, price,
        category: $("p-cat").value,
        availability: $("p-avail").value,
        stock: Math.max(0, Math.round(Number($("p-stock").value) || 0)),
        preorderDays: Math.max(1, Math.round(Number($("p-pre").value) || 14)),
        material: $("p-mat").value.trim(),
        sizes: $("p-sizes").value.split(",").map(s => s.trim()).filter(Boolean),
        description: $("p-desc").value.trim(),
        nameEn: $("p-name-en").value.trim(),
        descriptionEn: $("p-desc-en").value.trim(),
        featured: $("p-feat").checked,
        active: $("p-active").checked
      });
      try {
        await Store.saveProduct(p);
        closeModal(m); await load(); render();
        U.toast(isNew ? "Бараа нэмэгдлээ" : "Хадгаллаа");
      } catch (err) { U.toast(err.message, "err"); }
    });
  }

  /* ---------------- INSTAGRAM БОТ ---------------- */
  async function renderBot() {
    view.innerHTML = `${h1("Instagram бот")}<p class="text-muted">Ачааллаж байна…</p>`;
    if (Store.mode !== "supabase") {
      view.innerHTML = `${h1("Instagram бот")}<div class="card p-6 text-muted">Instagram бот зөвхөн Supabase-тэй холбогдсон үед ажиллана.</div>`;
      return;
    }
    let s, convs;
    try { [s, convs] = await Promise.all([Store.getBotSettings(), Store.listConversations()]); }
    catch (e) {
      view.innerHTML = `${h1("Instagram бот")}<div class="card p-6"><p>Ботын хүснэгт олдсонгүй.</p>
        <p class="text-muted text-[15px] mt-2">Supabase → SQL Editor дээр <code>supabase/instagram_bot.sql</code>-ийг ажиллуулна уу.</p>
        <p class="text-[13px] text-muted mt-2">${esc(e.message)}</p></div>`;
      return;
    }
    const waiting = convs.filter(c => c.paused);
    view.innerHTML = `${h1("Instagram бот")}
      <div class="grid gap-4 lg:grid-cols-[1fr_1.2fr]">
        <section class="card p-6">
          <div class="flex items-center justify-between gap-3 flex-wrap">
            <div><p class="text-muted text-[14px]">Төлөв</p>
              <p class="font-display text-[30px] leading-tight ${s.enabled ? "text-[#7cc89a]" : "text-muted"}">${s.enabled ? "Ажиллаж байна" : "Унтраалттай"}</p></div>
            <button class="${s.enabled ? "btn-ghost" : "btn-gold"}" data-act="toggle">${s.enabled ? "Түр унтраах" : "Ботыг асаах"}</button>
          </div>
          <p class="text-muted text-[14px] mt-4">Webhook хаяг (Meta app дээр тохируулна):</p>
          <div class="flex gap-2 mt-1 items-center"><code class="card px-3 py-2 text-[13px] flex-1 break-all">${esc(Store.functionUrl)}</code>
            <button class="btn-ghost btn-sm" data-copy="${esc(Store.functionUrl)}">Хуулах</button></div>
          <dl class="grid grid-cols-2 gap-3 mt-5 text-[14px]">
            <div class="card p-3"><dt class="text-muted">Нийт яриа</dt><dd class="font-display text-[26px]">${convs.length}</dd></div>
            <div class="card p-3"><dt class="text-muted">Танд шилжсэн</dt><dd class="font-display text-[26px] ${waiting.length ? "text-gold" : ""}">${waiting.length}</dd></div>
          </dl>
        </section>
        <form id="botForm" class="card p-6 grid gap-4" novalidate>
          <h2 class="font-display text-[24px]">Тохиргоо</h2>
          <div class="field"><label for="b-kw">Түлхүүр үгс (таслалаар) — эдгээрийн аль нэгийг коммент бичвэл DM илгээнэ</label>
            <input id="b-kw" class="input" value="${esc((s.keywords || []).join(", "))}"></div>
          <div class="field"><label for="b-dm">Комментод илгээх DM (AI ажиллахгүй үед ашиглах бэлэн текст)</label>
            <textarea id="b-dm" class="input">${esc(s.comment_dm_text)}</textarea></div>
          <div class="field"><label for="b-pub">Коммент доор нийтэд үлдээх хариу (хоосон бол үлдээхгүй)</label>
            <input id="b-pub" class="input" value="${esc(s.public_reply_text)}"></div>
          <div class="field"><label for="b-info">AI-д өгөх нэмэлт мэдээлэл (данс, цаг, хаяг, түгээмэл асуулт)</label>
            <textarea id="b-info" class="input" rows="6" placeholder="Данс: Хаан банк 5000…, Lumina Store&#10;Ажлын цаг: өдөр бүр 10:00–20:00&#10;Очиж авах хаяг: …&#10;Буцаалт: 3 хоногийн дотор, шошготой бол">${esc(s.extra_info)}</textarea></div>
          <div class="field"><label for="b-site">Сайтын хаяг</label><input id="b-site" class="input" value="${esc(s.site_url)}"></div>
          <div class="flex justify-end"><button class="btn-gold">Хадгалах</button></div>
        </form>
      </div>
      <h2 class="font-display text-[28px] mt-8 mb-3">Яриа</h2>
      ${convs.length ? `<div class="card px-3 sm:px-4"><table class="tbl stack">
        <thead><tr><th>Хэрэглэгч</th><th>Сүүлд</th><th>Төлөв</th><th></th></tr></thead>
        <tbody>${convs.map(c => `<tr>
          <td>${c.username ? "@" + esc(c.username) : `<span class="text-muted">ID ${esc(c.ig_user_id)}</span>`}</td>
          <td class="whitespace-nowrap">${U.fmtDate(c.last_message_at)}</td>
          <td>${c.paused ? `<span class="badge tone-gold">Танд шилжсэн</span><span class="block text-muted text-[13px] mt-1">${esc(c.handoff_reason || "")}</span>` : `<span class="badge tone-green">Бот хариулж байна</span>`}</td>
          <td class="whitespace-nowrap"><button class="btn-ghost btn-sm" data-conv="${esc(c.ig_user_id)}">Харах</button>
            <button class="btn-ghost btn-sm" data-pause="${esc(c.ig_user_id)}" data-v="${c.paused ? "0" : "1"}">${c.paused ? "Ботыг асаах" : "Зогсоох"}</button></td>
        </tr>`).join("")}</tbody></table></div>`
        : `<p class="card p-8 text-center text-muted">Одоогоор яриа алга. Бот асаалттай үед Instagram-д DM эсвэл түлхүүр үгтэй коммент ирэхэд энд харагдана.</p>`}`;

    view.onclick = async e => {
      const cp = e.target.closest("[data-copy]"); if (cp) return U.copyText(cp.dataset.copy);
      if (e.target.closest('[data-act="toggle"]')) {
        await Store.saveBotSettings({ enabled: !s.enabled });
        U.toast(s.enabled ? "Бот унтарлаа" : "Бот асалаа"); return renderBot();
      }
      const p = e.target.closest("[data-pause]");
      if (p) { await Store.setConversationPaused(p.dataset.pause, p.dataset.v === "1"); return renderBot(); }
      const c = e.target.closest("[data-conv]"); if (c) convModal(convs.find(x => x.ig_user_id === c.dataset.conv));
    };
    document.getElementById("botForm").addEventListener("submit", async ev => {
      ev.preventDefault();
      const $ = id => document.getElementById(id).value.trim();
      try {
        await Store.saveBotSettings({
          keywords: $("b-kw").split(",").map(k => k.trim().toLowerCase()).filter(Boolean),
          comment_dm_text: $("b-dm"), public_reply_text: $("b-pub"), extra_info: $("b-info"),
          site_url: $("b-site") || s.site_url
        });
        U.toast("Хадгаллаа");
      } catch (err) { U.toast(err.message, "err"); }
    });
  }

  async function convModal(c) {
    const msgs = await Store.getMessages(c.ig_user_id);
    const who = { user: "Хэрэглэгч", assistant: "Бот", owner: "Та" };
    openModal(`
      <div class="flex justify-between items-start gap-3 mb-4">
        <div><h2 class="font-display text-[28px] leading-none">${c.username ? "@" + esc(c.username) : "ID " + esc(c.ig_user_id)}</h2>
          <p class="text-muted text-[13px] mt-1">Instagram апп дотроос энэ хүнд шууд хариулж болно — тэгвэл бот автоматаар зогсоно.</p></div>
        ${c.paused ? `<span class="badge tone-gold">Танд шилжсэн</span>` : `<span class="badge tone-green">Бот</span>`}
      </div>
      <div class="flex flex-col gap-2 max-h-[55vh] overflow-y-auto pr-1">
        ${msgs.map(m => `<div class="max-w-[85%] ${m.role === "user" ? "self-start bg-[#1b1b1e]" : m.role === "owner" ? "self-end bg-[#26262a]" : "self-end bg-[#2a2312]"} rounded-2xl px-3 py-2">
          <p class="text-[12px] text-muted">${who[m.role]} · ${U.fmtDate(m.created_at)}${m.source === "comment" ? " · коммент" : ""}</p>
          <p class="text-[15px] whitespace-pre-line">${esc(m.text)}</p></div>`).join("") || `<p class="text-muted">Мессеж алга</p>`}
      </div>
      <div class="flex justify-end mt-5"><button class="btn-gold" data-close>Хаах</button></div>`, "max-w-xl");
  }

  /* ---------------- НӨӨЦ, ТОХИРГОО ---------------- */
  function renderSettings() {
    view.innerHTML = `${h1("Нөөц, тохиргоо")}
      <div class="grid gap-4 lg:grid-cols-2">
        <section class="card p-6">
          <h2 class="font-display text-[24px]">Нөөц хуулбар</h2>
          <p class="text-muted text-[15px] mt-1">${Store.mode === "local"
            ? "Одоо өгөгдөл зөвхөн энэ хөтөч дээр хадгалагдаж байна. Долоо хоногт нэг удаа нөөц татаж аваарай."
            : "Supabase дээр хадгалагдаж байна. Нэмэлтээр JSON нөөц татаж болно."}</p>
          <div class="flex flex-wrap gap-2 mt-4">
            <button class="btn-gold" data-act="export">JSON нөөц татах</button>
            <button class="btn-ghost" data-act="copyjson">JSON хуулах</button>
            <label class="btn-ghost cursor-pointer">Файлаас сэргээх<input id="importFile" type="file" accept="application/json,.json,text/plain" class="sr-only"></label>
            <button class="btn-ghost" data-act="pastejson">JSON буулгаж сэргээх</button>
          </div>
          <p class="text-muted text-[13px] mt-3">Татах товч ажиллахгүй орчинд (зарим утас, урьдчилан харах цонх) гарч ирэх цонхноос JSON-ийг хуулж, Notes эсвэл имэйлдээ хадгалж болно.</p>
        </section>
        ${Store.mode !== "local" ? `<section class="card p-6">
          <h2 class="font-display text-[24px]">Нууц үг солих</h2>
          <p class="text-muted text-[15px] mt-1">Supabase → Authentication → Users хэсгээс өөрийн хэрэглэгч дээр дарж нууц үгээ солино. Шинэ админ нэмэх бол тэнд хэрэглэгч үүсгээд SQL Editor дээр:</p>
          <pre class="card p-3 mt-3 text-[13px] whitespace-pre-wrap">insert into public.admins(user_id)
select id from auth.users where email = 'шинэ@имэйл';</pre>
          <p class="text-muted text-[14px] mt-3"><b class="text-gold">2 шаттай баталгаажуулалт идэвхтэй.</b> Шинэ админ анх нэвтрэхдээ өөрийн утсанд Authenticator тохируулна. Утсаа гээсэн бол Supabase → Authentication → Users → хэрэглэгч → MFA factor-ыг устгавал дараагийн нэвтрэлтэд дахин тохируулна.</p>
        </section>` : `<section class="card p-6">
          <h2 class="font-display text-[24px]">Нууц үг солих</h2>
          <p class="text-muted text-[15px] mt-1">Шинэ нууц үгээ бичихэд гарах кодыг <code>assets/js/config.js</code> файлын <code>passwordSha256</code> мөрөнд хуулж тавина.</p>
          <div class="grid gap-3 sm:grid-cols-[1fr_auto] mt-4">
            <input id="newPass" class="input" type="password" placeholder="Шинэ нууц үг (8+ тэмдэгт)">
            <button class="btn-ghost" data-act="hash">Код гаргах</button>
          </div>
          <div id="hashOut" class="mt-3 text-[13px] break-all"></div>
        </section>`}
        ${Store.mode === "local" ? `<section class="card p-6 lg:col-span-2">
          <h2 class="font-display text-[24px]">Туршилтын өгөгдлийг сэргээх</h2>
          <p class="text-muted text-[15px] mt-1">Бүх бараа анхны жишээ бараа болж, захиалгууд устна. Жинхэнэ бараа оруулж эхлэхээс өмнө туршилтдаа ашиглана.</p>
          <button class="btn-danger mt-4" data-act="reset">Жишээ өгөгдөл рүү буцаах</button>
        </section>` : ""}
      </div>`;

    view.onclick = async e => {
      const ch = e.target.closest("[data-copyhash]");
      if (ch) { U.copyText(ch.dataset.copyhash); return; }
      const a = e.target.closest("[data-act]");
      if (!a) return;
      const act = a.dataset.act;
      if (act === "export") await exportBackup();
      if (act === "pastejson") pasteRestore();
      if (act === "copyjson") U.copyText(JSON.stringify(await Store.exportAll()), "JSON хууллаа");
      if (act === "hash") {
        const v = document.getElementById("newPass").value;
        if (v.length < 8) { U.toast("Дор хаяж 8 тэмдэгт оруулна уу", "err"); return; }
        const h = await U.sha256(v);
        document.getElementById("hashOut").innerHTML = `<div class="card p-3 flex gap-2 items-center"><code class="flex-1">${h}</code><button class="btn-ghost btn-sm" data-copyhash="${h}">Хуулах</button></div>`;
      }
      if (act === "reset" && await U.confirmBox("Бүх бараа, захиалгыг устгаад жишээ өгөгдөл рүү буцаах уу?", "Сэргээх", true)) {
        await Store.resetDemo(); await load(); U.toast("Сэргээлээ"); render();
      }
    };
    document.getElementById("importFile").addEventListener("change", async e => {
      const f = e.target.files[0];
      if (!f) return;
      try { await restoreFromText(await f.text()); }
      catch (err) { U.toast("Файл уншиж чадсангүй: " + err.message, "err"); }
      e.target.value = "";
    });
  }

  /* ---------------- JSON нөөц ---------------- */
  async function restoreFromText(text) {
    let data;
    try { data = JSON.parse(text.trim()); } catch { throw new Error("JSON буруу байна"); }
    if (!data || typeof data !== "object" || (!Array.isArray(data.products) && !Array.isArray(data.orders)))
      throw new Error("Lumina-ийн нөөц файл биш байна");
    const msg = Store.mode === "local"
      ? `${(data.products || []).length} бараа, ${(data.orders || []).length} захиалгатай нөөцийг сэргээх үү? Одоогийн өгөгдөл солигдоно.`
      : `Нөөц дэх ${(data.products || []).length} барааг Supabase руу буцааж хадгалах уу? Ижил ID-тай бараа шинэчлэгдэнэ. Захиалгууд хөндөгдөхгүй.`;
    if (!(await U.confirmBox(msg, "Сэргээх", true))) return false;
    await Store.importAll(data); await load(); U.toast("Нөөцөөс сэргээлээ");
    return true;
  }

  async function exportBackup() {
    let data;
    try { data = await Store.exportAll(); }
    catch (err) { U.toast("Өгөгдөл уншиж чадсангүй: " + err.message, "err"); return; }
    const text = JSON.stringify(data, null, 2);
    const name = `lumina-backup-${new Date().toLocaleDateString("en-CA")}.json`;
    const kb = Math.max(1, Math.round(new Blob([text]).size / 1024));
    const m = openModal(`
      <h2 class="font-display text-[24px]">JSON нөөц бэлэн</h2>
      <p class="text-muted text-[14px] mt-1">${(data.products || []).length} бараа · ${(data.orders || []).length} захиалга · ${kb} KB</p>
      <div class="flex flex-wrap gap-2 mt-4">
        <button class="btn-gold" data-x="dl">Файлаар татах</button>
        ${navigator.share ? `<button class="btn-ghost" data-x="share">Хуваалцах / Files-д хадгалах</button>` : ""}
        <button class="btn-ghost" data-x="copy">Бүгдийг хуулах</button>
      </div>
      <textarea class="input mt-4 font-mono text-[12px]" rows="9" readonly spellcheck="false" aria-label="JSON нөөц">${U.esc(text)}</textarea>
      <p class="text-muted text-[13px] mt-2">Файл татагдахгүй бол "Бүгдийг хуулах" дараад Notes, имэйл эсвэл Drive-даа хадгална уу. Сэргээхдээ "JSON буулгаж сэргээх" товчоор буцааж буулгана.</p>
      <div class="flex justify-end mt-4"><button class="btn-ghost" data-x="close">Хаах</button></div>`);
    const ta = m.querySelector("textarea");
    ta.addEventListener("focus", () => ta.select());
    m.addEventListener("click", async e => {
      const b = e.target.closest("[data-x]");
      if (!b) return;
      const x = b.dataset.x;
      if (x === "close") closeModal(m);
      if (x === "dl") download(name, text, "application/json");
      if (x === "copy") {
        try { await navigator.clipboard.writeText(text); U.toast("JSON хууллаа"); }
        catch { ta.focus(); ta.select(); try { document.execCommand("copy"); U.toast("JSON хууллаа"); } catch { U.toast("Сонгогдсон текстийг гараар хуулна уу", "err"); } }
      }
      if (x === "share") {
        try {
          const file = new File([text], name, { type: "application/json" });
          if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title: name });
          else await navigator.share({ title: name, text });
        } catch (err) { if (err.name !== "AbortError") U.toast("Хуваалцаж чадсангүй — 'Бүгдийг хуулах'-ыг ашиглана уу", "err"); }
      }
    });
    download(name, text, "application/json");
  }

  function pasteRestore() {
    const m = openModal(`
      <h2 class="font-display text-[24px]">JSON буулгаж сэргээх</h2>
      <p class="text-muted text-[14px] mt-1">Өмнө хуулж хадгалсан нөөц JSON-оо доор буулгана.</p>
      <textarea class="input mt-4 font-mono text-[12px]" rows="9" spellcheck="false" placeholder='{"products": [...], "orders": [...]}' aria-label="JSON"></textarea>
      <div class="flex justify-end gap-2 mt-4">
        <button class="btn-ghost" data-x="close">Болих</button>
        <button class="btn-gold" data-x="ok">Сэргээх</button>
      </div>`);
    const ta = m.querySelector("textarea");
    ta.focus();
    m.addEventListener("click", async e => {
      const b = e.target.closest("[data-x]");
      if (!b) return;
      if (b.dataset.x === "close") return closeModal(m);
      if (!ta.value.trim()) { U.toast("JSON буулгана уу", "err"); return; }
      try { if (await restoreFromText(ta.value)) closeModal(m); }
      catch (err) { U.toast(err.message, "err"); }
    });
  }

  /* ---------------- Туслах ---------------- */
  function openModal(html, size = "max-w-lg") {
    const wrap = document.createElement("div");
    wrap.className = "modal-backdrop";
    wrap.innerHTML = `<div class="modal ${size} fade-in" role="dialog" aria-modal="true">${html}</div>`;
    const onKey = e => { if (e.key === "Escape") closeModal(wrap); };
    wrap._onKey = onKey;
    document.addEventListener("keydown", onKey);
    wrap.addEventListener("mousedown", e => { if (e.target === wrap) closeModal(wrap); });
    wrap.addEventListener("click", e => { if (e.target.closest("[data-close]")) closeModal(wrap); });
    document.body.appendChild(wrap);
    wrap.querySelector("input, select, button")?.focus();
    return wrap;
  }
  function closeModal(w) { document.removeEventListener("keydown", w._onKey); w.remove(); }

  function download(name, text, type) {
    try {
      const url = URL.createObjectURL(new Blob([text], { type }));
      const a = Object.assign(document.createElement("a"), { href: url, download: name });
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      U.toast("Татаж байна: " + name + " — Downloads хавтсаа шалгана уу");
    } catch { U.toast("Татах боломжгүй орчин байна — 'Хуулах' товчийг ашиглана уу", "err"); }
  }

  // Өөр таб дээр захиалга орж ирвэл шинэчилнэ
  window.addEventListener("storage", async e => {
    if (!document.getElementById("adminView").classList.contains("hidden") && (e.key === Store.KEYS.orders || e.key === Store.KEYS.products)) {
      await load(); if (!document.querySelector(".modal-backdrop")) render();
    }
  });

  /* Утсан дээр хүснэгтийн мөр бүрт баганын нэрийг харуулах (.stack) */
  new MutationObserver(() => {
    for (const td of document.querySelectorAll(".stack td:not([data-l])")) {
      const head = td.closest("table").querySelectorAll("thead th")[td.cellIndex];
      td.dataset.l = head ? head.textContent.trim() : "";
    }
  }).observe(document.body, { childList: true, subtree: true });

  /* Нууц үгийн талбар бүрт 👁 товч: дарахад бичсэн нууц үг харагдана / нуугдана */
  const EYE = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
  const EYE_OFF = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 5.1A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6A17.6 17.6 0 0 0 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
  function addEye(inp) {
    if (inp.dataset.eye) return;
    inp.dataset.eye = "1";
    const wrap = document.createElement("div");
    wrap.className = "pw-wrap";
    inp.parentNode.insertBefore(wrap, inp);
    wrap.appendChild(inp);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "pw-eye";
    btn.setAttribute("aria-label", "Нууц үгийг харуулах");
    btn.innerHTML = EYE;
    btn.addEventListener("click", () => {
      const show = inp.type === "password";
      inp.type = show ? "text" : "password";
      btn.innerHTML = show ? EYE_OFF : EYE;
      btn.setAttribute("aria-label", show ? "Нууц үгийг нуух" : "Нууц үгийг харуулах");
      btn.setAttribute("aria-pressed", String(show));
      inp.focus();
    });
    wrap.appendChild(btn);
  }
  document.querySelectorAll('input[type="password"]').forEach(addEye);
  new MutationObserver(() => document.querySelectorAll('input[type="password"]:not([data-eye])').forEach(addEye))
    .observe(document.body, { childList: true, subtree: true });
  // Нэвтэрмэгц нууц үгийг дахин нууна
  document.getElementById("loginForm").addEventListener("submit", () => {
    const p = document.getElementById("l-pass");
    if (p.type === "text") p.closest(".pw-wrap").querySelector(".pw-eye").click();
  }, true);

  // Админ хуудсыг өөр сайтын дотор (iframe) нээхийг хориглоно
  if (window.top !== window.self && /github\.io$/.test(location.hostname)) {
    document.body.innerHTML = '<p style="padding:40px;text-align:center">Админ хуудсыг шууд хаягаар нь нээнэ үү.</p>';
    try { window.top.location = window.self.location.href; } catch {}
    return;
  }
  boot();
})();
