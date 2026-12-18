{
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Κάθε επιλογή: [κουμπί, πρόταση τη μέρα, πρόταση τη νύχτα]
  const Q = [
    ["Αύριο το πρωί", "Κοιμήσου 10 λεπτά από το αεροδρόμιο.", "Μην ξυπνήσεις στις 3. Κοιμήσου 10 λεπτά από το ATH."],
    ["Με ανταπόκριση", "Ανάμεσα σε δύο πτήσεις, ένα διαμέρισμα 100 μ. από τη θάλασσα.", "Ανταπόκριση αύριο; Κοιμήσου δίπλα στο ATH, όχι στο κέντρο."],
    ["Με οικογένεια", "Βίλα με ιδιωτική πισίνα, λίγα λεπτά από το ATH.", "Όλη η οικογένεια στο κρεβάτι, λίγα λεπτά από το ATH."],
    ["Για δουλειά", "Check-in με κωδικό και transfer όποτε το χρειαστείς.", "Αργά από το meeting; Check-in με κωδικό, χωρίς ρεσεψιόν."]
  ];
  const DAY = {
    time: "16:40", sky: "Προς αεροδρόμιο · 14°C", chip: "Αττική Οδός · προς ATH",
    hook: "Η πτήση σου είναι νωρίς;", label: "AIRSTAY · ΔΙΠΛΑ ΣΤΟ ATH",
    list: [["13 καταλύματα", "Σπάτα & Αρτέμιδα"], ["Check-in", "με κωδικό"], ["Transfer", "24/7"]],
    qr: "Σκάναρε για κράτηση", code: "Κωδικός: LUMOTAXI"
  };
  const NIGHT = {
    time: "23:50", sky: "Προς αεροδρόμιο · 9°C", chip: "Shuttle 24/7 · και τώρα",
    hook: "Πτήση στις 6;", label: "AIRSTAY · ΑΝΟΙΧΤΑ 24/7",
    list: [["Shuttle", "24/7"], ["Check-in", "όποια ώρα"], ["Ρεσεψιόν", "δεν χρειάζεται"]],
    qr: "Σκάναρε για κράτηση απόψε", code: "Κωδικός: LUMONIGHT"
  };

  $("d-opts").innerHTML = Q.map((o, n) => `<button type="button" data-i="${n}"><span>0${n + 1}</span>${esc(o[0])}</button>`).join("");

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
    $("d-quiz").hidden = S.pick !== null;
    $("d-result").hidden = S.pick === null;
    ad.classList.toggle("is-result", S.pick !== null);
    $("d-qr").textContent = M.qr;
    $("d-code").textContent = M.code;
    if (S.pick === null) return;
    $("d-r-label").textContent = M.label;
    $("d-r").textContent = Q[S.pick][S.night ? 2 : 1];
    $("d-today").innerHTML = M.list.map(m => `<li>${esc(m[0])}<span>${esc(m[1])}</span></li>`).join("");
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

  // Κεφαλίδα και θέμα, όπως στο κεντρικό site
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
