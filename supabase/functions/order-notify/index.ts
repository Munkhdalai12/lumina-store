// Шинэ захиалга ирэхэд эзэмшигч рүү Telegram-аар мэдэгдэл илгээнэ.
// Мэдээллийн сангийн trigger (orders INSERT) энэ функцийг { code } дамжуулж дуудна.
// Хамгаалалт: зөвхөн сүүлийн 10 минутад үүссэн, өмнө нь мэдэгдээгүй захиалгад нэг л удаа илгээнэ,
// тиймээс хэн нэгэн энэ хаягийг дуудаад спам хийх боломжгүй.
// Secrets: TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID (SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY автоматаар байдаг)

const SB_URL = Deno.env.get("SUPABASE_URL")!;
const SB_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ADMIN_URL = Deno.env.get("ADMIN_URL") ?? "https://munkhdalai12.github.io/lumina-store/admin.html";

const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { "Content-Type": "application/json" } });
const esc = (s: unknown) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const money = (n: number) => `${Number(n || 0).toLocaleString("en-US")}₮`;

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ ok: false, error: "POST only" }, 405);
  let code = "";
  try { code = String((await req.json())?.code ?? ""); } catch { /* ignore */ }
  if (!/^LM-[A-Z0-9]{6}$/.test(code)) return json({ ok: false, error: "bad code" }, 400);

  // Хуулж буулгахад орсон зай, мөр шилжилт, "bot" угтвар зэргийг цэвэрлэнэ
  const token = (Deno.env.get("TELEGRAM_BOT_TOKEN") ?? "").replace(/\s+/g, "").replace(/^bot/i, "");
  const chat = (Deno.env.get("TELEGRAM_CHAT_ID") ?? "").replace(/\s+/g, "");
  if (!token || !chat) return json({ ok: true, skipped: "telegram not configured" });

  // Нэг захиалгад нэг л удаа: notified_at хоосон, 10 минутаас шинэ бол тэмдэглээд авна
  const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const r = await fetch(
    `${SB_URL}/rest/v1/orders?code=eq.${encodeURIComponent(code)}&notified_at=is.null&created_at=gte.${encodeURIComponent(since)}`,
    { method: "PATCH", headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, "Content-Type": "application/json", Prefer: "return=representation" },
      body: JSON.stringify({ notified_at: new Date().toISOString() }) });
  if (!r.ok) return json({ ok: false, error: "db " + r.status }, 500);
  const rows = await r.json();
  const o = rows[0];
  if (!o) return json({ ok: true, skipped: "already notified or too old" });

  const c = o.customer ?? {};
  const items = (o.items ?? []).map((i: any) =>
    `• ${esc(i.name)}${i.size ? ` (${esc(i.size)})` : ""} ×${i.qty} — ${money(i.price * i.qty)}${i.fromStock ? "" : " <i>[захиалгат]</i>"}`).join("\n");
  const lines = [
    `🛍 <b>Шинэ захиалга ${esc(o.code)}</b>`,
    `👤 ${esc(c.name)} · 📞 <a href="tel:${esc(c.phone)}">${esc(c.phone)}</a>`,
    o.delivery_method === "pickup" ? "🏬 Очиж авна" : `🚚 Хүргэлт: ${esc([c.district, c.address].filter(Boolean).join(", "))}`,
    `💳 ${o.payment_method === "qpay" ? "QPay" : "Дансаар шилжүүлэг"}`,
    "",
    items,
    "",
    `Барааны дүн: ${money(o.subtotal)} · Хүргэлт: ${money(o.delivery_fee)}`,
    `<b>Нийт: ${money(o.total)}</b>`,
    c.note ? `📝 ${esc(c.note)}` : "",
    "",
    `<a href="${ADMIN_URL}">Админ самбар нээх</a>`,
  ].filter((l, i, a) => !(l === "" && a[i - 1] === ""));

  const t = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chat, text: lines.join("\n").slice(0, 4000), parse_mode: "HTML", disable_web_page_preview: true }),
  });
  if (!t.ok) {
    // Илгээж чадаагүй бол дараа дахин оролдох боломжтой болгож тэмдэглэгээг буцаана
    await fetch(`${SB_URL}/rest/v1/orders?code=eq.${encodeURIComponent(code)}`, {
      method: "PATCH", headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ notified_at: null }) });
    const shape = { len: token.length, colonAt: token.indexOf(":"), digitsBeforeColon: /^\d+:/.test(token) };
    return json({ ok: false, error: "telegram " + t.status, detail: (await t.text()).slice(0, 200), tokenShape: shape }, 502);
  }
  return json({ ok: true, sent: code });
});
