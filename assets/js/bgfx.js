/* ==========================================================
   Мэдрэгч дэвсгэр: хуруу/хулгана дагаж алтлаг гэрэл хөдөлнө,
   дарсан газарт долгион үүснэ.
   ========================================================== */
(function () {
  const fx = document.createElement("div");
  fx.className = "bg-fx";
  fx.setAttribute("aria-hidden", "true");
  fx.innerHTML = '<span class="glow g1"></span><span class="glow g2"></span><span class="glow g3"></span>' +
                 '<span class="streak"></span><span class="spot"></span><span class="grain"></span>';
  document.body.prepend(fx);

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;

  let tx = innerWidth / 2, ty = innerHeight / 3, x = tx, y = ty, raf = 0, idle;
  function loop() {
    x += (tx - x) * 0.14; y += (ty - y) * 0.14;          // зөөлөн дагах
    fx.style.setProperty("--x", x + "px");
    fx.style.setProperty("--y", y + "px");
    raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(loop) : 0;
  }
  function move(e) {
    tx = e.clientX; ty = e.clientY;
    fx.classList.add("active");
    if (!raf) raf = requestAnimationFrame(loop);
    clearTimeout(idle);
    idle = setTimeout(() => fx.classList.remove("active"), e.pointerType === "mouse" ? 2500 : 1200);
  }
  addEventListener("pointermove", move, { passive: true });
  addEventListener("pointerdown", e => {
    move(e);
    const r = document.createElement("span");
    r.className = "ripple";
    r.style.left = e.clientX + "px";
    r.style.top = e.clientY + "px";
    document.body.appendChild(r);
    setTimeout(() => r.remove(), 750);
  }, { passive: true });
})();
