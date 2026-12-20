// Graphen mit Schiebereglern: <div class="graph" data-graph="scheitelform"></div>
// Neuer Graph = neuer Eintrag in GRAPHEN. regler: [Name, min, max, Schritt, Start]
(() => {
const de = (x, n = 2) => String(+x.toFixed(n)).replace(".", "{,}").replace("-", "-");
const tx = (x, n = 2) => String(+x.toFixed(n)).replace(".", ",").replace("-", "−");
const vz = (x, v = "") => x === 0 ? "" : (x < 0 ? "-" : "+") + de(Math.abs(x)) + v;          // +3 / -2
const kl = d => d === 0 ? "x" : `(x${vz(-d)})`;                                               // (x-3)
const fa = a => a === 1 ? "" : a === -1 ? "-" : de(a);                                        // Faktor
const binom = (n, k) => { let b = 1; for (let i = 1; i <= k; i++) b = b * (n - k + i) / i; return b; };

const GRAPHEN = {
  scheitelform: { x: [-6, 6], y: [-6, 6], regler: [["a", -3, 3, .5, 1], ["d", -4, 4, .5, 2], ["e", -4, 4, .5, -3]],
    kurven: p => [[x => x * x, "g2", 1], [x => p.a * (x - p.d) ** 2 + p.e, "g1"]],
    punkte: p => [[p.d, p.e, "S"]],
    formel: p => p.a === 0 ? `f(x)=${de(p.e)}` : `f(x)=${fa(p.a)}${kl(p.d)}^2${vz(p.e)}`,
    info: p => p.a === 0 ? "Für a = 0 bleibt nur eine waagrechte Gerade, keine Parabel." : `Scheitel S(${tx(p.d)} | ${tx(p.e)}), nach ${p.a > 0 ? "oben" : "unten"} geöffnet, ${Math.abs(p.a) > 1 ? "schmaler als" : Math.abs(p.a) < 1 ? "breiter als" : "so breit wie"} die Normalparabel (gestrichelt)` },
  potenz: { x: [-4, 4], y: [-6, 6], regler: [["n", 1, 6, 1, 2], ["a", -3, 3, .5, 1]],
    kurven: p => [[x => p.a * x ** p.n, "g1"]], punkte: p => [[1, p.a, "A"]],
    formel: p => p.a === 0 ? "f(x)=0" : `f(x)=${fa(p.a)}x${p.n > 1 ? "^" + p.n : ""}`,
    info: p => p.a === 0 ? "Für a = 0 ist f überall 0." : p.n % 2 ? "n ungerade: punktsymmetrisch zum Ursprung" : "n gerade: achsensymmetrisch zur y-Achse" },
  hyperbel: { x: [-6, 6], y: [-6, 6], regler: [["a", -4, 4, .5, 1], ["d", -4, 4, .5, 0], ["e", -4, 4, .5, 0]],
    kurven: p => [[x => p.a / (x - p.d) + p.e, "g1"]], pol: p => p.d, waagrecht: p => p.e,
    formel: p => p.a === 0 ? `f(x)=${de(p.e)}` : `f(x)=${p.a < 0 ? "-" : ""}\\frac{${de(Math.abs(p.a))}}{x${vz(-p.d)}}${vz(p.e)}`,
    info: p => `Asymptoten: x = ${tx(p.d)} und y = ${tx(p.e)}` },
  transformation: { x: [-6, 6], y: [-6, 6], regler: [["n", 1, 5, 1, 3], ["a", -3, 3, .5, 1], ["c", -4, 4, .5, 2], ["d", -4, 4, .5, 1]],
    kurven: p => [[x => x ** p.n, "g2", 1], [x => p.a * (x - p.c) ** p.n + p.d, "g1"]],
    formel: p => p.a === 0 ? `g(x)=${de(p.d)}` : `g(x)=${fa(p.a)}${kl(p.c)}${p.n > 1 ? "^" + p.n : ""}${vz(p.d)}`,
    info: p => [p.c ? `${tx(Math.abs(p.c))} nach ${p.c > 0 ? "rechts" : "links"}` : "", p.d ? `${tx(Math.abs(p.d))} nach ${p.d > 0 ? "oben" : "unten"}` : "", p.a < 0 ? "an der x-Achse gespiegelt" : "", Math.abs(p.a) !== 1 && p.a !== 0 ? `mit Faktor ${tx(Math.abs(p.a))} in y-Richtung gestreckt` : ""].filter(Boolean).join(", ") || "Keine Veränderung" },
  sinus: { x: [-1, 7], y: [-4, 4], regler: [["a", -3, 3, .5, 2], ["b", .5, 3, .5, 1], ["c", -3, 3, .5, 0], ["d", -1, 1, .5, 0]],
    kurven: p => [[Math.sin, "g2", 1], [x => p.a * Math.sin(p.b * (x - p.c)) + p.d, "g1"]],
    formel: p => p.a === 0 ? `f(x)=${de(p.d)}` : `f(x)=${fa(p.a)}\\sin\\left(${p.b === 1 ? "" : de(p.b)}${p.c === 0 ? "x" : p.b === 1 ? "x" + vz(-p.c) : kl(p.c)}\\right)${vz(p.d)}`,
    info: p => `Amplitude ${tx(Math.abs(p.a))}, Periode 2π/${tx(p.b)} ≈ ${tx(2 * Math.PI / p.b)}, Mittellinie y = ${tx(p.d)}` },
  sekante: { x: [-2, 5], y: [-2, 8], regler: [["a", -1, 2, .5, 1], ["h", .1, 2, .1, 2]],
    kurven: p => { const f = x => .5 * x * x, s = p.a + p.h / 2; return [[f, "g1"], [x => p.a * (x - p.a) + f(p.a), "g3", 1], [x => s * (x - p.a) + f(p.a), "g2"]]; },
    punkte: p => [[p.a, .5 * p.a ** 2, "P"], [p.a + p.h, .5 * (p.a + p.h) ** 2, "Q"]],
    formel: p => `\\frac{f(${de(p.a + p.h)})-f(${de(p.a)})}{${de(p.h)}}=${de(p.a + p.h / 2, 3)}\\qquad f'(${de(p.a)})=${de(p.a)}`,
    info: () => "f(x) = ½x²: Je kleiner h, desto näher liegt die Sekante (durchgezogen) an der Tangente (gestrichelt)." },
  normal: { x: [0, 20], y: [0, .45], yTeil: .1, regler: [["μ", 6, 14, .5, 10], ["σ", 1, 4, .25, 2]],
    kurven: p => [[x => Math.exp(-((x - p.μ) ** 2) / (2 * p.σ ** 2)) / (p.σ * Math.sqrt(2 * Math.PI)), "g1"]],
    flaeche: p => [p.μ - p.σ, p.μ + p.σ], formel: p => `P(${de(p.μ - p.σ)}\\le X\\le${de(p.μ + p.σ)})\\approx0{,}683`,
    info: () => "Die markierte Fläche zwischen μ − σ und μ + σ ist immer rund 68,3 %, egal wie breit die Glocke ist." },
  binomial: { x: [-1, 31], y: [0, .45], yTeil: .1, regler: [["n", 1, 30, 1, 20], ["p", .05, .95, .05, .3], ["k", 0, 30, 1, 6]],
    balken: p => Array.from({ length: p.n + 1 }, (_, k) => [k, binom(p.n, k) * p.p ** k * (1 - p.p) ** (p.n - k), k <= p.k]),
    formel: p => { const B = GRAPHEN.binomial.balken(p); return `P(X=${p.k})\\approx${de(p.k > p.n ? 0 : B[p.k][1], 4)}\\qquad P(X\\le${p.k})\\approx${de(B.filter(b => b[2]).reduce((s, b) => s + b[1], 0), 4)}`; },
    info: p => `Erwartungswert μ = ${tx(p.n * p.p)}, Standardabweichung σ ≈ ${tx(Math.sqrt(p.n * p.p * (1 - p.p)))}. Farbig: alle Werte bis k.` },
};

const B = 560, H = 400, R = 28;
document.querySelectorAll(".graph").forEach((box, nr) => {
  const g = GRAPHEN[box.dataset.graph];
  if (!g) { box.textContent = `Graph „${box.dataset.graph}“ gibt es nicht.`; return; }
  const p = Object.fromEntries(g.regler.map(r => [r[0], r[4]])), [x0, x1] = g.x, [y0, y1] = g.y;
  const X = x => R + (x - x0) / (x1 - x0) * (B - 2 * R), Y = y => H - R - (y - y0) / (y1 - y0) * (H - 2 * R);
  box.innerHTML = `<div class="formel"></div><svg viewBox="0 0 ${B} ${H}" role="img" aria-label="Interaktiver Graph"></svg><p class="info" aria-live="polite"></p><div class="regler"></div>`;
  const svg = box.querySelector("svg"), zahl = {};
  g.regler.forEach(([n, a, b, s, w]) => {
    const l = document.createElement("label"), i = Object.assign(document.createElement("input"), { type: "range", min: a, max: b, step: s });
    i.value = w; zahl[n] = document.createElement("span"); l.append(`${n} = `, zahl[n], i); box.querySelector(".regler").append(l);
    i.addEventListener("input", () => { p[n] = +i.value; malen(); });
  });
  const linie = (a, b, c, d, k) => `<line x1="${X(a)}" y1="${Y(b)}" x2="${X(c)}" y2="${Y(d)}" class="${k}"/>`;
  function pfad(f) {
    let d = "", alt = null; const N = 800;
    for (let i = 0; i <= N; i++) {
      const x = x0 + (x1 - x0) * i / N, y = f(x), gut = Number.isFinite(y) && Math.abs(y) < 60 * (y1 - y0);
      const sprung = alt !== null && Math.abs(y - alt) > 3 * (y1 - y0);
      d += gut ? `${alt === null || sprung ? "M" : "L"}${X(x).toFixed(1)} ${Y(y).toFixed(1)}` : ""; alt = gut ? y : null;
    }
    return d;
  }
  function malen() {
    let s = `<defs><clipPath id="g${nr}"><rect x="${R}" y="${R}" width="${B - 2 * R}" height="${H - 2 * R}"/></clipPath></defs>`;
    const st = x1 - x0 > 15 ? 5 : 1, yt = g.yTeil || (y1 - y0 > 15 ? 5 : 1), ax = Math.max(x0, Math.min(0, x1)), ay = Math.max(y0, Math.min(0, y1));
    for (let x = Math.ceil(x0 / st) * st; x <= x1; x += st) { s += linie(x, y0, x, y1, "gitter"); if (x) s += `<text x="${X(x)}" y="${Y(ay) + 15}" text-anchor="middle">${tx(x)}</text>`; }
    for (let i = Math.ceil(y0 / yt); i * yt <= y1 + 1e-9; i++) { const y = i * yt; s += linie(x0, y, x1, y, "gitter"); if (i) s += `<text x="${X(ax) - 6}" y="${Y(y) + 4}" text-anchor="end">${tx(y)}</text>`; }
    s += linie(x0, ay, x1, ay, "achse") + linie(ax, y0, ax, y1, "achse") + `<g clip-path="url(#g${nr})">`;
    if (g.flaeche) { const [a, b] = g.flaeche(p), f = g.kurven(p)[0][0]; let d = `M${X(a)} ${Y(0)}`; for (let i = 0; i <= 80; i++) { const x = a + (b - a) * i / 80; d += `L${X(x)} ${Y(f(x))}`; } s += `<path d="${d}L${X(b)} ${Y(0)}Z" fill="var(--g1)" opacity=".25"/>`; }
    (g.balken ? g.balken(p) : []).forEach(([k, w, an]) => s += `<rect x="${X(k - .4)}" width="${X(.8) - X(0)}" y="${Y(w)}" height="${Y(0) - Y(w)}" fill="var(--g1)" opacity="${an ? 1 : .3}"/>`);
    if (g.pol) s += `<path class="kurve" stroke="var(--g2)" stroke-dasharray="6 5" d="M${X(g.pol(p))} 0V${H}M0 ${Y(g.waagrecht(p))}H${B}"/>`;
    (g.kurven ? g.kurven(p) : []).forEach(([f, c, strich]) => s += `<path class="kurve" stroke="var(--${c})" ${strich ? 'stroke-dasharray="6 5"' : ""} d="${pfad(f)}"/>`);
    (g.punkte ? g.punkte(p) : []).forEach(([x, y, n]) => s += `<circle cx="${X(x)}" cy="${Y(y)}" r="5" fill="var(--g2)"/><text x="${X(x) + 9}" y="${Y(y) - 8}" style="font-size:15px;fill:var(--g2)">${n}</text>`);
    svg.innerHTML = s + "</g>";
    g.regler.forEach(([n]) => zahl[n].textContent = tx(p[n]));
    katex.render(g.formel(p), box.querySelector(".formel"), { throwOnError: false });
    box.querySelector(".info").textContent = g.info(p);
  }
  malen();
});
})();
