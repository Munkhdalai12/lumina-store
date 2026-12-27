/* ==========================================================
   Монгол / English хэл солих
   Хуудсыг монголоор зурсны дараа англи горимд бичвэрүүдийг
   орчуулж харуулна. Утга (value) болон хэрэглэгчийн бичсэн
   текстэд хүрэхгүй, зөвхөн харагдах бичвэрийг солино.
   ========================================================== */
(function () {
  const KEY = "lumina.lang";
  let lang = "mn";
  try { lang = localStorage.getItem(KEY) === "en" ? "en" : "mn"; } catch {}

  /* ---------- Яг таарах бичвэрүүд ---------- */
  const D = {
    // Толгой, цэс, хөл
    "Нүүр": "Home", "Нүүр хуудас": "Home", "Дэлгүүр": "Shop", "Захиалга шалгах": "Track order", "Холбоо барих": "Contact",
    "Залгах": "Call", "Утсаар залгах": "Call us", "Сагс": "Cart", "Захиалга": "Orders", "Үндсэн цэс": "Main menu",
    "Мэдээлэл": "Information", "Бүх бараа": "All products", "Хэрхэн захиалах вэ": "How to order",
    "Утсандаа апп болгон суулгах": "Install as an app", "Нууцлалын бодлого": "Privacy policy", "Админ": "Admin",
    "Туршилтын хувилбар · жишээ бараа, жишээ данс": "Test version · sample products and bank details",
    "Туршилтын хувилбар: бараа, үнэ, дансны мэдээлэл одоогоор жишээ байна.": "Test version: products, prices and bank details are samples for now.",
    "Ачааллаж байна…": "Loading…",
    "Улаанбаатар дахь 100% оригинал брэндийн хувцас болон гоёл чимэглэлийн онлайн дэлгүүр: hoodie, цамц, футболк, бугуйвч, хүзүүний гинж, бөгж, ээмэг. Бэлэн болон захиалгаар. Онлайнаар захиалж, дансаар төлнө. Утас: +976 8606 8324.":
      "Online store in Ulaanbaatar for 100% original branded clothing and jewelry: hoodies, sweatshirts, T-shirts, bracelets, necklaces, rings and earrings. In stock and made to order. Order online and pay by bank transfer. Phone: +976 8606 8324.",
    "Хэзээ ч хямдрал зарлахгүй": "Never on sale",
    "100% оригинал, өндөр чанартай гоёл чимэглэл болон хувцас. Бэлэн болон захиалгаар.": "100% original, high-quality jewelry and clothing. In stock and made to order.",
    "Утас:": "Phone:", "Цагийн хуваарь:": "Hours:", "Байршил:": "Location:", "Улаанбаатар": "Ulaanbaatar",
    "Өдөр бүр 10:00–20:00": "Daily 10:00–20:00", "Өдөр бүр 10:00–19:30": "Daily 10:00–19:30", "Баянгол дүүрэг, 3,4-р хороолол, Ачлал их дэлгүүр 3 давхар, Lumina Fashion Store": "Achlal Department Store, 3rd floor, 3rd–4th microdistrict, Bayangol district — Lumina Fashion Store",

    // Ангилал, төлөв
    "Бүгд": "All", "Бугуйвч": "Bracelets", "Хүзүүний гинж": "Necklaces", "Бөгж": "Rings", "Ээмэг": "Earrings", "Хувцас": "Clothing",
    "Шинэ": "New", "Төлбөр баталгаажсан": "Payment confirmed", "Бэлтгэж байна": "Preparing", "Хүргэлтэнд гарсан": "Out for delivery",
    "Хүргэгдсэн": "Delivered", "Цуцлагдсан": "Cancelled",
    "Захиалгаар": "Pre-order", "Бэлэн": "In stock", "Дууссан": "Sold out", "100% хөвөн": "100% cotton",

    // Нүүр (өлгүүр)
    "Өлгүүрээс сонгоорой": "Pick from the rack",
    "Зүүн, баруун тийш гүйлгэж бүх барааг үзээд, дарж сонгоно уу": "Scroll left and right to see everything, then tap to choose",
    "Зүүн, баруун тийш гүйлгэж, бараан дээр дарна уу": "Swipe left and right, then tap an item",
    "Бүх барааг жагсаалтаар харах": "View all products as a list", "Өмнөх бараанууд": "Previous items", "Дараагийн бараанууд": "Next items",
    "ХЭЗЭЭ Ч ХЯМДРАЛ ЗАРЛАХГҮЙ": "NEVER ON SALE", "100% ОРИГИНАЛ": "100% ORIGINAL", "ШИНЭ БАРАА": "NEW ARRIVALS",
    "БЭЛЭН БОЛОН ЗАХИАЛГААР": "IN STOCK & PRE-ORDER", "УЛААНБААТАР": "ULAANBAATAR",
    "Бараагаа сонго": "Choose your item", "Өлгүүрээс бараа дээр дарж хэмжээгээ шошгоноос сонгоод сагсандаа нэмнэ.": "Tap an item on the rack, pick your size from the tags and add it to your cart.",
    "Захиалгаа баталгаажуул": "Confirm your order", "Нэр, утас, хүргэлтийн хаягаа оруулахад танд захиалгын код олгоно.": "Enter your name, phone and delivery address and you'll get an order code.",
    "Дансаар төл": "Pay by bank transfer",
    "Хаах ✕": "Close ✕", "Хэмжээ": "Size", "Тал": "Side", "УРД": "FRONT", "АР": "BACK", "Өмнөх": "Previous", "Дараах": "Next",
    "Дэлгэрэнгүй →": "Details →", "Шошгоноос хэмжээгээ сонгоно уу": "Pick your size from the tags", "Хэмжээ сонгоод нэмэх": "Pick a size to add",
    "Сагсанд нэмэх": "Add to cart", "Сагсанд нэмэгдлээ": "Added to cart", "Сагс үзэх": "View cart",

    // Дэлгүүр
    "Дэлгүүр үзэх": "Browse the shop", "Бүх бараа харах": "View all products", "Бараа олдсонгүй": "No products found",
    "Хайлтын үг эсвэл шүүлтүүрээ өөрчилж үзнэ үү.": "Try a different search or filter.", "Шүүлтүүр арилгах": "Clear filters",
    "Бараа хайх… (жишээ нь: гинж, бөгж, hoodie)": "Search… (e.g. necklace, ring, hoodie)", "Бараа хайх": "Search products",
    "Бэлэн эсэх": "Availability", "Бэлэн байгаа": "In stock", "Эрэмбэлэх": "Sort", "Шинэ нь эхэнд": "Newest first",
    "Үнэ: бага → их": "Price: low → high", "Үнэ: их → бага": "Price: high → low",

    // Барааны хуудас
    "Энэ бараа зарагдаж дууссан эсвэл устгагдсан байж магадгүй.": "This item may have sold out or been removed.",
    "Хэмжээ сонгох": "Choose size", "Тоо ширхэг": "Quantity", "Хасах": "Decrease", "Нэмэх": "Increase",
    "Шууд захиалах": "Buy now", "Материал": "Material", "Хүргэлт": "Delivery", "Ирэх хугацаа": "Lead time", "Бэлэн нь дууссан тул захиалгаар авах боломжтой.": "Sold out in stock — you can still pre-order it.", "Төстэй бараа": "You may also like",
    "Дахин ирэх эсэхийг": "Ask on", "Хэмжээгээ сонгоно уу": "Please choose a size", "Эхлээд хэмжээгээ сонгоно уу": "Please choose a size first",
    "Нэг дор 20-оос олныг захиалах бол бидэнтэй холбогдоно уу": "For more than 20 at once, please contact us",

    // Сагс
    "Сагс хоосон байна": "Your cart is empty", "Сагс хоосон байна.": "Your cart is empty.", "Таалагдсан бараагаа сагсандаа нэмээрэй.": "Add the items you like to your cart.",
    "Устгах": "Remove", "Барааны дүн": "Subtotal", "Захиалах": "Checkout", "Үргэлжлүүлж үзэх": "Continue shopping",

    // Захиалга өгөх
    "Захиалга баталгаажуулах": "Checkout", "Таны мэдээлэл": "Your details", "Нэр *": "Name *", "Утасны дугаар *": "Phone number *",
    "Хаягаар хүргүүлэх": "Home delivery", "Очиж авах": "Pickup", "Дүүрэг *": "District *", "Сонгох": "Select",
    "Дэлгэрэнгүй хаяг *": "Full address *", "Хороо, байр, орц, тоот": "Khoroo, building, entrance, apartment",
    "Төлбөр": "Payment", "Дансаар шилжүүлэх": "Bank transfer",
    "Захиалга өгсний дараа дансны мэдээлэл болон гүйлгээний утга харагдана": "Bank details and payment reference are shown after you place the order",
    "QR кодоор төлөх": "Pay with QR code", "Тун удахгүй": "Coming soon",
    "Нэмэлт тэмдэглэл": "Note (optional)", "Жишээ нь: хүргэлтийн цаг, бөгжний сийлбэрийн текст": "E.g. preferred delivery time, ring engraving text",
    "Таны захиалга": "Your order", "Нийт": "Total", "Захиалга өгөх": "Place order", "Нийт төлөх": "Total to pay",
    "Захиалга өгснөөр бид таны утсаар холбогдож баталгаажуулна.": "After you order, we'll call you to confirm.",
    "Очиж авна": "Pickup", "Үнэгүй": "Free", "Дүүрэг сонгоно уу": "Select a district", "Нэрээ оруулна уу": "Please enter your name",
    "8 оронтой утасны дугаар оруулна уу": "Enter an 8-digit Mongolian phone number", "Дүүргээ сонгоно уу": "Please select your district",
    "Хаягаа дэлгэрэнгүй бичнэ үү": "Please enter your full address", "Илгээж байна…": "Sending…", "Алдаа гарлаа": "Something went wrong",
    "Очиж авах хаягийг утсаар мэдэгдэнэ": "We'll share the pickup address by phone",
    "Баянгол": "Bayangol", "Баянзүрх": "Bayanzurkh", "Сонгинохайрхан": "Songinokhairkhan", "Сүхбаатар": "Sukhbaatar", "Хан-Уул": "Khan-Uul",
    "Чингэлтэй": "Chingeltei", "Налайх": "Nalaikh", "Багануур": "Baganuur", "Багахангай": "Bagakhangai", "Орон нутаг": "Outside Ulaanbaatar",

    // Баталгаажуулалт, захиалга шалгах
    "Захиалга хүлээн авлаа": "Order received", "Захиалгын код": "Order code", "Хуулах": "Copy", "Хууллаа": "Copied",
    "Банк": "Bank", "Хаан банк": "Khan Bank", "Дансны дугаар": "Account number", "Хүлээн авагч": "Recipient", "Төлөх дүн": "Amount",
    "Гүйлгээний утга": "Payment reference",
    "Гүйлгээний утга дээр захиалгын код болон утасны дугаараа бичнэ үү.": "Please put your order code and phone number as the payment reference.",
    "Захиалгаа шалгах": "Track your order", "Дэлгүүр рүү буцах": "Back to shop", "Захиалга цуцлагдсан": "Order cancelled",
    "Захиалгын код болон захиалахдаа оруулсан утасны дугаараа бичнэ үү.": "Enter your order code and the phone number you used.",
    "Утасны дугаар": "Phone number", "Шалгах": "Check",
    "Код болон утасны дугаараа хоёуланг нь оруулна уу.": "Please enter both the code and the phone number.",
    "Захиалга олдсонгүй. Код болон утасны дугаараа дахин шалгана уу.": "Order not found. Please check the code and phone number.",
    "Захиалга олдсонгүй": "Order not found", "Холболтын алдаа": "Connection error",
    "Сервертэй холбогдож чадсангүй. Интернэтээ шалгаад хуудсаа дахин ачаална уу.": "Couldn't reach the server. Check your connection and reload the page.",
    "Хуулж чадсангүй — гараар хуулна уу": "Couldn't copy — please copy it manually", "Тийм": "Yes", "Болих": "Cancel",
    "Сагсанд байсан бараа олдсонгүй. Сагсаа шалгана уу.": "An item in your cart is no longer available. Please check your cart.",

    // Серверийн алдаанууд
    "Мэдээлэл дутуу байна": "Some details are missing", "Сагсанд хэт олон бараа байна": "Too many items in the cart",
    "Хүргэлтийн төрөл буруу": "Invalid delivery option", "Төлбөрийн төрөл буруу": "Invalid payment option",
    "Утасны дугаар буруу": "Invalid phone number", "Нэрээ зөв оруулна уу": "Please enter a valid name",
    "Хаяг эсвэл тэмдэглэл хэт урт байна": "Address or note is too long", "Хүргэлтийн хаягаа оруулна уу": "Please enter a delivery address",
    "Энэ дугаараас олон захиалга ирлээ. Түр хүлээгээд дахин оролдоно уу эсвэл утсаар холбогдоно уу.": "Too many orders from this number. Please wait a bit or call us.",
    "Систем ачаалалтай байна. Хэдэн минутын дараа дахин оролдоно уу.": "The system is busy. Please try again in a few minutes.",
    "Сагсны мэдээлэл буруу": "Invalid cart data", "Тоо ширхэг буруу": "Invalid quantity"
  };

  /* ---------- Тоо, нэр орсон бичвэрүүд ---------- */
  const P = [
    [/^(\d+) бараа$/, m => `${m[1]} ${m[1] === "1" ? "item" : "items"}`],
    [/^Үлдэгдэл (\d+) ширхэг$/, m => `Only ${m[1]} left`],
    [/^Сагсанд аль хэдийн (\d+) ширхэг байна\. Үлдэгдэл (\d+)\.$/, m => `You already have ${m[1]} in your cart. Only ${m[2]} in stock.`],
    [/^Захиалгаар · (\d+) хоног$/, m => `Pre-order · ${m[1]} days`],
    [/^(.+) удахгүй нэмэгдэнэ$/, m => `${tr(m[1])} coming soon`],
    [/^(.+) удахгүй$/, m => `${tr(m[1])} coming soon`],
    [/^Одоогоор энэ ангилалд бэлэн бараа алга\. Захиалгаар авах бол$/, () => "Nothing in stock here yet. To pre-order, call"],
    [/^дугаарт залгаарай\.$/, () => "."],
    [/^Одоогоор энэ ангилалд бэлэн бараа алга\. Захиалгаар авах бол (.+) дугаарт залгаарай\.$/, m => `Nothing in stock here yet. To pre-order, call ${m[1]}.`],
    [/^Гүйлгээний утга дээр кодоо бичээд шилжүүлнэ\. Төлбөр баталгаажмагц бид (.+) дугаараас холбогдоно\.$/,
      m => `Transfer with your order code as the payment reference. Once payment is confirmed, we'll contact you from ${m[1]}.`],
    [/^Хэмжээ (.+)$/, m => `Size ${m[1]}`],
    [/^Хэмжээ: (.+?) · (.+)$/, m => `Size: ${m[1]} · ${m[2]}`],
    [/^Зураг (\d+)$/, m => `Image ${m[1]}`],
    [/^-аар эсвэл (.+) дугаараас асуугаарай\.$/, m => ` or call ${m[1]} to check whether it will be restocked.`],
    [/^Улаанбаатарт (\S+), (\S+)-өөс дээш үнэгүй\. Очиж авч болно\.$/, m => `Ulaanbaatar ${m[1]}, free over ${m[2]}. Pickup available.`],
    [/^Улаанбаатарт (\S+)\. Очиж авч болно\.$/, m => `Ulaanbaatar ${m[1]}. Pickup available.`],
    [/^Захиалснаас хойш ойролцоогоор (\d+) хоног$/, m => `About ${m[1]} days after ordering`],
    [/^Хүргэлт: Улаанбаатарт (\S+), орон нутагт (\S+)\. (\S+)-өөс дээш захиалгад үнэгүй\. Очиж авбал үнэгүй\.$/,
      m => `Delivery: Ulaanbaatar ${m[1]}, outside UB ${m[2]}. Free on orders over ${m[3]}. Pickup is free.`],
    [/^Хүргэлт: Улаанбаатарт (\S+), орон нутагт (\S+)\. Очиж авбал үнэгүй\.$/, m => `Delivery: Ulaanbaatar ${m[1]}, outside UB ${m[2]}. Pickup is free.`],
    [/^Үнэгүй хүргэлт хүртэл (\S+) дутуу\.$/, m => `${m[1]} more for free delivery.`],
    [/^Улаанбаатарт (\S+), орон нутагт (\S+)$/, m => `Ulaanbaatar ${m[1]}, outside UB ${m[2]}`],
    [/^Төлбөр баталгаажмагц бид (.+) дугаараас холбогдож хүргэлтийг тохирно\.$/, m => `Once payment is confirmed, we'll call you from ${m[1]} to arrange delivery.`],
    [/^Асуух зүйл байвал (.+) дугаарт холбогдоно уу\.$/, m => `Questions? Call ${m[1]}.`],
    [/^"(.+)" барааны үлдэгдэл (\d+) ширхэг байна\.?$/, m => `Only ${m[2]} left of "${tr(m[1])}".`],
    [/^(.+?) · (Бэлэн|Захиалгаар|Дууссан)$/, m => `${m[1]} · ${D[m[2]]}`],
    [/^(.+?) · (\d+\/\d+)$/, m => `${tr(m[1])} · ${m[2]}`],
    [/^(.+) × (\d+)( ·)?$/, m => `${tr(m[1])} × ${m[2]}${m[3] || ""}`],
    [/^(.+), ([\d,]+₮)$/, m => `${tr(m[1])}, ${m[2]}`],
    [/^(.+?)\s*·$/, m => `${tr(m[1])}\u00a0\u00a0·`],
    [/^(.+?\.) (Хэзээ ч хямдрал зарлахгүй\.?)$/, m => `${tr(m[1])} Never on sale.`]
  ];

  const CY = /[А-Яа-яЁёӨөҮү]/;
  function tr(s) {
    if (!s || !CY.test(s)) return s;
    const lead = s.match(/^\s*/)[0], tail = s.match(/\s*$/)[0], core = s.trim();
    if (D[core] != null) return lead + D[core] + tail;
    for (const [re, f] of P) { const m = core.match(re); if (m) return lead + f(m) + tail; }
    return s;
  }

  /* ---------- Барааны англи нэр, тайлбар ---------- */
  function registerProducts(list) {
    (list || []).forEach(p => {
      if (p.name && p.nameEn) D[p.name.trim()] = p.nameEn.trim();
      if (p.description && p.descriptionEn) D[p.description.trim()] = p.descriptionEn.trim();
    });
    if (lang === "en") apply(document.body);
  }

  /* ---------- DOM дээр хэрэгжүүлэх ---------- */
  const ATTRS = ["placeholder", "aria-label", "title", "alt"];
  const SKIP = new Set(["SCRIPT", "STYLE", "TEXTAREA", "NOSCRIPT", "CODE"]);
  const origText = new WeakMap(), origAttr = new WeakMap();

  function doText(n) {
    if (!n.parentNode || SKIP.has(n.parentNode.nodeName) || n.parentNode.closest?.("[data-no-i18n]")) return;
    const mn = n.data;
    const rec = origText.get(n);
    if (rec && rec.en === mn) return;              // бидний орчуулга аль хэдийн тавигдсан
    const en = tr(mn);
    if (en !== mn) { origText.set(n, { mn, en }); n.data = en; }
  }
  function doAttrs(el) {
    if (el.closest?.("[data-no-i18n]")) return;
    for (const a of ATTRS) {
      const v = el.getAttribute?.(a);
      if (!v || !CY.test(v)) continue;
      const en = tr(v);
      if (en !== v) {
        const m = origAttr.get(el) || {}; m[a] = v; origAttr.set(el, m);
        el.setAttribute(a, en);
      }
    }
  }
  function apply(root) {
    if (lang !== "en" || !root) return;
    if (root.nodeType === 3) return doText(root);
    if (root.nodeType !== 1) return;
    doAttrs(root);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let n;
    while ((n = w.nextNode())) n.nodeType === 3 ? doText(n) : doAttrs(n);
  }
  function revert() {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let n;
    while ((n = w.nextNode())) {
      if (n.nodeType === 3) { const r = origText.get(n); if (r && n.data === r.en) n.data = r.mn; origText.delete(n); }
      else { const m = origAttr.get(n); if (m) { for (const a in m) n.setAttribute(a, m[a]); origAttr.delete(n); } }
    }
  }

  let busy = false;
  const mo = new MutationObserver(muts => {
    if (lang !== "en" || busy) return;
    busy = true;
    try {
      for (const m of muts) {
        if (m.type === "characterData") doText(m.target);
        else if (m.type === "attributes") doAttrs(m.target);
        else m.addedNodes.forEach(apply);
      }
    } finally { busy = false; }
  });

  const titles = { mn: document.title, en: "Lumina Fashion Jewelry Store — Original clothing & jewelry | Ulaanbaatar" };
  function setLang(l, save = true) {
    lang = l === "en" ? "en" : "mn";
    if (save) { try { localStorage.setItem(KEY, lang); } catch {} }
    document.documentElement.lang = lang;
    document.title = titles[lang];
    document.querySelectorAll("[data-lang-btn]").forEach(b => {
      b.textContent = lang === "en" ? "MN" : "EN";
      b.setAttribute("aria-label", lang === "en" ? "Монгол хэл рүү шилжих" : "Switch to English");
      b.title = lang === "en" ? "Монголоор" : "English";
    });
    if (lang === "en") apply(document.body); else revert();
  }

  function start() {
    mo.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    document.addEventListener("click", e => {
      if (e.target.closest("[data-lang-btn]")) { e.preventDefault(); setLang(lang === "en" ? "mn" : "en"); }
    });
    setLang(lang, false);
    // Гадаад хэлтэй хөтчөөр анх орвол англи хэлийг санал болгоно
    let asked = false;
    try { asked = localStorage.getItem(KEY) != null || sessionStorage.getItem("lumina.langAsked"); } catch {}
    const nav = (navigator.languages || [navigator.language || ""]).join(",").toLowerCase();
    if (!asked && lang === "mn" && !/(^|,)mn/.test(nav)) {
      try { sessionStorage.setItem("lumina.langAsked", "1"); } catch {}
      const bar = document.createElement("div");
      bar.className = "lang-offer";
      bar.setAttribute("data-no-i18n", "");
      bar.innerHTML = `<span>View this store in English?</span><button type="button" data-lang-yes>English</button><button type="button" data-lang-no aria-label="Close">✕</button>`;
      bar.addEventListener("click", e => {
        if (e.target.closest("[data-lang-yes]")) setLang("en");
        else if (e.target.closest("[data-lang-no]")) { try { localStorage.setItem(KEY, "mn"); } catch {} }
        else return;
        bar.remove();
      });
      document.body.appendChild(bar);
      setTimeout(() => bar.remove(), 15000);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();

  window.I18N = { get lang() { return lang; }, setLang, tr, registerProducts };
})();
