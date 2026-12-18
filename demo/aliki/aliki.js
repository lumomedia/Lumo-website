{
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Οι τέσσερις προορισμοί, όπως τους έδωσε ο Αλέξανδρος. Κάθε απάντηση έχει δικό της αποτέλεσμα.
  const Q = [
    { btn: "Σπίτι Νόντα", dest: "ΣΠΙΤΙ ΝΟΝΤΑ",
      day: "Σπίτι Νόντα. Ο ταξιτζής ξέρει τον δρόμο.", night: "Σπίτι Νόντα απόψε. Η βραδιά μόλις ξεκίνησε.",
      list: [["Προορισμός", "Σπίτι Νόντα"], ["Παρέα", "η γνωστή"], ["Επιστροφή", "όποτε βγει"]],
      qr: "Καλή βραδιά, Αλίκη" },
    { btn: "Nynn", dest: "NYNN",
      day: "Nynn. Κράτα μια θέση και για εμάς.", night: "Nynn απόψε. Φτάνουμε σε λίγο.",
      list: [["Προορισμός", "Nynn"], ["Διάθεση", "καλή"], ["Επιστροφή", "με ταξί, φυσικά"]],
      qr: "Καλή διασκέδαση, Αλίκη" },
    { btn: "Zelus", dest: "ZELUS",
      day: "Zelus. Φτάνεις σε λίγα λεπτά.", night: "Zelus απόψε. Η πόρτα σε περιμένει.",
      list: [["Προορισμός", "Zelus"], ["Διάθεση", "για όλα"], ["Επιστροφή", "δεν τη σκεφτόμαστε"]],
      qr: "Καλή διασκέδαση, Αλίκη" },
    { btn: "Για παϊδάκια στο Γερμενό", dest: "ΓΕΡΜΕΝΟ",
      day: "Γερμενό για παϊδάκια. Η όρεξη ήρθε ήδη.", night: "Παϊδάκια στο Γερμενό. Αξίζει κάθε χιλιόμετρο.",
      list: [["Προορισμός", "Γερμενό"], ["Στο τραπέζι", "παϊδάκια"], ["Δίαιτα", "από Δευτέρα"]],
      qr: "Καλή όρεξη, Αλίκη" }
  ];
  const DAY = {
    time: "18:30", sky: "Επιβάτισσα: Αλίκη", chip: "Η Αλίκη μπήκε στο ταξί",
    hook: "Αλίκη, μπήκες στο ταξί.", sub: "Πες μας πού πάμε."
  };
  const NIGHT = {
    time: "22:15", sky: "Επιβάτισσα: Αλίκη", chip: "Βράδυ · η Αλίκη βγαίνει",
    hook: "Αλίκη, πού πάμε απόψε;", sub: "Η βραδιά είναι δική σου."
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
    $("d-dest").textContent = S.pick === null ? "ΠΡΟΟΡΙΣΜΟΣ;" : Q[S.pick].dest;
    $("d-qr").textContent = "Σκάναρε για το lumomedia.gr";
    $("d-code").textContent = "Πού θα πάει η Αλίκη;";
    if (S.pick === null) return;
    const o = Q[S.pick];
    $("d-r-label").textContent = `ΠΡΟΟΡΙΣΜΟΣ · ${o.dest}`;
    $("d-r").textContent = S.night ? o.night : o.day;
    $("d-today").innerHTML = o.list.map(m => `<li>${esc(m[0])}<span>${esc(m[1])}</span></li>`).join("");
    $("d-code").textContent = o.qr;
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
