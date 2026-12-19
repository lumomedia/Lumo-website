const CONTACT_EMAIL = "hello@lumomedia.gr";
// The demo form sends straight to the Lumo inbox through Web3Forms (web3forms.com).
// Paste the access key they email you here. It is meant to be public: it only lets this form send to that inbox.
const FORM_KEY = "91608304-397c-4cf9-a86e-80b33ecedd1d";

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const isEn = () => document.documentElement.lang === "en";

/* ---------- The screen: sample ads, one at a time, with the ride's area, time and weather ---------- */
const SLIDE_MS = 6000;
const ads = $$(".ad");
const surface = $("#surface");
const tv = $("#tv");
let current = 0, paused = false, asleep = false, timer = 0, left = SLIDE_MS, startedAt = 0;

function tick(el, text, animate = true) {
  if (!el || el.dataset.v === text) return;
  el.dataset.v = text;
  el.textContent = text;
  if (!animate || reduceMotion) return;
  el.classList.remove("is-new");
  void el.offsetWidth;
  el.classList.add("is-new");
}

// A code per visit, like the codes that count store visits. It lives only in this page.
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const visitCode = "LUMO-" + Array.from(crypto.getRandomValues(new Uint8Array(4)), (n) => ALPHABET[n % ALPHABET.length]).join("");
$$(".ad .code").forEach((el) => (el.textContent = visitCode));

const dots = $("#dots");
dots.innerHTML = ads.map(() => "<span></span>").join("");
const dotBtns = $$("span", dots);

function renderStop(animate = true) {
  const ad = ads[current], en = isEn();
  const area = en ? ad.dataset.areaEn : ad.dataset.area;
  const sky = ad.dataset.sky.split("|")[en ? 1 : 0];
  tick($("#side-time"), ad.dataset.time, animate);
  tick($("#side-area"), area, animate);
  tick($("#side-temp"), `${ad.dataset.temp}°C`, animate);
  tick($("#side-sky"), sky, animate);
  setLive("m-area", `${area}, ${ad.dataset.time}`, animate);
}

const bar = $("#progress");
bar.style.setProperty("--slide", `${SLIDE_MS}ms`);
function runBar() { bar.classList.remove("is-run", "is-paused"); void bar.offsetWidth; bar.classList.add("is-run"); }

function schedule(ms) {
  clearTimeout(timer);
  left = ms; startedAt = performance.now();
  if (reduceMotion || paused || asleep) return;
  timer = setTimeout(() => show(current + 1), ms);
}
function show(i, animate = true) {
  const n = ads.length, k = ((i % n) + n) % n;
  const back = i < current;
  ads.forEach((ad, j) => {
    ad.classList.toggle("is-on", j === k);
    ad.classList.toggle("is-prev", j !== k && back);
    if (j !== k) closeOffer(ad);
    ad.setAttribute("aria-hidden", j !== k);
    $$("a, button", ad).forEach((el) => (el.tabIndex = j === k ? 0 : -1));
  });
  dotBtns.forEach((d, j) => d.classList.toggle("is-on", j === k));
  current = k;
  renderStop(animate);
  runBar();
  schedule(SLIDE_MS);
}

// An offer opens in place: the ad hands the passenger a code.
function closeOffer(ad) { ad.classList.remove("is-open"); const o = $(".ad__offer", ad); if (o) o.hidden = true; }
ads.forEach((ad) => {
  const cta = $("button.ad__cta", ad), offer = $(".ad__offer", ad);
  if (!cta || !offer) return;
  cta.addEventListener("click", (e) => {
    e.stopPropagation();
    ad.classList.add("is-open"); offer.hidden = false;
  });
  offer.addEventListener("click", () => closeOffer(ad));
});

// No passenger, no ads: the screen sleeps.
const passenger = $("#passenger");
passenger.addEventListener("click", () => {
  asleep = passenger.getAttribute("aria-checked") === "true";
  passenger.setAttribute("aria-checked", !asleep);
  tv.classList.toggle("is-asleep", asleep);
  if (asleep) { clearTimeout(timer); bar.classList.add("is-paused"); }
  else show(current + 1);
});

