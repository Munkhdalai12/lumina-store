/* ==========================================================
   Туслах функцууд (бүх хуудсанд хэрэглэгдэнэ)
   ========================================================== */
(function () {
  const CFG = window.LUMINA_CONFIG;

  const CATEGORIES = [
    { id: "bracelet", name: "Бугуйвч" },
    { id: "necklace", name: "Хүзүүний гинж" },
    { id: "ring", name: "Бөгж" },
    { id: "earring", name: "Ээмэг" },
    { id: "apparel", name: "Хувцас" }
  ];

  const ORDER_STATUS = {
    new:       { label: "Шинэ",               tone: "gold" },
    paid:      { label: "Төлбөр баталгаажсан", tone: "blue" },
    preparing: { label: "Бэлтгэж байна",       tone: "blue" },
    shipping:  { label: "Хүргэлтэнд гарсан",   tone: "blue" },
    delivered: { label: "Хүргэгдсэн",          tone: "green" },
    cancelled: { label: "Цуцлагдсан",          tone: "red" }
  };
  const STATUS_FLOW = ["new", "paid", "preparing", "shipping", "delivered"];

  /** HTML-д оруулахын өмнө текстийг аюулгүй болгоно */
  function esc(v) {
    return String(v ?? "").replace(/[&<>"']/g, c => (
      { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
    ));
  }

  /** 125000 → "125,000₮" */
  function money(n) {
    const v = Math.round(Number(n) || 0);
    return v.toLocaleString("en-US") + "₮";
  }

  function catName(id) {
    return (CATEGORIES.find(c => c.id === id) || {}).name || id;
  }

  function uid(prefix = "p") {
    return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  /** Захиалгын код: LM-7K3QX9 (андуурагдах 0/O, 1/I үсэггүй) */
  function orderCode() {
    const abc = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
    let s = "";
    for (let i = 0; i < 6; i++) s += abc[Math.floor(Math.random() * abc.length)];
    return "LM-" + s;
  }

  /** Монгол утасны дугаар: 8 оронтой, +976 байж болно */
  function normalizePhone(p) {
    const d = String(p || "").replace(/\D/g, "");
    return d.length === 11 && d.startsWith("976") ? d.slice(3) : d;
  }
  function isValidPhone(p) {
    return /^[6-9]\d{7}$/.test(normalizePhone(p));
  }

  function fmtDate(iso) {
    const d = new Date(iso);
    if (isNaN(d)) return "";
    const pad = n => String(n).padStart(2, "0");
    return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function isToday(iso) {
    const d = new Date(iso), n = new Date();
    return d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth() && d.getDate() === n.getDate();
  }

  async function sha256(text) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
  }

  function debounce(fn, ms = 200) {
    let t;
    return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
  }

  /** Хүргэлтийн төлбөр тооцох */
  function deliveryFee(subtotal, method, district) {
    if (method === "pickup") return 0;
    const d = CFG.delivery;
    if (d.freeOver > 0 && subtotal >= d.freeOver) return 0;
    return district === "Орон нутаг" ? d.ruralFee : d.ubFee;
  }

  /* ---------- Барааны зураггүй үед харуулах алтлаг SVG ---------- */
  const ART = {
    bracelet: () => {
      let s = "";
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        const x = 200 + Math.cos(a) * 92, y = 200 + Math.sin(a) * 62;
        s += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="15" ry="10" transform="rotate(${(a * 57.3 + 90).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="none" stroke="url(#g)" stroke-width="5"/>`;
      }
      return s;
    },
    necklace: () => `<path d="M90 110 Q200 300 310 110" fill="none" stroke="url(#g)" stroke-width="5" stroke-dasharray="3 7" stroke-linecap="round"/>
      <path d="M200 228 l26 26 -26 44 -26 -44z" fill="url(#g)"/><path d="M174 254 h52" stroke="#0b0b0c" stroke-width="2"/>`,
    ring: () => `<ellipse cx="200" cy="230" rx="78" ry="70" fill="none" stroke="url(#g)" stroke-width="14"/>
      <path d="M170 160 l30 -40 30 40 -30 22z" fill="url(#g)"/><path d="M170 160 h60 M200 120 v62" stroke="#0b0b0c" stroke-width="2"/>`,
    earring: () => `<circle cx="150" cy="120" r="10" fill="none" stroke="url(#g)" stroke-width="5"/><path d="M150 130 v40" stroke="url(#g)" stroke-width="4"/>
      <path d="M150 170 l22 40 -22 50 -22 -50z" fill="url(#g)"/>
      <circle cx="250" cy="120" r="10" fill="none" stroke="url(#g)" stroke-width="5"/><path d="M250 130 v40" stroke="url(#g)" stroke-width="4"/>
      <path d="M250 170 l22 40 -22 50 -22 -50z" fill="url(#g)"/>`,
    apparel: () => `<path d="M140 110 l-60 40 22 50 34 -14 v124 h128 v-124 l34 14 22 -50 -60 -40 q-30 34 -60 0z" fill="none" stroke="url(#g)" stroke-width="5" stroke-linejoin="round"/>
      <path d="M170 110 q30 50 60 0" fill="none" stroke="url(#g)" stroke-width="4"/><path d="M160 260 h80" stroke="url(#g)" stroke-width="3"/>`
  };
  const _artCache = {};
  function placeholderImage(category) {
    if (_artCache[category]) return _artCache[category];
    const art = (ART[category] || ART.ring)();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f5e1aa"/><stop offset=".5" stop-color="#c9a15a"/><stop offset="1" stop-color="#8a6a32"/></linearGradient>
      <radialGradient id="bg" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="#24211c"/><stop offset="1" stop-color="#0d0d0e"/></radialGradient></defs>
      <rect width="400" height="400" fill="url(#bg)"/><ellipse cx="200" cy="335" rx="110" ry="12" fill="#000" opacity=".45"/>${art}</svg>`;
    return (_artCache[category] = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg));
  }
  function productImage(p, i = 0) {
    return (p.images && p.images[i]) || placeholderImage(p.category);
  }

  /* ---------- Өлгүүрт зориулсан тунгалаг зураг (зураггүй бараанд) ----------
     viewBox 200×300, дээд төв (100,0) нь өлгөх цэг. */
  const TINTS = [["#1c1c1f", "#0f0f11"], ["#ece6da", "#cfc6b4"], ["#26324a", "#141c2c"], ["#5e1d27", "#3a1018"], ["#c9a15a", "#8a6a32"], ["#3b3b3f", "#232326"]];
  function hashNum(s) { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }
  const _rackCache = {};
  function rackArt(p, back = false) {
    const key = p.id + (back ? "b" : "f");
    if (_rackCache[key]) return _rackCache[key];
    const silver = /мөнгө|ган|silver/i.test(p.material || "") && !/алт/i.test(p.material || "");
    const metal = silver
      ? `<linearGradient id="m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#c9ccd2"/><stop offset="1" stop-color="#7d828b"/></linearGradient>`
      : `<linearGradient id="m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbe9b8"/><stop offset=".5" stop-color="#d4af6a"/><stop offset="1" stop-color="#7a5a26"/></linearGradient>`;
    const [c1, c2] = TINTS[hashNum(p.id) % TINTS.length];
    let art = "";
    if (p.category === "apparel") {
      const light = c1 === "#ece6da" || c1 === "#c9a15a";
      const ink = light ? "#1a1a1a" : "#e9d9ae";
      art = `<linearGradient id="t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>
        <path d="M62 34 L18 62 L34 112 L52 104 L52 288 L148 288 L148 104 L166 112 L182 62 L138 34 Q100 62 62 34Z" fill="url(#t)" stroke="rgba(0,0,0,.35)" stroke-width="1.5"/>
        <path d="M62 34 Q100 62 138 34" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="5"/>
        <path d="M52 104 L52 288 L70 288 L66 110Z" fill="rgba(0,0,0,.18)"/>
        ${back ? `<text x="100" y="128" font-family="Georgia,serif" font-size="13" letter-spacing="3" text-anchor="middle" fill="${ink}" opacity=".85">LUMINA</text>`
               : `<text x="100" y="150" font-family="Georgia,serif" font-weight="700" font-size="24" letter-spacing="2" text-anchor="middle" fill="${ink}">LUMINA</text>
                  <text x="100" y="170" font-family="Georgia,serif" font-size="9" letter-spacing="3" text-anchor="middle" fill="${ink}" opacity=".8">FASHION · JEWELRY</text>`}`;
    } else if (p.category === "necklace") {
      art = `<path d="M100 8 C40 30 44 150 100 196 C156 150 160 30 100 8" fill="none" stroke="url(#m)" stroke-width="4" stroke-dasharray="2 5" stroke-linecap="round"/>
        <path d="M100 196 l18 20 -18 40 -18 -40z" fill="url(#m)"/><path d="M82 216 h36" stroke="rgba(0,0,0,.35)" stroke-width="1.5"/>`;
    } else if (p.category === "bracelet") {
      let links = "";
      for (let i = 0; i < 22; i++) {
        const a = (i / 22) * Math.PI * 2, x = 100 + Math.sin(a) * 52, y = 118 - Math.cos(a) * 92;
        links += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="9" ry="6" transform="rotate(${(a * 57.3).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="none" stroke="url(#m)" stroke-width="4"/>`;
      }
      art = links;
    } else if (p.category === "ring") {
      art = `<path d="M100 6 V110" stroke="url(#m)" stroke-width="1.5" stroke-dasharray="3 3"/>
        <circle cx="100" cy="170" r="46" fill="none" stroke="url(#m)" stroke-width="12"/>
        <path d="M82 124 l18 -22 18 22 -18 12z" fill="url(#m)"/><path d="M82 124 h36" stroke="rgba(0,0,0,.35)" stroke-width="1.2"/>`;
    } else {
      art = `<path d="M70 6 V60 M130 6 V60" stroke="url(#m)" stroke-width="1.5"/>
        <circle cx="70" cy="70" r="9" fill="none" stroke="url(#m)" stroke-width="4"/><circle cx="130" cy="70" r="9" fill="none" stroke="url(#m)" stroke-width="4"/>
        <path d="M70 80 v26 M130 80 v26" stroke="url(#m)" stroke-width="3"/>
        <path d="M70 106 l20 40 -20 56 -20 -56z M130 106 l20 40 -20 56 -20 -56z" fill="url(#m)"/>`;
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300"><defs>${metal}</defs>${art}</svg>`;
    return (_rackCache[key] = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg));
  }
  /** Өлгүүрт харуулах зураг: оруулсан зураг байвал түүнийг, үгүй бол тунгалаг дүрс */
  function rackImage(p, i = 0) {
    return (p.images && p.images[i]) || rackArt(p, i > 0);
  }

  /** Админ зураг оруулахад: том зургийг 900px JPEG болгон жижигрүүлнэ */
  function resizeImage(file, max = 900, quality = 0.82) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        const r = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * r);
        c.height = Math.round(img.height * r);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        // PNG (ар талгүй, тайрсан зураг) бол тунгалаг байдлыг хадгална — өлгүүрт гоё харагдана
        if (/png|webp/.test(file.type)) {
          const w = c.toDataURL("image/webp", 0.9);
          resolve(w.startsWith("data:image/webp") ? w : c.toDataURL("image/png"));
        } else resolve(c.toDataURL("image/jpeg", quality));
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Зураг уншиж чадсангүй")); };
      img.src = url;
    });
  }

  /* ---------- Toast мэдэгдэл ---------- */
  function toast(msg, type = "ok", link) {
    let box = document.getElementById("toasts");
    if (!box) {
      box = document.createElement("div");
      box.id = "toasts";
      box.className = "fixed z-[80] bottom-4 left-1/2 -translate-x-1/2 flex flex-col gap-2 items-center w-[min(92vw,420px)]";
      box.setAttribute("aria-live", "polite");
      document.body.appendChild(box);
    }
    const el = document.createElement("div");
    el.className = "toast " + (type === "err" ? "toast-err" : "");
    el.textContent = msg;
    if (link) {
      const a = document.createElement("a");
      a.href = link.href; a.textContent = link.label;
      if (link.onClick) a.addEventListener("click", e => { e.preventDefault(); link.onClick(); el.remove(); });
      el.appendChild(a);
    }
    box.appendChild(el);
    setTimeout(() => el.classList.add("toast-out"), link?.onClick ? 9000 : 2600);
    setTimeout(() => el.remove(), link?.onClick ? 9400 : 3000);
  }

  /* ---------- Баталгаажуулах цонх (confirm()-ийн оронд) ---------- */
  function confirmBox(message, okText = "Тийм", danger = false) {
    return new Promise(resolve => {
      const wrap = document.createElement("div");
      wrap.className = "modal-backdrop";
      wrap.innerHTML = `<div class="modal max-w-sm" role="dialog" aria-modal="true">
        <p class="text-base mb-5">${esc(message)}</p>
        <div class="flex justify-end gap-2">
          <button class="btn-ghost" data-v="0">Болих</button>
          <button class="${danger ? "btn-danger" : "btn-gold"}" data-v="1">${esc(okText)}</button>
        </div></div>`;
      const done = v => { wrap.remove(); document.removeEventListener("keydown", onKey); resolve(v); };
      const onKey = e => { if (e.key === "Escape") done(false); };
      wrap.addEventListener("click", e => {
        if (e.target === wrap) return done(false);
        const b = e.target.closest("[data-v]");
        if (b) done(b.dataset.v === "1");
      });
      document.addEventListener("keydown", onKey);
      document.body.appendChild(wrap);
      wrap.querySelector('[data-v="1"]').focus();
    });
  }

  async function copyText(text, label = "Хууллаа") {
    try { await navigator.clipboard.writeText(text); toast(label); }
    catch { toast("Хуулж чадсангүй — гараар хуулна уу", "err"); }
  }

  window.U = {
    CFG, CATEGORIES, ORDER_STATUS, STATUS_FLOW,
    esc, money, catName, uid, orderCode, normalizePhone, isValidPhone,
    fmtDate, isToday, sha256, debounce, deliveryFee,
    placeholderImage, productImage, rackImage, resizeImage, toast, confirmBox, copyText
  };
})();
