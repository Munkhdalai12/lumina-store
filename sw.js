/* Lumina — мэдэгдэл харуулах жижиг service worker.
   Хуудас кэшлэхгүй (сайт үргэлж шинэ хувилбараараа ачаална), зөвхөн мэдэгдэл дээр дарахад админ самбарыг нээнэ. */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = new URL("admin.html", self.registration.scope).href;
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const open = all.find(c => c.url.startsWith(url));
    if (open) { open.postMessage({ type: "open-orders" }); return open.focus(); }
    return self.clients.openWindow(url);
  })());
});