// The device leans a little towards the pointer.
const stage = $("#stage"), device = $("#screen");
if (!reduceMotion && matchMedia("(hover: hover) and (min-width: 901px)").matches) {
  stage.addEventListener("pointermove", (e) => {
    const r = stage.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    device.style.setProperty("--ry", `${(-4 + x * 8).toFixed(2)}deg`);
    device.style.setProperty("--rx", `${(1 - y * 6).toFixed(2)}deg`);
  });
  stage.addEventListener("pointerleave", () => { device.style.removeProperty("--ry"); device.style.removeProperty("--rx"); });
}

/* ---------- Language: Greek lives in the markup, English in data-en ---------- */
const i18n = $$("[data-en]");
i18n.forEach((el) => { if (el.dataset.el == null) el.dataset.el = el.innerHTML; });
const alts = $$("[data-en-alt]");
alts.forEach((el) => { if (el.dataset.elAlt == null) el.dataset.elAlt = el.alt; });
const langBtn = $("#lang");
function setLang(lang) {
  document.documentElement.lang = lang;
  const en = lang === "en";
  i18n.forEach((el) => (el.innerHTML = en ? el.dataset.en : el.dataset.el));
  alts.forEach((el) => (el.alt = en ? el.dataset.enAlt : el.dataset.elAlt));
  $("use", langBtn).setAttribute("href", en ? "#flag-gr" : "#flag-gb");
  $("#mute").setAttribute("aria-label", en ? "Mute" : "Σίγαση");
  $("#volume").setAttribute("aria-label", en ? "Volume" : "Ένταση");
  $("#brightness").setAttribute("aria-label", en ? "Brightness" : "Φωτεινότητα");
  $("#bright-step").setAttribute("aria-label", en ? "Brightness: change level" : "Φωτεινότητα: αλλαγή επιπέδου");
  surface.setAttribute("aria-label", en ? "Ads on the screen" : "Διαφημίσεις στην οθόνη");
  renderStop(false);
  renderLive();
  if (typeof renderRide === "function") renderRide(true);
  if (titleBuilt) buildTitle(false);
  if (typeof renderTheme === "function" && themeBtn) renderTheme();
}
// Each language has its own page (/ and /en/), so Google can index both. The flag is a link; it keeps the section you are on.
langBtn.addEventListener("click", (e) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  location.href = langBtn.getAttribute("href") + location.hash;
});

/* ---------- Live measurement: the page measures the visitor the way the screen measures a passenger ---------- */
const live = { sensedAt: 0, views: 0, viewing: false, touches: 0, code: "" };
function setLive(id, text, animate = true) { tick(document.getElementById(id), text, animate); }
const clock = (ms) => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };

function renderLive() {
  const en = isEn();
  setLive("m-presence", live.sensedAt ? `${en ? "Here for" : "Εδώ για"} ${clock(performance.now() - live.sensedAt)}` : (en ? "Waiting…" : "Αναμονή…"), false);
  const viewText = live.views
    ? `${live.views} ${en ? (live.views === 1 ? "completed view" : "completed views") : (live.views === 1 ? "ολοκληρωμένη προβολή" : "ολοκληρωμένες προβολές")}`
    : live.viewing ? (en ? "Playing…" : "Σε εξέλιξη…") : (en ? "Not yet" : "Όχι ακόμα");
  setLive("m-view", viewText);
  setLive("m-touch", `${live.touches} ${en ? (live.touches === 1 ? "touch" : "touches") : (live.touches === 1 ? "άγγιγμα" : "αγγίγματα")}`);
  setLive("m-code", live.code, false);
  const ad = ads[current];
  setLive("m-area", `${en ? ad.dataset.areaEn : ad.dataset.area}, ${ad.dataset.time}`, false);
}

live.code = visitCode;

function sense() { if (live.sensedAt) return; live.sensedAt = performance.now(); renderLive(); }
["pointermove", "pointerdown", "keydown", "wheel", "touchstart", "scroll"].forEach((t) => addEventListener(t, sense, { passive: true, once: true }));
addEventListener("pointerdown", () => { live.touches += 1; renderLive(); });

// A view counts once the measurement section has been at least half on screen for two seconds.
let viewTimer = 0;
const viewWatch = new IntersectionObserver(([e]) => {
  const on = e.intersectionRatio >= 0.5;
  if (on && !live.viewing) {
    live.viewing = true;
    viewTimer = setTimeout(() => { live.views += 1; live.viewing = false; renderLive(); }, 2000);
  } else if (!on && live.viewing) {
    live.viewing = false; clearTimeout(viewTimer);
  }
  renderLive();
}, { threshold: [0, 0.5, 1] });
viewWatch.observe($("#receipt"));
setInterval(() => { if (!document.hidden && live.sensedAt) renderLive(); }, 1000);

