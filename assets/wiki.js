// Formeln, Filter der Übersichtstabellen, Drucken mit Lösungen
document.querySelectorAll(".arithmatex").forEach(el => {
  const t = el.textContent.trim(), block = t.startsWith("\\[");
  katex.render(t.slice(2, -2), el, { displayMode: block, throwOnError: false, strict: false });
});

// Formeln in Überschriften auch im Inhaltsverzeichnis setzen
document.querySelectorAll(".md-nav--secondary .md-ellipsis").forEach(el => {
  if (!el.textContent.includes("\\(")) return;
  el.innerHTML = el.innerHTML.replace(/\\\((.+?)\\\)/g, (_, f) => {
    const t = document.createElement("textarea"); t.innerHTML = f;
    return katex.renderToString(t.value, { throwOnError: false });
  });
});

document.querySelectorAll(".filter").forEach(box => {
  const kopf = [...box.querySelectorAll("thead th")].map(x => x.textContent.trim());
  const zeilen = [...box.querySelectorAll("tbody tr")];
  const url = new URLSearchParams(location.search), felder = [];
  const leiste = document.createElement("form"); leiste.className = "filterleiste";
  const zahl = document.createElement("p"); zahl.className = "filterzahl"; zahl.setAttribute("aria-live", "polite");
  const feld = (name, el) => { const l = document.createElement("label"); l.textContent = name; l.append(el); leiste.append(l); };
  const suche = Object.assign(document.createElement("input"), { type: "search", placeholder: "z. B. Tangente", value: url.get("suche") || "" });
  feld("Suche", suche);
  box.dataset.filter.split(",").forEach(name => {
    const i = kopf.indexOf(name), s = document.createElement("select");
    const werte = [...new Set(zeilen.flatMap(z => teile(z.cells[i].textContent)))].filter(w => w && w !== "–");
    if (name === "Thema" || name === "Niveau") werte.sort((a, b) => a.localeCompare(b, "de"));
    s.append(new Option("alle", ""), ...werte.map(w => new Option(w, w)));
    if (werte.includes(url.get(name.toLowerCase()))) s.value = url.get(name.toLowerCase());
    felder.push([i, s]); feld(name, s);
  });
  const leeren = Object.assign(document.createElement("button"), { type: "button", textContent: "Zurücksetzen" });
  leiste.append(leeren);
  function teile(t) { return t.split(" · ").map(x => x.trim()); }
  function anwenden() {
    const q = suche.value.trim().toLowerCase(); let n = 0;
    zeilen.forEach(z => {
      const ok = (!q || z.textContent.toLowerCase().includes(q)) && felder.every(([i, s]) => !s.value || teile(z.cells[i].textContent).includes(s.value));
      z.hidden = !ok; n += ok;
    });
    zahl.textContent = `${n} von ${zeilen.length} Einträgen`;
  }
  leiste.addEventListener("input", anwenden);
  leiste.addEventListener("submit", e => e.preventDefault());
  leeren.addEventListener("click", () => { leiste.reset(); suche.value = ""; felder.forEach(([, s]) => s.value = ""); anwenden(); });
  box.prepend(leiste, zahl); anwenden();
});

// Beim Drucken alle Lösungen aufklappen, danach wieder wie vorher
let zu = [];
addEventListener("beforeprint", () => { zu = [...document.querySelectorAll("details:not([open])")]; zu.forEach(d => d.open = true); });
addEventListener("afterprint", () => zu.forEach(d => d.open = false));

// Klick auf eine Skizze zeigt sie groß, Klick oder Esc schließt
const lupe = document.createElement("dialog"); lupe.className = "lupe"; document.body.append(lupe);
lupe.addEventListener("click", () => lupe.close());
document.querySelectorAll(".md-typeset figure img").forEach(b => b.addEventListener("click", () => { lupe.replaceChildren(b.cloneNode()); lupe.showModal(); }));

// Startseite: kurze Filme laufen nacheinander. Pause-Knopf, Punkte zum Springen, Ruhe bei „Bewegung reduzieren“ und außerhalb des Bildes
document.querySelectorAll(".filmreihe").forEach(reihe => {
  const v = reihe.querySelector("video"), text = reihe.querySelector(".film-text"), pause = reihe.querySelector(".film-pause");
  const filme = [...reihe.querySelectorAll("[data-film]")];
  let nr = 0, laeuft = !matchMedia("(prefers-reduced-motion: reduce)").matches, sichtbar = true;
  const zeichen = () => { pause.textContent = laeuft ? "❚❚" : "▶"; pause.setAttribute("aria-label", laeuft ? "Anhalten" : "Abspielen"); };
  const stand = () => {
    zeichen();
    if (laeuft && sichtbar) v.play().catch(e => { if (e.name === "NotAllowedError") { laeuft = false; zeichen(); } });
    else v.pause();
  };
  const zeige = i => {
    nr = i % filme.length;
    const f = filme[nr], d = f.dataset;
    filme.forEach(x => x.toggleAttribute("aria-current", x === f));
    if (!v.getAttribute("src").startsWith(d.film + ".")) { v.poster = laeuft ? "" : d.film + ".jpg"; v.src = d.film + ".mp4"; }
    const name = document.createElement("strong"), satz = document.createElement("span");
    name.textContent = f.title; satz.textContent = d.text; text.replaceChildren(name, " ", satz);
    if (d.ziel) text.append(" ", Object.assign(document.createElement("a"), { href: d.ziel, textContent: "Zum Artikel" }));
    stand();
  };
  filme.forEach((f, i) => f.addEventListener("click", () => zeige(i)));
  pause.addEventListener("click", () => { laeuft = !laeuft; stand(); });
  v.addEventListener("ended", () => zeige(nr + 1));
  new IntersectionObserver(([e]) => { sichtbar = e.isIntersecting; stand(); }).observe(v);
  if (laeuft) v.removeAttribute("poster");
  zeige(0);
});
