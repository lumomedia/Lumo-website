{
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const IG = "@neiaatelier";

  // Every answer has its own result: day/evening copy, list, QR line and room colours
  const Q = [
    { btn: "More light", label: "LIGHT",
      day: "White, linen and mirrors that bring the sun inside.", night: "Three layers of light, so it's never just the ceiling.",
      list: [["Palette", "lime white & sand"], ["Textures", "linen & light oak"], ["Light", "hidden LED & sconces"]],
      qr: "Scan for bright homes" },
    { btn: "Warmth", label: "WARMTH",
      day: "Terracotta, walnut and bouclé, like a house on an island.", night: "Warm light and fabrics you want to touch.",
      list: [["Palette", "terracotta & ochre"], ["Textures", "bouclé & walnut"], ["Light", "2700K, kept low"]],
      qr: "Scan for warm living rooms" },
    { btn: "Room to breathe", label: "SPACE",
      day: "Fewer pieces, hidden storage, an open floor.", night: "A room that winds down with you at night.",
      list: [["Palette", "stone grey & white"], ["Storage", "built-in & invisible"], ["Furniture", "few & low"]],
      qr: "Scan for calm spaces" },
    { btn: "Character", label: "CHARACTER",
      day: "One piece everyone remembers when they walk in.", night: "Velvet, brass and a lamp that steals the show.",
      list: [["Palette", "cypress green & brass"], ["Textures", "velvet & marble"], ["Key piece", "vintage or custom"]],
      qr: "Scan for homes with character" }
  ];
  const DAY = {
    time: "11:20", sky: "To Kolonaki · 17°C", chip: "Kolonaki · Saturday morning",
    hook: "Does your home feel like you?", sub: "We design spaces that feel like you.",
    qr: "Scan to see our projects"
  };
  const NIGHT = {
    time: "21:40", sky: "Heading home · 11°C", chip: "Heading home · 21:40",
    hook: "Almost home. Do you love it?", sub: "Let's make it the way you imagine it.",
    qr: "Scan to see our projects"
  };

  $("d-opts").innerHTML = Q.map((o, n) => `<button type="button" data-i="${n}"><span>0${n + 1}</span>${esc(o.btn)}</button>`).join("");

  const ad = $("d-ad");
  const S = { night: false, pick: null };
  function draw() {
    const M = S.night ? NIGHT : DAY;
    ad.classList.toggle("is-night", S.night);
    $("wx-day").setAttribute("aria-pressed", String(!S.night));
    $("wx-night").setAttribute("aria-pressed", String(S.night));
    $("d-time").textContent = M.time;
    $("d-sky").textContent = M.sky;
    $("d-chip").textContent = M.chip;
    $("d-hook").textContent = M.hook;
    $("d-hooksub").textContent = M.sub;
    $("d-quiz").hidden = S.pick !== null;
    $("d-result").hidden = S.pick === null;
    ad.classList.toggle("is-result", S.pick !== null);
    if (S.pick === null) ad.removeAttribute("data-look"); else ad.dataset.look = S.pick;
    $("d-qr").textContent = M.qr;
    $("d-code").textContent = IG;
    if (S.pick === null) return;
    const o = Q[S.pick];
    $("d-r-label").textContent = `NEIA ATELIER · ${o.label}`;
    $("d-r").textContent = S.night ? o.night : o.day;
    $("d-today").innerHTML = o.list.map(m => `<li>${esc(m[0])}<span>${esc(m[1])}</span></li>`).join("");
    $("d-qr").textContent = o.qr;
  }
  const endIntro = () => ad.classList.remove("is-intro");
  const introTimer = setTimeout(endIntro, 4600);
  const setNight = on => { clearTimeout(introTimer); endIntro(); S.night = on; $("wx-hint").hidden = true; draw(); };
  $("wx-day").addEventListener("click", () => setNight(false));
  $("wx-night").addEventListener("click", () => setNight(true));
  $("d-intro").addEventListener("click", () => { clearTimeout(introTimer); endIntro(); });
  $("d-opts").addEventListener("click", e => {
    const btn = e.target.closest("button"); if (!btn) return;
    S.pick = +btn.dataset.i; draw();
  });
  $("d-again").addEventListener("click", () => { S.pick = null; draw(); });

  // Header and theme, as on the main site
  const bar = $("top-bar");
  const onScroll = () => bar.classList.toggle("is-scrolled", scrollY > 20);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  $("theme").addEventListener("click", () => {
    const dark = document.documentElement.dataset.theme !== "dark";
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    try { localStorage.setItem("lumo-theme", dark ? "dark" : "light"); } catch (e) {}
  });

  draw();
}