/* ---------- The passenger bar works ---------- */
const volume = $("#volume"), brightness = $("#brightness"), mute = $("#mute"), dim = $(".screen__dim");
function paintFill(input) { input.style.setProperty("--fill", `${((input.value - input.min) / (input.max - input.min)) * 100}%`); }
function setMuted(m) { mute.setAttribute("aria-pressed", m); $("use", mute).setAttribute("href", m ? "#i-muted" : "#i-volume"); }
volume.addEventListener("input", () => { paintFill(volume); setMuted(Number(volume.value) === 0); });
mute.addEventListener("click", (e) => {
  e.preventDefault();
  const m = mute.getAttribute("aria-pressed") !== "true";
  setMuted(m);
  if (m) { volume.dataset.prev = volume.value; volume.value = 0; } else { volume.value = volume.dataset.prev || 60; }
  paintFill(volume);
});
brightness.addEventListener("input", () => { paintFill(brightness); dim.style.opacity = ((100 - brightness.value) / 100) * 0.85; });
$("#bright-step").addEventListener("click", (e) => {
  e.preventDefault();
  const v = Number(brightness.value);
  brightness.value = v > 75 ? 65 : v > 45 ? 30 : 100;
  brightness.dispatchEvent(new Event("input"));
});
paintFill(volume); paintFill(brightness);

/* ---------- Dark (default) and light ---------- */
const themeBtn = $("#theme");
function renderTheme() {
  const dark = document.documentElement.dataset.theme !== "light", en = isEn();
  themeBtn.setAttribute("aria-pressed", dark);
  themeBtn.setAttribute("aria-label", dark ? (en ? "Light theme" : "Φωτεινό θέμα") : (en ? "Dark theme" : "Σκούρο θέμα"));
  document.querySelector('meta[name="theme-color"]').content = dark ? "#0a0a0a" : "#f4f0e6";
}
themeBtn.addEventListener("click", () => {
  const light = document.documentElement.dataset.theme !== "light";
  document.documentElement.dataset.theme = light ? "light" : "dark";
  try { localStorage.setItem("lumo-theme", light ? "light" : "dark"); } catch (e) {}
  renderTheme();
});
renderTheme();

/* ---------- The real screen on a headrest: the photo stage scales to its frame ---------- */
const incar = $("#incar");
const incarSize = new ResizeObserver(() => incar.style.setProperty("--s", incar.clientWidth / 615));
incarSize.observe(incar);

/* ---------- Header and reveals ---------- */
const topBar = $("#top-bar");
const yellowBand = $("#owners");
const onScroll = () => {
  topBar.classList.toggle("is-scrolled", scrollY > 8);
  // Over the yellow taxi-owner band the header turns dark, so the logo's yellow dot never melts into the yellow.
  const r = yellowBand.getBoundingClientRect(), mid = topBar.getBoundingClientRect().height / 2;
  topBar.classList.toggle("is-on-yellow", r.top <= mid && r.bottom >= mid);
};
addEventListener("scroll", onScroll, { passive: true }); onScroll();
const revealWatch = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add("is-in"); revealWatch.unobserve(e.target); }
}), { rootMargin: "0px 0px -8% 0px" });
$$(".reveal").forEach((el) => revealWatch.observe(el));

// "Who are you" focuses the heading of the part it jumps to, for keyboard and screen-reader users.
$$(".tile[href], .skip").forEach((a) => a.addEventListener("click", () => {
  const t = document.querySelector(a.getAttribute("href"));
  const h = t && (t.matches("h2, h3") ? t : $("h2, h3", t));
  if (h) setTimeout(() => { h.tabIndex = -1; h.focus({ preventScroll: true }); }, reduceMotion ? 0 : 600);
}));

/* ---------- Contact ---------- */
const form = $("#contact-form"), sent = $("#sent");
$$("[data-role]").forEach((a) => a.addEventListener("click", () => {
  const r = $(`input[value="${a.dataset.role}"]`, form);
  if (r) r.checked = true;
}));
const mailLink = $("#mail-link");
mailLink.textContent = CONTACT_EMAIL;
mailLink.href = `mailto:${CONTACT_EMAIL}`;

