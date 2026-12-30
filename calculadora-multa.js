/* HRTIC · calculadora de multas laborales (SUNAFIL) · v1.1 · 22/12/2026 (auditoría independiente del 21/12/2026)
   Escala: D.S. N.º 019-2006-TR, art. 48, con el texto del D.S. N.º 008-2020-TR (multas en UIT). La tabla MYPE solo se aplica con REMYPE.
   Misma escala que el módulo Cumplimiento de PRAOLIR (prueba_calculadora_multa.mjs la compara valor por valor).
   Reducción al 30 %: Ley N.º 28806, art. 40, literal a), solo para lo subsanable (RLGIT, art. 49). No se aplica a la asistencia ni al hostigamiento.
   Topes: 300 UIT (Ley N.º 28806, art. 39) y, con REMYPE, 1 % de los ingresos netos (RLGIT, art. 48.1-A).
   Seguro Vida Ley (decisión de Ernesto, 21/12/2026): va aparte, con su monto; el numeral 24.12 cuenta una infracción por cada trabajador afectado.
   La UIT se toma del año en curso; si aún no está cargada, se usa la última publicada y se avisa. Todo se calcula en el navegador. */
(function (raiz) {
  "use strict";
  var UIT = { 2026: 5500, 2027: 5700 };  // 2026: D.S. N.º 301-2025-EF. 2027: D.S. N.º 325-2026-EF. Agregar 2028 cuando se publique su decreto.
  var ESCALA = {
    micro: { cortes: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], leve: [0.045, 0.05, 0.07, 0.08, 0.09, 0.11, 0.14, 0.16, 0.18, 0.23],
      grave: [0.11, 0.14, 0.16, 0.18, 0.20, 0.25, 0.29, 0.34, 0.38, 0.45], muy_grave: [0.23, 0.25, 0.29, 0.32, 0.36, 0.41, 0.47, 0.54, 0.61, 0.68] },
    pequena: { cortes: [5, 10, 20, 30, 40, 50, 60, 70, 99, 100], leve: [0.09, 0.14, 0.18, 0.23, 0.32, 0.45, 0.61, 0.83, 1.01, 2.25],
      grave: [0.45, 0.59, 0.77, 0.97, 1.26, 1.62, 2.09, 2.43, 2.81, 4.50], muy_grave: [0.77, 0.99, 1.28, 1.64, 2.14, 2.75, 3.56, 4.32, 4.95, 7.65] },
    general: { cortes: [10, 25, 50, 100, 200, 300, 400, 500, 999, 1000], leve: [0.26, 0.89, 1.26, 2.33, 3.10, 3.73, 5.30, 7.61, 10.87, 15.52],
      grave: [1.57, 3.92, 5.22, 6.53, 7.83, 10.45, 13.06, 18.28, 20.89, 26.12], muy_grave: [2.63, 5.25, 7.88, 11.56, 14.18, 18.39, 23.64, 31.52, 42.03, 52.53] }
  };
  var NIVEL = { leve: "Leve", grave: "Grave", muy_grave: "Muy grave" };
  var TOPE_TOTAL = 300;                          // UIT · Ley N.º 28806, art. 39 (multa máxima por el total de infracciones)
  var TOPE_REMYPE = { micro: 1.5, pequena: 17 };  // UIT · 1 % (RLGIT, art. 48.1-A) de las ventas máximas de cada categoría: 150 y 1,700 UIT
  /* clave: [título, numeral del D.S. 019-2006-TR, gravedad, no se reduce al 30 %, condición, una infracción por cada trabajador] */
  var FALTAS = {
    asistencia: ["Sin registro de asistencia de todo el personal", "25.19", "muy_grave", true],
    contratos: ["Personal que sigue trabajando con el contrato vencido", "25.5", "muy_grave"],
    remuneraciones: ["Sueldos u horas extra sin pagar completos o a tiempo", "24.4", "grave"],
    cts: ["CTS sin depositar", "24.5", "grave", false, "no_micro"],
    vacaciones: ["Vacaciones que no se gozan dentro del año siguiente", "25.6", "muy_grave"],
    boletas: ["Boletas sin entregar dentro del plazo", "23.2", "leve"],
    vida_ley: ["Sin póliza de Seguro Vida Ley", "24.12", "grave", false, "", true],
    comite_sst: ["Sin supervisor o Comité de seguridad y salud", "27.12", "grave"],
    examenes: ["Exámenes médicos ocupacionales vencidos o sin hacer", "28.13", "muy_grave"],
    risst: ["Sin Reglamento Interno de seguridad y salud", "28.9", "muy_grave", false, "desde_20"],
    hostigamiento: ["Sin capacitación ni difusión contra el hostigamiento sexual", "24.22", "grave", true]
  };
  function r2(x) { return Math.round(x * 100) / 100; }
  function multaUIT(regimen, gravedad, n) {
    var e = ESCALA[regimen] || ESCALA.general, i = 0;
    while (i < e.cortes.length - 1 && n > e.cortes[i]) i++;
    return e[gravedad][i];
  }
  function aplica(clave, regimen, n) {
    var c = FALTAS[clave][4];
    return !(c === "no_micro" && regimen === "micro") && !(c === "desde_20" && n < 20);
  }
  function calcular(d, anio) {
    var a = UIT[anio] ? anio : Math.max.apply(null, Object.keys(UIT).map(Number)), uit = UIT[a], filas = [], aparte = [], total = 0, fija = 0;
    (d.faltas || []).forEach(function (k) {
      if (!FALTAS[k] || !aplica(k, d.regimen, d.n)) return;
      var f = FALTAS[k], u = f[5] ? r2(d.n * multaUIT(d.regimen, f[2], 1)) : multaUIT(d.regimen, f[2], d.n), m = r2(u * uit);
      var x = { clave: k, titulo: f[0], numeral: f[1], nivel: NIVEL[f[2]], uit: u, multa: m, insubsanable: !!f[3], por_trabajador: !!f[5] };
      if (f[5]) { aparte.push(x); return; }
      filas.push(x); total = r2(total + m); if (f[3]) fija = r2(fija + m);
    });
    filas.sort(function (x, y) { return y.multa - x.multa; });
    var suma = total, tope = r2(Math.min(TOPE_TOTAL, TOPE_REMYPE[d.regimen] || TOPE_TOTAL) * uit);
    total = Math.min(suma, tope);
    aparte.forEach(function (x) { if (x.multa > tope) { x.multa = tope; x.con_tope = true; } });
    return { filas: filas, aparte: aparte, suma: suma, tope: suma > tope ? tope : 0, limite: tope, total: total, corrigiendo: r2(Math.min(fija + (suma - fija) * 0.3, tope)), uit: uit, anio: a, atrasada: a !== anio };
  }
  if (typeof module !== "undefined" && module.exports) { module.exports = { calcular: calcular, multaUIT: multaUIT, FALTAS: FALTAS, aplica: aplica, UIT: UIT }; return; }

  var f = document.getElementById("f-multa"), s = document.getElementById("s-multa"); if (!f || !s) return;
  var soles = function (x) { return "S/ " + x.toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  function datos() {
    var r = f.querySelector("input[name=regimen]:checked");
    var n = +f.trabajadores.value; return { n: n >= 1 && n <= 100000 && n === Math.floor(n) ? n : 0, regimen: r ? r.value : "",
      faltas: Array.prototype.filter.call(f.querySelectorAll("input[name=falta]:checked"), function (x) { return !x.closest("label").hidden; }).map(function (x) { return x.value; }) };
  }
  function el(t, txt, cls) { var x = document.createElement(t); if (txt) x.textContent = txt; if (cls) x.className = cls; return x; }
  function refrescar() {
    var d = datos();
    Array.prototype.forEach.call(f.querySelectorAll("input[name=falta]"), function (x) {
      var ok = !d.n || !d.regimen || aplica(x.value, d.regimen, d.n), c = x.closest("label"); c.hidden = !ok;
    });
  }
  function pintar(ir) {
    var d = datos(); s.textContent = ""; s.appendChild(el("span", "Resultado", "kicker"));
    if (!d.n || !d.regimen || !d.faltas.length) { s.appendChild(el("p", "Falta " + [!d.n && "el número de trabajadores (un entero de 1 a 100,000)", !d.regimen && "indicar si está en el REMYPE", !d.faltas.length && "marcar al menos un punto pendiente"].filter(Boolean).join(", ") + ".")); if (ir) s.focus(); return; }
    var c = calcular(d, +new Intl.DateTimeFormat("en-CA", { timeZone: "America/Lima", year: "numeric" }).format(new Date()));
    var solo = !c.filas.length, v = c.aparte[0];   // solo marcó Vida Ley: su monto es el resultado
    s.appendChild(el("p", solo ? "Multa potencial por el Seguro Vida Ley" : c.tope ? "Multa potencial con el tope legal" : "Multa potencial según la tabla")); s.appendChild(el("p", soles(solo ? v.multa : c.total), "total"));
    if (c.tope) s.appendChild(el("p", "La tabla suma " + soles(c.suma) + ", pero la multa total no puede superar " + (TOPE_REMYPE[d.regimen] ? "el 1 % de sus ingresos netos del ejercicio anterior. Con las ventas máximas de una " + (d.regimen === "micro" ? "microempresa (150 UIT)" : "pequeña empresa (1,700 UIT)") + ", ese límite es " + soles(c.tope) + "; si vende menos, baja más." : "las 300 UIT (" + soles(c.tope) + ")."), "calc-nota"));
    if (c.corrigiendo < c.total) { var b = el("p"); b.appendChild(document.createTextNode("Puede bajar hasta ")); b.appendChild(el("strong", soles(c.corrigiendo)));
      b.appendChild(document.createTextNode(" si, después del acta y antes de que venza el plazo para apelar, acredita que corrigió los puntos que se pueden subsanar.")); s.appendChild(b); }
    if (v) s.appendChild(el("p", (solo ? "" : "Aparte, por el Seguro Vida Ley: " + soles(v.multa) + ". No está sumado. ") + "La norma cuenta una infracción por cada trabajador sin póliza (numeral 24.12)" + (v.con_tope ? "; aquí ya se aplica el tope legal." : ".") + (!solo && c.total + v.multa > c.limite ? " Los dos montos juntos no pueden superar " + soles(c.limite) + "." : ""), "calc-nota"));
    if (v || c.filas.some(function (x) { return !x.insubsanable; })) s.appendChild(el("p", "Si corrige dentro del plazo que le da el inspector, no hay multa por los puntos que se pueden subsanar.", "calc-nota"));
    if (d.n <= 10) s.appendChild(el("p", "Con 10 trabajadores o menos, la inspección le corresponde al gobierno regional; en Lima Metropolitana, a la Dirección Regional de Trabajo.", "calc-nota"));
    if (!solo) { var w = el("div", "", "tabla-scroll"), t = el("table", "", "tabla-guia"), h = el("tr"); ["Punto pendiente", "Multa"].forEach(function (x, i) { var q = el("th", x, i ? "num" : ""); q.scope = "col"; h.appendChild(q); });
    var th = el("thead"); th.appendChild(h); t.appendChild(th); var tb = el("tbody");
    c.filas.forEach(function (x) { var r = el("tr"); var c1 = el("td", x.titulo); c1.appendChild(el("br")); c1.appendChild(el("span", x.nivel + ", D.S. N.º 019-2006-TR, " + x.numeral + (x.insubsanable ? "; sin reducción al 30 %" : ""), "calc-nota")); r.appendChild(c1); r.appendChild(el("td", soles(x.multa), "num")); tb.appendChild(r); });
    t.appendChild(tb); w.appendChild(t); s.appendChild(w); }
    var g = el("div", "", "calc-botones"), a1 = el("a", "Hacer el diagnóstico completo", "boton boton-cian"); a1.href = "https://app.hrticonsultores.com/diagnostico"; a1.target = "_blank"; a1.rel = "noopener"; a1.setAttribute("aria-label", "Hacer el diagnóstico completo (se abre en otra pestaña)");
    var a2 = el("a", "Ver PRAOLIR en una demo", "boton boton-borde"); a2.href = "/demo.html"; g.appendChild(a1); g.appendChild(a2); s.appendChild(g);
    s.appendChild(el("p", "Calculado con la UIT de " + c.anio + " (S/ " + c.uit.toLocaleString("es-PE") + ") y con " + d.n + (d.n === 1 ? " trabajador afectado" : " trabajadores afectados") + " en cada punto." + (c.atrasada ? " Falta actualizar a la UIT del año en curso: el monto cambiará." : ""), "calc-nota"));
    if (ir) { s.focus({ preventScroll: true }); s.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }
  }
  f.addEventListener("input", function () { refrescar(); if (s.querySelector(".total")) { s.textContent = ""; s.appendChild(el("span", "Resultado", "kicker")); s.appendChild(el("p", "Cambió un dato. Presione Calcular la multa otra vez.")); } });
  f.addEventListener("submit", function (e) { e.preventDefault(); refrescar(); pintar(true); });
  refrescar();
})(this);
