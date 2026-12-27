/* ==========================================================
   ӨГӨГДЛИЙН ДАВХАРГА (Data layer)
   Сайтын бусад код зөвхөн window.Store-г дуудна.
   - LocalAdapter   : localStorage (demo / MVP), backend шаардлагагүй
   - SupabaseAdapter: config.js-д dataSource: "supabase" болгоход ажиллана
   Хоёулаа ижил функцуудтай тул UI кодыг өөрчлөх шаардлагагүй.
   ========================================================== */
(function () {
  const CFG = window.LUMINA_CONFIG;
  const KEYS = {
    products: "lumina.products.v4",
    orders: "lumina.orders.v1",
    cart: "lumina.cart.v1"
  };

  /* ---------- localStorage-г аюулгүй ашиглах ---------- */
  const memory = {};
  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch { return key in memory ? memory[key] : fallback; }
  }
  function write(key, value) {
    memory[key] = value;
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (e) {
      // Хэт олон зураг хадгалбал localStorage дүүрч болно (~5MB)
      if (e && e.name === "QuotaExceededError") throw new Error("Хөтчийн санах ой дүүрлээ. Зургийн тоог багасгах эсвэл Supabase руу шилжинэ үү.");
      return false;
    }
  }

  function computeTotals(items, deliveryMethod, district) {
    const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
    const fee = U.deliveryFee(subtotal, deliveryMethod, district);
    return { subtotal, deliveryFee: fee, total: subtotal + fee };
  }

  /* ======================= LOCAL ======================= */
  const LocalAdapter = {
    mode: "local",

    _products() {
      let list = read(KEYS.products, null);
      if (!Array.isArray(list)) {
        list = structuredClone(window.LUMINA_SEED || []);
        write(KEYS.products, list);
      }
      return list;
    },

    async listProducts({ includeInactive = false } = {}) {
      const list = this._products();
      return includeInactive ? list : list.filter(p => p.active !== false);
    },

    async getProduct(id) {
      return this._products().find(p => p.id === id) || null;
    },

    async saveProduct(p) {
      const list = this._products();
      const i = list.findIndex(x => x.id === p.id);
      if (i >= 0) list[i] = { ...list[i], ...p };
      else list.unshift({ ...p, id: p.id || U.uid("p"), createdAt: new Date().toISOString() });
      write(KEYS.products, list);
      return i >= 0 ? list[i] : list[0];
    },

    async deleteProduct(id) {
      write(KEYS.products, this._products().filter(p => p.id !== id));
    },

    async placeOrder({ customer, deliveryMethod, paymentMethod, lines }) {
      const products = this._products();
      const items = [];
      for (const l of lines) {
        const p = products.find(x => x.id === l.productId && x.active !== false);
        if (!p) throw new Error("Сагсанд байсан бараа олдсонгүй. Сагсаа шалгана уу.");
        const fromStock = p.availability === "ready" && p.stock > 0;
        if (fromStock && l.qty > p.stock) {
          throw new Error(`"${p.name}" барааны үлдэгдэл ${p.stock} ширхэг байна.`);
        }
        items.push({ productId: p.id, name: p.name, size: l.size || "", qty: l.qty, price: p.price, fromStock });
      }
      if (!items.length) throw new Error("Сагс хоосон байна.");

      // Үлдэгдлээс хасах
      for (const it of items) {
        if (it.fromStock) products.find(x => x.id === it.productId).stock -= it.qty;
      }

      const orders = read(KEYS.orders, []);
      let code;
      do { code = U.orderCode(); } while (orders.some(o => o.code === code));
      const now = new Date().toISOString();
      const order = {
        code, createdAt: now, status: "new",
        customer: { ...customer, phone: U.normalizePhone(customer.phone) },
        deliveryMethod, paymentMethod, items,
        ...computeTotals(items, deliveryMethod, customer.district),
        history: [{ status: "new", at: now }],
        restocked: false
      };
      orders.unshift(order);
      write(KEYS.products, products);
      write(KEYS.orders, orders);
      return order;
    },

    async listOrders() {
      return read(KEYS.orders, []);
    },

    async updateOrderStatus(code, status) {
      const orders = read(KEYS.orders, []);
      const o = orders.find(x => x.code === code);
      if (!o) throw new Error("Захиалга олдсонгүй");
      if (o.status === status) return o;
      o.status = status;
      o.history.push({ status, at: new Date().toISOString() });
      // Цуцлахад үлдэгдлийг буцааж нэмнэ (нэг удаа)
      if (status === "cancelled" && !o.restocked) {
        const products = this._products();
        for (const it of o.items) {
          const p = products.find(x => x.id === it.productId);
          if (p && it.fromStock) p.stock += it.qty;
        }
        o.restocked = true;
        write(KEYS.products, products);
      }
      write(KEYS.orders, orders);
      return o;
    },

    async trackOrder(code, phone) {
      const o = read(KEYS.orders, []).find(
        x => x.code === String(code).trim().toUpperCase() && x.customer.phone === U.normalizePhone(phone)
      );
      return o ? { code: o.code, status: o.status, history: o.history, total: o.total, items: o.items, createdAt: o.createdAt } : null;
    },

    /* Админ: нөөцлөх / сэргээх */
    async exportAll() {
      return { exportedAt: new Date().toISOString(), products: this._products(), orders: read(KEYS.orders, []) };
    },
    async importAll(data) {
      if (!data || !Array.isArray(data.products)) throw new Error("Файлын бүтэц буруу байна");
      write(KEYS.products, data.products);
      if (Array.isArray(data.orders)) write(KEYS.orders, data.orders);
    },
    async resetDemo() {
      write(KEYS.products, structuredClone(window.LUMINA_SEED || []));
      write(KEYS.orders, []);
    },

    /* Instagram бот зөвхөн Supabase горимд */
    async getBotSettings() { throw new Error("Instagram бот зөвхөн Supabase горимд ажиллана"); },
    async saveBotSettings() { throw new Error("Instagram бот зөвхөн Supabase горимд ажиллана"); },
    async listConversations() { return []; },
    async getMessages() { return []; },
    async setConversationPaused() {},

    /* Админ нэвтрэлт (зөвхөн хөтөч дээр — demo) */
    async login(_email, password) {
      const ok = (await U.sha256(password)) === CFG.admin.passwordSha256;
      if (ok) try { sessionStorage.setItem("lumina.admin", "1"); } catch {}
      return ok;
    },
    async isLoggedIn() {
      try { return sessionStorage.getItem("lumina.admin") === "1"; } catch { return false; }
    },
    async logout() {
      try { sessionStorage.removeItem("lumina.admin"); } catch {}
    },
    // 2 шаттай баталгаажуулалт зөвхөн Supabase горимд
    async mfaStatus() { return { required: false }; },
    // Өөр цонхонд захиалга өгөхөд мэдэгдэнэ
    subscribeOrders(cb) {
      const h = e => { if (e.key === KEYS.orders) cb(); };
      window.addEventListener("storage", h);
      return () => window.removeEventListener("storage", h);
    }
  };

  /* ======================= SUPABASE ======================= */
  // supabase/schema.sql файлыг Supabase SQL Editor дээр ажиллуулсны дараа ашиглана.
  // index.html, admin.html дээр supabase-js скриптийг идэвхжүүлэх шаардлагатай (README).
  const toRow = p => ({
    id: p.id, name: p.name, category: p.category, price: p.price, stock: p.stock,
    availability: p.availability, preorder_days: p.preorderDays || 0, featured: !!p.featured,
    active: p.active !== false, material: p.material || "", sizes: p.sizes || [],
    images: p.images || [], description: p.description || "",
    name_en: p.nameEn || "", description_en: p.descriptionEn || ""
  });
  const fromRow = r => ({
    id: r.id, name: r.name, category: r.category, price: r.price, stock: r.stock,
    availability: r.availability, preorderDays: r.preorder_days, featured: r.featured,
    active: r.active, material: r.material, sizes: r.sizes || [], images: r.images || [],
    description: r.description, nameEn: r.name_en || "", descriptionEn: r.description_en || "",
    createdAt: r.created_at
  });
  const orderFromRow = r => ({
    code: r.code, createdAt: r.created_at, status: r.status, customer: r.customer,
    deliveryMethod: r.delivery_method, paymentMethod: r.payment_method, items: r.items,
    subtotal: r.subtotal, deliveryFee: r.delivery_fee, total: r.total,
    history: r.history || [], restocked: r.restocked
  });

  function SupabaseAdapter() {
    if (!window.supabase || !CFG.supabase.url) {
      throw new Error("Supabase тохиргоо дутуу байна (config.js болон supabase-js скрипт).");
    }
    const sb = window.supabase.createClient(CFG.supabase.url, CFG.supabase.anonKey);
    const must = ({ data, error }) => { if (error) throw new Error(error.message); return data; };

    return {
      mode: "supabase",
      async listProducts({ includeInactive = false } = {}) {
        let q = sb.from("products").select("*").order("created_at", { ascending: false });
        if (!includeInactive) q = q.eq("active", true);
        return must(await q).map(fromRow);
      },
      async getProduct(id) {
        const d = must(await sb.from("products").select("*").eq("id", id).maybeSingle());
        return d ? fromRow(d) : null;
      },
      async saveProduct(p) {
        const row = toRow({ ...p, id: p.id || U.uid("p") });
        return fromRow(must(await sb.from("products").upsert(row).select().single()));
      },
      async deleteProduct(id) {
        must(await sb.from("products").delete().eq("id", id));
      },
      async placeOrder({ customer, deliveryMethod, paymentMethod, lines }) {
        // Үнэ, үлдэгдлийг сервер тал (place_order функц) дахин шалгаж тооцоолно
        const code = must(await sb.rpc("place_order", {
          p_customer: { ...customer, phone: U.normalizePhone(customer.phone) },
          p_delivery_method: deliveryMethod,
          p_payment_method: paymentMethod,
          p_lines: lines
        }));
        const o = await this.trackOrder(code, customer.phone);
        return { ...o, customer: { ...customer, phone: U.normalizePhone(customer.phone) }, deliveryMethod };
      },
      async listOrders() {
        return must(await sb.from("orders").select("*").order("created_at", { ascending: false })).map(orderFromRow);
      },
      async updateOrderStatus(code, status) {
        must(await sb.rpc("set_order_status", { p_code: code, p_status: status }));
      },
      async trackOrder(code, phone) {
        const res = must(await sb.rpc("track_order", { p_code: String(code).trim().toUpperCase(), p_phone: U.normalizePhone(phone) }));
        const d = Array.isArray(res) ? res[0] : res;
        return d ? { code: d.code, status: d.status, history: d.history, total: d.total, items: d.items, createdAt: d.created_at,
                     subtotal: d.subtotal, deliveryFee: d.delivery_fee } : null;
      },
      async exportAll() {
        return { exportedAt: new Date().toISOString(), products: await this.listProducts({ includeInactive: true }), orders: await this.listOrders() };
      },
      async importAll(data) {
        for (const p of data.products || []) await this.saveProduct(p);
      },
      async resetDemo() { throw new Error("Supabase горимд demo сэргээх боломжгүй"); },

      /* ---------- Instagram бот ---------- */
      functionUrl: CFG.supabase.url + "/functions/v1/instagram-webhook",
      async getBotSettings() {
        return must(await sb.from("bot_settings").select("*").eq("id", 1).maybeSingle());
      },
      async saveBotSettings(patch) {
        must(await sb.from("bot_settings").update({ ...patch, updated_at: new Date().toISOString() }).eq("id", 1));
      },
      async listConversations() {
        return must(await sb.from("ig_conversations").select("*").order("last_message_at", { ascending: false }).limit(200));
      },
      async getMessages(igUserId) {
        return must(await sb.from("ig_messages").select("role,text,source,created_at").eq("ig_user_id", igUserId).order("created_at", { ascending: true }).limit(300));
      },
      async setConversationPaused(igUserId, paused) {
        must(await sb.from("ig_conversations").update({ paused, handoff_reason: paused ? "Админ зогсоосон" : null }).eq("ig_user_id", igUserId));
      },
      async login(email, password) {
        const { error } = await sb.auth.signInWithPassword({ email, password });
        return !error;
      },
      async isLoggedIn() { return !!(await sb.auth.getSession()).data.session; },
      async logout() { await sb.auth.signOut(); },
      // Шинэ захиалга ирэхэд шууд дуудагдана (Supabase Realtime)
      subscribeOrders(cb) {
        const ch = sb.channel("admin-orders")
          .on("postgres_changes", { event: "INSERT", schema: "public", table: "orders" }, () => cb())
          .subscribe();
        return () => sb.removeChannel(ch);
      },

      /* ---------- 2 шаттай баталгаажуулалт (TOTP) ---------- */
      async mfaStatus() {
        const aal = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
        if (aal.error) throw aal.error;
        const f = await sb.auth.mfa.listFactors();
        if (f.error) throw f.error;
        const verified = (f.data.totp || []).find(x => x.status === "verified");
        return { required: true, level: aal.data.currentLevel, factorId: verified?.id || null,
                 unverified: (f.data.all || []).filter(x => x.factor_type === "totp" && x.status !== "verified").map(x => x.id) };
      },
      async mfaEnroll() {
        const s = await this.mfaStatus();
        for (const id of s.unverified) await sb.auth.mfa.unenroll({ factorId: id });
        const { data, error } = await sb.auth.mfa.enroll({ factorType: "totp", friendlyName: "Lumina admin " + Date.now().toString(36), issuer: "Lumina" });
        if (error) throw error;
        return { factorId: data.id, qr: data.totp.qr_code, secret: data.totp.secret, uri: data.totp.uri };
      },
      async mfaVerify(factorId, code) {
        const { error } = await sb.auth.mfa.challengeAndVerify({ factorId, code });
        if (error) throw error;
      }
    };
  }

  /* ======================= САГС (үргэлж localStorage) ======================= */
  const Cart = {
    get() { return read(KEYS.cart, []); },
    set(lines) { write(KEYS.cart, lines); window.dispatchEvent(new Event("cart:change")); },
    add(productId, size, qty = 1) {
      const lines = this.get();
      const l = lines.find(x => x.productId === productId && x.size === size);
      if (l) l.qty += qty; else lines.push({ productId, size, qty });
      this.set(lines);
    },
    setQty(productId, size, qty) {
      const lines = this.get().map(l => l.productId === productId && l.size === size ? { ...l, qty } : l).filter(l => l.qty > 0);
      this.set(lines);
    },
    remove(productId, size) { this.set(this.get().filter(l => !(l.productId === productId && l.size === size))); },
    clear() { this.set([]); },
    count() { return this.get().reduce((s, l) => s + l.qty, 0); }
  };

  let adapter = LocalAdapter;
  if (CFG.dataSource === "supabase") {
    try { adapter = SupabaseAdapter(); }
    catch (e) {
      // Supabase ачаалагдаагүй үед захиалгыг хөтөч дээр нууцаар хадгалахгүй — алдааг ил харуулна
      console.error(e);
      const fail = async () => { throw new Error("Сервертэй холбогдож чадсангүй. Интернэтээ шалгаад хуудсаа дахин ачаална уу."); };
      adapter = { mode: "offline" };
      ["listProducts", "getProduct", "saveProduct", "deleteProduct", "placeOrder", "listOrders",
       "updateOrderStatus", "trackOrder", "exportAll", "importAll", "resetDemo", "login"].forEach(k => { adapter[k] = fail; });
      adapter.isLoggedIn = async () => false;
      adapter.mfaStatus = async () => ({ required: false });
      adapter.logout = async () => {};
    }
  }

  window.Store = Object.assign(adapter, { cart: Cart, computeTotals, KEYS });
})();