function validate() {
  let first = null;
  ["f-name", "f-contact", "f-message"].forEach((id) => {
    const input = $(`#${id}`), ok = input.value.trim() !== "";
    input.closest(".field").classList.toggle("is-invalid", !ok);
    input.setAttribute("aria-invalid", !ok);
    if (!ok) input.setAttribute("aria-describedby", `${id}-error`);
    if (!ok && !first) first = input;
  });
  if (first) first.focus();
  return !first;
}
$$("#f-name, #f-contact, #f-message").forEach((input) => input.addEventListener("input", () => {
  if (input.value.trim()) { input.closest(".field").classList.remove("is-invalid"); input.setAttribute("aria-invalid", "false"); }
}));

// The form sends the message straight to us. The visitor never has to open an email app.
const sendBtn = $("#f-send"), status = $("#f-status");
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!validate()) return;
  const d = new FormData(form);
  if (d.get("botcheck")) return;
  const role = $('input[name="role"]:checked + span', form).textContent;
  const company = d.get("company").trim(), name = d.get("name").trim(), contact = d.get("contact").trim();
  const payload = {
    access_key: FORM_KEY,
    subject: `Lumo demo: ${role}${company ? ", " + company : ""}`,
    from_name: "lumomedia.gr",
    name, company, role, message: d.get("message").trim(),
    [contact.includes("@") ? "email" : "phone"]: contact,
    page: isEn() ? "English" : "Ελληνικά",
  };
  const en = isEn();
  status.classList.remove("is-error");
  status.textContent = en ? "Sending…" : "Αποστολή…";
  sendBtn.disabled = true;
  try {
    if (!FORM_KEY) throw new Error("no key");
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
    });
    const out = await res.json().catch(() => ({}));
    if (!res.ok || out.success === false) throw new Error(out.message || res.status);
    form.reset();
    status.textContent = "";
    form.hidden = true; sent.hidden = false;
    const h = $("#sent h3"); h.tabIndex = -1; h.focus();
  } catch (err) {
    status.classList.add("is-error");
    status.innerHTML = en
      ? `It didn't go through. Try again, or write to <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>.`
      : `Δεν στάλθηκε. Δοκίμασε ξανά ή γράψε στο <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>.`;
  } finally {
    sendBtn.disabled = false;
  }
});
$("#sent-edit").addEventListener("click", () => { sent.hidden = true; form.hidden = false; $("#f-name").focus(); });

/* ---------- The ride: the route draws itself as you scroll ---------- */
const ride = $("#ride"), route = $("#route"), taxi = $("#taxi"), taxiGlow = $("#taxi-glow");
const rideSteps = $$(".ride__steps li"), rideN = $("#ride-n"), rideBar = $("#ride-bar");
const STOPS = [
  { at: 0.03, el: "Κουκάκι", en: "Koukaki" },
  { at: 0.36, el: "Σύνταγμα", en: "Syntagma" },
  { at: 0.66, el: "Εξάρχεια", en: "Exarchia" },
  { at: 0.97, el: "Γκάζι", en: "Gazi" },
];
const routeLen = route.getTotalLength();
route.style.strokeDasharray = routeLen;
const stopsG = $("#stops");
stopsG.innerHTML = STOPS.map((s, i) => {
  const p = route.getPointAtLength(routeLen * s.at);
  const last = i === STOPS.length - 1;
  const tx = last ? 0 : 22, ty = last ? 44 : 8, anchor = last ? "middle" : "start";
  return `<g class="stop" transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})"><circle class="stop__ping" r="11"/><circle r="11"/><text x="${tx}" y="${ty}" text-anchor="${anchor}">${s.el}</text></g>`;
}).join("");
const stopEls = $$(".stop", stopsG);
let rideStep = -1, rideP = -1, rideCur = -1, rideRaf = 0;
const rideStatic = reduceMotion;
if (rideStatic) ride.classList.add("ride--static");

function renderRide(force = false) {
  const en = isEn();
  if (force) stopEls.forEach((g, i) => ($("text", g).textContent = en ? STOPS[i].en : STOPS[i].el));
  let p = 1;
  if (!rideStatic) {
    const r = ride.getBoundingClientRect();
    p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
  }
  if (!force && Math.abs(p - rideP) < 0.001) return;
  rideP = p;
  // The taxi glides toward the scroll position instead of jumping with each wheel step.
  if (force || rideStatic || rideCur < 0) { rideCur = p; drawRide(p); return; }
  if (!rideRaf) rideRaf = requestAnimationFrame(rideGlide);
}
function rideGlide() {
  rideCur += (rideP - rideCur) * 0.12;
  if (Math.abs(rideP - rideCur) < 0.0004) rideCur = rideP;
  drawRide(rideCur);
  rideRaf = rideCur === rideP ? 0 : requestAnimationFrame(rideGlide);
}
function drawRide(p) {
  const d = Math.min(1, p * 1.06);
  route.style.strokeDashoffset = routeLen * (1 - d);
  const at = route.getPointAtLength(routeLen * d), ahead = route.getPointAtLength(Math.min(routeLen, routeLen * d + 8));
  const ang = Math.atan2(ahead.y - at.y, ahead.x - at.x) * 180 / Math.PI;
  taxi.setAttribute("transform", `translate(${at.x.toFixed(1)} ${at.y.toFixed(1)}) rotate(${(d >= 1 ? -5 : ang).toFixed(1)})`);
  taxi.classList.toggle("is-parked", d >= 1); taxiGlow.setAttribute("cx", at.x.toFixed(1)); taxiGlow.setAttribute("cy", at.y.toFixed(1));
  stopEls.forEach((g, i) => g.classList.toggle("is-on", d >= STOPS[i].at - 0.005));
  rideBar.style.setProperty("--p", p);
  const step = rideStatic ? 3 : Math.min(3, Math.floor(p * 4.2));
  if (step !== rideStep) {
    rideStep = step;
    rideSteps.forEach((li, i) => li.classList.toggle("is-on", rideStatic || i === step));
    rideN.textContent = String(step + 1).padStart(2, "0");
  }
}

/* ---------- Scroll: progress line and the ride, in one frame ---------- */
const scrollLine = $("#scrollbar");
let ticking = false;
function onFrame() {
  ticking = false;
  const max = document.documentElement.scrollHeight - innerHeight;
  scrollLine.style.setProperty("--p", max > 0 ? scrollY / max : 0);
  renderRide();
  heroParallax();
}
addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onFrame); } }, { passive: true });
addEventListener("resize", () => renderRide(true), { passive: true });

/* ---------- Numbers count when they arrive ---------- */
const fmt = (v, dec) => (dec ? v.toFixed(dec).replace(".", isEn() ? "." : ",") : String(Math.round(v)));
const countWatch = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (!e.isIntersecting) return;
  countWatch.unobserve(e.target);
  const el = e.target, to = Number(el.dataset.to), from = Number(el.dataset.from || 0), dec = Number(el.dataset.dec || 0);
  if (reduceMotion) { el.textContent = fmt(to, dec); return; }
  const t0 = performance.now(), dur = from > to ? 650 : 1300;
  const step = (t) => {
    const k = Math.min(1, (t - t0) / dur), ease = 1 - Math.pow(1 - k, 4);
    el.textContent = fmt(from + (to - from) * ease, dec);
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}), { threshold: 0.6 });
$$(".count").forEach((el) => countWatch.observe(el));

/* ---------- Pointer: the hero glow, tile spotlights, magnetic buttons ---------- */
if (!reduceMotion && matchMedia("(hover: hover) and (pointer: fine)").matches) {
  const hero = $("#intro");
  hero.addEventListener("pointermove", (e) => {
    const r = hero.getBoundingClientRect();
    hero.style.setProperty("--mx", `${e.clientX - r.left}px`);
    hero.style.setProperty("--my", `${e.clientY - r.top}px`);
  });
  $$(".spot").forEach((el) => el.addEventListener("pointermove", (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty("--x", `${e.clientX - r.left}px`);
    el.style.setProperty("--y", `${e.clientY - r.top}px`);
  }));
  $$(".magnet").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      el.style.transform = `translate(${(x * 0.18).toFixed(1)}px, ${(y * 0.3).toFixed(1)}px)`;
    });
    el.addEventListener("pointerleave", () => (el.style.transform = ""));
  });
}

/* ---------- The receipt: today's date and a barcode made from the visit code ---------- */
const now = new Date();
$("#r-date").textContent = `${String(now.getDate()).padStart(2, "0")}.${String(now.getMonth() + 1).padStart(2, "0")}.${now.getFullYear()} · ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
$("#r-bars").innerHTML = [...visitCode.repeat(3)].map((c, i) => {
  const n = c.charCodeAt(0) + i * 7;
  return `<i style="flex:${1 + (n % 3)};${n % 5 === 0 ? "background:transparent" : ""}"></i>`;
}).join("");

renderRide(true);

/* ---------- The hero title: one block on top, every line the same size, the longest one edge to edge ---------- */
const TITLE = {
  el: { label: "Κάθε διαδρομή, μια βιτρίνα.", wide: "ΚΑΘΕ ΔΙΑΔΡΟΜΗ,|ΜΙΑ *ΒΙΤΡΙΝΑ.*", narrow: "ΚΑΘΕ|ΔΙΑΔΡΟΜΗ,|ΜΙΑ|*ΒΙΤΡΙΝΑ.*" },
  en: { label: "Every ride, a shop window.", wide: "EVERY RIDE,|A *SHOP WINDOW.*", narrow: "EVERY|RIDE,|A SHOP|*WINDOW.*" },
};
const heroTitle = $("#hero-h1"), heroStage = $("#stage"), heroIn = $(".hero__in");
const narrow = matchMedia("(max-width: 700px)");
let titleBuilt = false;
function buildTitle(animate) {
  const t = TITLE[isEn() ? "en" : "el"];
  heroTitle.setAttribute("aria-label", t.label);
  heroTitle.innerHTML = (narrow.matches ? t.narrow : t.wide).split("|").map((line, i) => {
    const inner = line.split("*").map((part, k) => (k % 2 ? `<em>${part}</em>` : part)).join("");
    return `<span class="ln" aria-hidden="true"><span class="ln__in" style="--d:${i}">${inner}</span></span>`;
  }).join("");
  heroTitle.classList.toggle("is-static", !animate || reduceMotion);
  titleBuilt = true;
  fitTitle();
}
function fitTitle() {
  const W = heroTitle.clientWidth;
  if (!W) return;
  heroTitle.style.fontSize = "100px";
  const widest = Math.max(...$$(".ln__in", heroTitle).map((el) => el.getBoundingClientRect().width));
  let size = (100 * W) / widest * 0.995;
  // On a desktop the title and the screen share the first view: the title never takes more than about a third of it.
  if (innerWidth > 1080) size = Math.min(size, (innerHeight - 92) * 0.15);
  heroTitle.style.fontSize = `${size.toFixed(1)}px`;
  // The screen fills its column, but stays short enough to sit fully in the first view.
  if (innerWidth > 1080) {
    const col = heroStage.parentElement.clientWidth * 7 / 12;
    const free = innerHeight - (heroTitle.getBoundingClientRect().bottom + scrollY) - 56;
    heroStage.style.setProperty("--dw", `${Math.round(Math.max(440, Math.min(col, free / 0.67, 860)))}px`);
  } else heroStage.style.removeProperty("--dw");
}
narrow.addEventListener("change", () => buildTitle(false));
addEventListener("resize", () => { if (titleBuilt) fitTitle(); }, { passive: true });
if (document.fonts && document.fonts.load) {
  document.fonts.load('700 100px "Google Sans"', "ΚΑΘΕ ΔΙΑΔΡΟΜΗ EVERY").then(() => titleBuilt && fitTitle(), () => {});
  if (document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", () => titleBuilt && fitTitle());
}
addEventListener("load", () => titleBuilt && fitTitle());

// Scrolling away, the screen comes forward a little.
function heroParallax() {
  if (reduceMotion) return;
  const p = Math.min(1, Math.max(0, scrollY / innerHeight));
  if (p >= 1 && heroParallax.done) return;
  heroParallax.done = p >= 1;
  heroStage.style.transform = `translateY(${(p * -4).toFixed(2)}vh) scale(${(1 + p * 0.06).toFixed(3)})`;
}

/* ---------- Start ---------- */
$("#year").textContent = new Date().getFullYear();
if (isEn()) setLang("en");
buildTitle(true);
show(0, false);
renderLive();
