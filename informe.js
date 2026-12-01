/* =====================================================================
* INFORME DE REPORTE E INVESTIGACIÓN DE EVENTO — formato aprobado (caso 2026-004)
* Se arma en el navegador con pdfmake (texto real, no imagen) y se le agregan
* como anexo los PDF originales firmados con pdf-lib. Numeración de página continua.
* Integra Prevención SpA — Daniel Zunino Urrutia
* ===================================================================== */
(function (root) {
'use strict';
var C = { az: '#3340cf', az2: '#606ada', na: '#37abf1', na2: '#3196d5', ve: '#2e7d32', ro: '#c62828', tx: '#1f2733', gris: '#6b778c',
borde: '#c9d3e3', lab: '#eaf0f8', tira: '#f3f6fb', decl: '#f5f7fc' };
var W = 505;                         // ancho útil (A4 595 - márgenes 45+45)
var LH = 1.2;                        // alto de línea de Lato
var MED = null;                      // medidor de texto (se inyecta)
function s(x) { return x == null ? '' : String(x).trim(); }
function vacio(x) { x = s(x); return !x || x === '—' || x === '-' || x === '–' || /^(no s[eé]|pendiente)$/i.test(x); }
function ni(x, fem) { return vacio(x) ? (fem ? 'No informada' : 'No informado') : s(x); }
function dma(x) { x = s(x); var m = x.match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? m[3] + '-' + m[2] + '-' + m[1] : x; }
function aFecha(x) { x = s(x); var m = x.match(/^(\d{4})-(\d{2})-(\d{2})/); if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
m = x.match(/^(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})/); return m ? new Date(+m[3], +m[2] - 1, +m[1]) : null; }
function siNo(x) { x = s(x).toUpperCase(); return x === 'SI' || x === 'SÍ' ? 'Sí' : x === 'NO' ? 'No' : s(x); }
function frase(x) { x = s(x); if (x && x === x.toUpperCase() && /[A-ZÁÉÍÓÚÑ]{3}/.test(x)) x = x.charAt(0) + x.slice(1).toLowerCase(); return x; }
function titulo(x) { return s(x).toLowerCase().replace(/(^|\s|-)(\S)/g, function (a, b, c) { return b + c.toUpperCase(); }); }
function rutF(r) { r = s(r).toUpperCase().replace(/[^0-9K]/g, ''); if (r.length < 2) return s(r); var c = r.slice(0, -1), dv = r.slice(-1);
return c.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + '-' + dv; }
function fonoF(t) { var d = s(t).replace(/\D/g, ''); if (d.length === 11 && d.indexOf('56') === 0) d = d.slice(2);
return d.length === 9 ? d[0] + ' ' + d.slice(1, 5) + ' ' + d.slice(5) : s(t); }
function quitaComillas(x) { return s(x).replace(/^[“"«]+|[”"»]+$/g, '').trim(); }
function tiene(d, t) { return (d.tipos || []).indexOf(t) > -1; }
function lesion(d) { return tiene(d, 'Accidente del trabajo') || tiene(d, 'Accidente de trayecto') || tiene(d, 'Posible enfermedad profesional'); }
function docOAL(d) { var a = tiene(d, 'Accidente del trabajo') || tiene(d, 'Accidente de trayecto'), e = tiene(d, 'Posible enfermedad profesional'); return a && e ? 'DIAT / DIEP' : a ? 'DIAT' : e ? 'DIEP' : 'DIAT / DIEP'; }
var FEM = /^(Muñeca|Mano|Cadera|Oreja|Rodilla|Pantorrilla|Canilla|Espalda|Nariz|Boca|Cara|Cabeza|Nuca|Zona|Pierna)/;
function parteTxt(n) { var m = s(n).match(/^(.*) (der|izq)\.$/); if (!m) return s(n); var b = m[1], dd = m[2] === 'der';
if (b === 'Dedos mano') return 'Dedos de la mano ' + (dd ? 'derecha' : 'izquierda'); if (b === 'Dedos pie') return 'Dedos del pie ' + (dd ? 'derecho' : 'izquierdo');
return b + ' ' + (FEM.test(b) ? (dd ? 'derecha' : 'izquierda') : (dd ? 'derecho' : 'izquierdo')); }
function esLK(d) { return tiene(d, 'Ley Karin'); }
function edadEn(nac, f) { var n = aFecha(nac); if (!n || !f) return null; var e = f.getFullYear() - n.getFullYear();
if (f < new Date(f.getFullYear(), n.getMonth(), n.getDate())) e--; return e; }
function antig(ing, f) { var i = aFecha(ing); if (!i || !f) return ''; var mm = (f.getFullYear() - i.getFullYear()) * 12 + (f.getMonth() - i.getMonth());
if (f.getDate() < i.getDate()) mm--; if (mm < 0) return ''; var a = Math.floor(mm / 12), m = mm % 12;
return (a ? a + (a === 1 ? ' año' : ' años') + (m ? ' y ' : '') : '') + (m || !a ? m + (m === 1 ? ' mes' : ' meses') : '') + ' al día del evento'; }
function rico(t, base) {
var out = [], re = /\*\*([^*]+)\*\*/g, i = 0, m; t = s(t);
while ((m = re.exec(t))) { if (m.index > i) out.push({ text: t.slice(i, m.index) }); out.push({ text: m[1], bold: true }); i = re.lastIndex; }
if (i < t.length) out.push({ text: t.slice(i) });
return Object.assign({ text: out.length ? out : '' }, base || {});
}
function parrafos(t) { return s(t).split(/\n\s*\n|\n/).map(function (p) { return p.trim(); }).filter(String); }
function viñetas(t) { // líneas con • -> lista; si no, párrafo
var ls = s(t).split('\n').map(function (x) { return x.trim(); }).filter(String);
if (ls.length && ls.every(function (x) { return /^[•\-·*]/.test(x); }))
return { ul: ls.map(function (x) { var y = quitaComillas(x.replace(/^[•\-·*]\s*/, '')).replace(/\.?$/, '.'); return rico(y); }), margin: [0, 0, 0, 0] };
return { stack: ls.map(function (x) { return rico(quitaComillas(x.replace(/^[•\-·*]\s*/, '')), { margin: [0, 0, 0, 3] }); }) };
}
function lineas(txt, size, bold, ancho) {
if (!MED) return Math.max(1, Math.ceil(s(txt).length * size * 0.5 / ancho));
var n = 0;
s(txt).split('\n').forEach(function (par) {
var pal = par.split(/\s+/).filter(String), lin = 0, cnt = 1, sp = MED(' ', size, bold);
pal.forEach(function (p) { var w = MED(p, size, bold); if (lin && lin + sp + w > ancho) { cnt++; lin = w; } else lin = lin ? lin + sp + w : w; });
n += cnt;
});
return Math.max(1, n);
}
function altoTexto(txt, size, bold, ancho) { return lineas(txt, size, bold, ancho) * size * LH; }
function sobre(n, x, y, w) { return { columns: [{ width: w, stack: [n] }], relativePosition: { x: x, y: y } }; }
function tituloSeccion(n, t, necesita) {
return { esSec: true, margin: [0, 14, 0, 6], stack: [
{ columns: [
{ width: 17, stack: [{ canvas: [{ type: 'rect', x: 0, y: 0, w: 17, h: 17, r: 2.5, color: C.na }] },
sobre({ text: String(n), color: '#fff', bold: true, fontSize: 9, alignment: 'center' }, 0, -14.6, 17)] },
{ text: t, color: C.az, bold: true, fontSize: 12.5, margin: [7, 0.5, 0, 0] }] },
{ canvas: [{ type: 'line', x1: 0, y1: 5, x2: W, y2: 5, lineWidth: 1.2, lineColor: C.az }] }] };
}
function subtitulo(t, necesita) { return { text: t, color: C.az2, bold: true, fontSize: 10, margin: [0, 9, 0, 4] }; }
var bordeL = function (c) { return { hLineWidth: function () { return 0.6; }, vLineWidth: function () { return 0.6; },
hLineColor: function () { return c || C.borde; }, vLineColor: function () { return c || C.borde; },
paddingLeft: function () { return 6; }, paddingRight: function () { return 6; }, paddingTop: function () { return 4.5; }, paddingBottom: function () { return 4.5; } }; };
function kv(pares) {
pares = pares.filter(Boolean);
var body = [], fila = [];
pares.forEach(function (p) {
var lab = { text: p[0], bold: true, fontSize: 7.6, color: C.az, fillColor: C.lab, margin: [0, 1, 0, 0] };
var val = typeof p[1] === 'object' && p[1] !== null && !Array.isArray(p[1]) ? p[1] : { text: s(p[1]), fontSize: 9 };
if (p[2] === 'full') { if (fila.length) { fila.push({ text: '', colSpan: 2 }, {}); body.push(fila); fila = []; }
val.colSpan = 3; body.push([lab, val, {}, {}]); return; }
fila.push(lab, val);
if (fila.length === 4) { body.push(fila); fila = []; }
});
if (fila.length) { fila[1].colSpan = 3; fila.push({}, {}); body.push(fila); }
return { table: { widths: [104, 138, 96, '*'], body: body, dontBreakRows: true }, layout: bordeL() };
}
function cajaRedonda(contenido, alto, opt) {
opt = opt || {};
var w = opt.w || W;
return { width: w, stack: [
{ canvas: [{ type: 'rect', x: 0, y: 0, w: w, h: alto, r: opt.r == null ? 6 : opt.r, color: opt.fondo || '#fff', lineColor: opt.borde || C.borde, lineWidth: opt.lw || 1 }] },
sobre({ stack: contenido }, opt.pad || 9, -alto + (opt.pad || 9), w - 2 * (opt.pad || 9))], margin: opt.margin || [0, 0, 0, 0] };
}
var CAT_TXT = { 'Acción insegura': 'ACCIÓN INSEGURA', 'Condición del equipo': 'CONDICIÓN DEL EQUIPO', 'Condición del entorno': 'CONDICIÓN DEL ENTORNO',
'Organización': 'ORGANIZACIÓN', 'Factor personal': 'FACTOR PERSONAL', 'Factor del trabajo': 'FACTOR DEL TRABAJO' };
function letrasArbol(arbol) {
var ns = (arbol || []).filter(function (n) { return s(n.txt); }), map = {};
var hijos = function (p) { return ns.filter(function (n) { return (n.padre || '') === p; }); };
var raiz = hijos('')[0];
if (!raiz) return { ns: ns, map: map, raiz: null, hijos: hijos };
var ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
hijos(raiz.id).forEach(function (n, i) {
var L = ABC[i] || ('Z' + i); map[n.id] = L;
(function rec(p, pref) { hijos(p.id).forEach(function (h, j) { var k = pref + (pref.length > 1 && /\d$/.test(pref) ? '.' : '') + (j + 1); map[h.id] = k; rec(h, k); }); })(n, L);
});
hijos('').slice(1).forEach(function (r) { map[r.id] = map[r.id] || '?'; });
return { ns: ns, map: map, raiz: raiz, hijos: hijos };
}
function cajaCausa(n, A, ancho) {
var hs = A.hijos(n.id), fondo = !hs.length, principal = !!n.principal;
var col = fondo && !principal ? C.na2 : C.az2, fill = fondo && !principal ? '#fff6ec' : '#eff0fb';
var etq = 'CAUSA ' + A.map[n.id] + (n.cat && CAT_TXT[n.cat] ? ' · ' + CAT_TXT[n.cat] : '');
var marca = n.tipo === 'P' ? '[Permanente]' : '[Variación]';
var pill = principal ? 'CAUSA PRINCIPAL' : fondo ? 'CAUSA DE FONDO' : '';
var pad = 9, wi = ancho - pad * 2;
var hTxt = altoTexto(n.txt, 9, false, wi);
var alto = pad + 7.5 * LH + 5 + hTxt + (pill ? 18 : 2) + pad - 2; EST.v += 0;
var cont = [
{ text: [{ text: etq + '  ', bold: true, color: col, fontSize: 7.2 }, { text: marca, color: col, fontSize: 7.2, bold: true }], margin: [0, 0, 0, 5] },
{ text: s(n.txt), fontSize: 9, color: C.tx }];
if (pill) {
var pw = MED ? MED(pill, 6.6, true) + 18 : 80;
cont.push({ columns: [{ text: '' }, { width: pw, stack: [{ canvas: [{ type: 'rect', x: 0, y: 0, w: pw, h: 12, r: 6, color: C.na }] },
sobre({ text: pill, color: '#fff', bold: true, fontSize: 6.6, alignment: 'center' }, 0, -10.4, pw)] }], margin: [0, 5, 0, 0] });
}
return cajaRedonda(cont, alto, { w: ancho, fondo: fill, borde: col, lw: 1.1, r: 7, pad: pad });
}
function flecha(ancho, txt, cx) { // flecha corta hacia abajo con texto "¿por qué?"
cx = cx == null ? ancho / 2 : cx;
return { stack: [
{ canvas: [{ type: 'line', x1: cx, y1: 0, x2: cx, y2: 11, lineWidth: 1.4, lineColor: C.az },
{ type: 'polyline', closePath: true, color: C.az, points: [{ x: cx - 3.5, y: 9 }, { x: cx + 3.5, y: 9 }, { x: cx, y: 14 }] }] },
txt ? sobre({ text: txt, italics: true, fontSize: 7, color: C.gris }, cx + 6, -12, 120) : { text: '' }], margin: [0, 2, 0, 3] };
}
var EST = { v: 0 };
function altoCaja(n, A, ancho) { var pill = n.principal || !A.hijos(n.id).length; return 9 + 7.5 * LH + 5 + altoTexto(n.txt, 9, false, ancho - 18) + (pill ? 18 : 2) + 7; }
function arbolPdf(d) {
var A = letrasArbol(d.arbol);
if (!A.raiz) return null;
var ramas = A.hijos(A.raiz.id), out = [];
out.push({ text: 'Árbol de causas', color: C.az, bold: true, fontSize: 10.5, margin: [0, 12, 0, 1] });
out.push({ text: [{ text: 'Se lee desde el hecho final (arriba) hacia sus antecedentes. ' }, { text: 'Variación', bold: true }, { text: ' = algo distinto a lo habitual' },
ramas.concat(A.ns).some(function (n) { return n.tipo === 'P'; }) ? { text: '; ' } : { text: '.' },
ramas.concat(A.ns).some(function (n) { return n.tipo === 'P'; }) ? { text: 'Permanente', bold: true } : { text: '' },
ramas.concat(A.ns).some(function (n) { return n.tipo === 'P'; }) ? { text: ' = condición que siempre estaba.' } : { text: '' }],
fontSize: 7.4, color: C.gris, margin: [0, 0, 0, 8] });
var totalAlto = 40, wf = 300, hf = 9 + 7.2 * LH + 5 + altoTexto(A.raiz.txt, 9.5, false, wf - 18) + 9;
out.push({ columns: [{ text: '' }, cajaRedonda([{ text: 'HECHO FINAL', bold: true, color: C.ro, fontSize: 7.2, margin: [0, 0, 0, 5] },
{ text: s(A.raiz.txt), fontSize: 9.5 }], hf, { w: wf, fondo: '#fdecea', borde: C.ro, lw: 1.1, r: 7 }), { text: '' }] });
totalAlto += hf;
if (!ramas.length) return { stack: out, unbreakable: true, _alto: totalAlto };
for (var k = 0; k < ramas.length; k += 3) {
var fila = ramas.slice(k, k + 3), n = fila.length, gap = 20, cw = n === 1 ? 260 : (W - gap * (n - 1)) / n;
var x0 = n === 1 ? (W - cw) / 2 : 0, centros = fila.map(function (_, i) { return x0 + i * (cw + gap) + cw / 2; });
if (k === 0) { // conector desde el hecho final
var lin = [{ type: 'line', x1: W / 2, y1: 0, x2: W / 2, y2: 8, lineWidth: 1.4, lineColor: C.az }];
if (n > 1) lin.push({ type: 'line', x1: centros[0], y1: 8, x2: centros[n - 1], y2: 8, lineWidth: 1.4, lineColor: C.az });
centros.forEach(function (c) { lin.push({ type: 'line', x1: c, y1: 8, x2: c, y2: 16, lineWidth: 1.4, lineColor: C.az },
{ type: 'polyline', closePath: true, color: C.az, points: [{ x: c - 3.5, y: 14 }, { x: c + 3.5, y: 14 }, { x: c, y: 19 }] }); });
out.push({ stack: [{ canvas: lin }, sobre({ text: '¿por qué pasó?', italics: true, fontSize: 7, color: C.gris }, W / 2 + 6, -19, 120)], margin: [0, 2, 0, 4] });
} else out.push({ text: '', margin: [0, 8, 0, 0] });
var altFila = 0;
fila.forEach(function (r) { var h = altoCaja(r, A, cw); (function rec(p, prof) { A.hijos(p.id).forEach(function (x) { h += 21 + altoCaja(x, A, cw - Math.min(prof, 3) * 10); rec(x, prof + 1); }); })(r, 1); altFila = Math.max(altFila, h); });
totalAlto += altFila + 30;
out.push({ columns: fila.map(function (r) {
var st = [cajaCausa(r, A, cw)];
(function rec(p, prof) {
A.hijos(p.id).forEach(function (h) { var ind = Math.min(prof, 3) * 10;
st.push(flecha(cw, '¿por qué?', cw / 2));
st.push({ margin: [ind, 0, 0, 0], stack: [cajaCausa(h, A, cw - ind)] }); rec(h, prof + 1); });
})(r, 1);
return { width: cw, stack: st };
}), columnGap: gap, margin: [x0, 0, 0, 0] });
}
return { stack: out, unbreakable: true, _alto: totalAlto };
}
function construir(d, X) {
X = X || {};
var t = d.trabajador || {}, srv = d._srv || {}, lk = esLK(d), les = lesion(d);
var fEv = aFecha(d.fecha) || aFecha(d.fechaDMA), cont = [], nSec = 0;
var cliente = s(X.cliente) || 'COMFRUT NURSERY';
var sec = function (tit, nec) { nSec++; return tituloSeccion(nSec, tit, nec); };
var secNum = {};
var cabTxt = [{ text: 'REPORTE E INVESTIGACIÓN DE EVENTO', color: '#fff', bold: true, fontSize: 17 },
{ text: cliente.toUpperCase(), color: C.na, bold: true, fontSize: 9, margin: [0, 4, 0, 0] }];
if (!(X.logo && X.logo.data)) X.logo = { data: 'data:image/png;base64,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' };
var cabLogo = X.logo && X.logo.data ? [{ columns: [{ width: '*', stack: cabTxt }, { width: 68, table: { widths: [64], body: [[{ image: X.logo.data, fit: [58, 28], alignment: 'center', margin: [3, 4, 3, 4], fillColor: '#ffffff' }]] }, layout: 'noBorders' }] }] : cabTxt;
cont.push(cajaRedonda(cabLogo, 62, { fondo: C.az, borde: C.az, r: 6, pad: 13 }));
var tipoTxt = (d.tipos || []).join(' + ') + (d.gravedad ? ' (' + d.gravedad.toLowerCase() + ')' : '');
var celda = function (l, v) { return { stack: [{ text: l, fontSize: 6.4, color: C.gris, bold: true, characterSpacing: 0.3 }, { text: v, bold: true, fontSize: 10, color: C.tx, margin: [0, 3, 0, 0] }], fillColor: C.tira }; };
cont.push({ margin: [0, 9, 0, 0], table: { widths: [150, 98, 92, '*'], body: [[celda('EMPRESA', ni(t.empresa, true) + (t.condicion === 'EXTERNO' ? ' (persona externa)' : t.condicion === 'NO INSCRITO' ? ' (no inscrito en la nómina)' : '')), celda('SUCURSAL', titulo(t.sucursal || d.sucursal)), celda('CASO N°', s(d.id)), celda('TIPO DE EVENTO', tipoTxt)]] },
layout: { hLineWidth: function () { return 0.6; }, vLineWidth: function () { return 0.6; }, hLineColor: function () { return C.borde; }, vLineColor: function () { return C.borde; },
paddingLeft: function () { return 8; }, paddingRight: function () { return 6; }, paddingTop: function () { return 6; }, paddingBottom: function () { return 7; } } });
if (d.gravedad === 'Grave' || d.gravedad === 'Fatal')
cont.push({ margin: [0, 8, 0, 0], table: { widths: ['*'], body: [[{ text: 'ACCIDENTE ' + d.gravedad.toUpperCase() + ': se suspenden las faenas afectadas y se avisa de inmediato a la Inspección del Trabajo y a la SEREMI de Salud (art. 76 Ley 16.744).', bold: true, color: '#8e0000', fontSize: 9, fillColor: '#fdecea' }]] }, layout: bordeL(C.ro) });
var lugarEv = function (d) { var ts = s((d.trabajador || {}).sucursal);
      if (!vacio(d.lugarOtro)) return ['Sucursal o lugar del evento', 'Fuera de sucursal: ' + s(d.lugarOtro)];
      if (!vacio(d.sucursalEvento) && s(d.sucursalEvento).toUpperCase() !== ts.toUpperCase()) return ['Sucursal o lugar del evento', titulo(d.sucursalEvento) + ' (el trabajador pertenece a ' + titulo(ts) + ')'];
      return null; };
    var horaTxt = vacio(d.hora) ? 'No informada' : s(d.hora) + ((d.horaDecl ? d.horaDecl === d.hora : (srv.declTrabajador || srv.autorreporte)) ? ' (según declaración)' : '');
var horario = vacio(d.horaEntrada) && vacio(d.horaSalida) ? 'No informado' : ni(d.horaEntrada) + ' a ' + ni(d.horaSalida);
var dot = vacio(d.hombres) && vacio(d.mujeres) ? 'No informada' : (s(d.hombres) || '0') + (+d.hombres === 1 ? ' hombre' : ' hombres') + ' / ' + (s(d.mujeres) || '0') + (+d.mujeres === 1 ? ' mujer' : ' mujeres');
var b1 = [sec('Datos generales del evento'), kv([['Fecha del evento', dma(d.fechaDMA || d.fecha)], ['Hora aproximada', horaTxt],
lugarEv(d), ['Área / lugar exacto', ni(d.area)], ['Horario de trabajo ese día', horario],
['Dotación de la sucursal', dot], ['Dirección del lugar', ni(d.lugarDireccion, true)],
d.gravedad ? ['Gravedad', d.gravedad] : null,
(d.afectados || []).length ? ['Otras personas afectadas', (d.afectados || []).map(function (a) { return titulo(s(a.nombre)) + (vacio(a.run) ? '' : ' (RUN ' + s(a.run) + ')') + (vacio(a.cargo) ? '' : ', ' + s(a.cargo)); }).join(' · '), 'full'] : null])];
cont.push({ stack: b1 });
if (tiene(d, 'Daño material')) {
cont.push({ stack: [subtitulo('Daño material producido'), kv([
['Bien / vehículo afectado', ni(d.danoBien)], ['Patente / código', ni(d.danoCodigo)],
!vacio(d.danoMarca) || !vacio(d.danoPropietario) ? ['Marca / modelo / año', ni(d.danoMarca)] : null,
!vacio(d.danoMarca) || !vacio(d.danoPropietario) ? ['Propietario', ni(d.danoPropietario)] : null,
['Descripción del daño', ni(d.danoDescPdf || d.danoDesc, true)], ['¿Involucra terceros?', ni(siNo(d.danoTerceros))],
['Costo estimado', ni(d.danoCosto), 'full']])], unbreakable: true });
}
if (tiene(d, 'Accidente de trayecto'))
cont.push({ stack: [subtitulo('Datos del trayecto'), kv([['Sentido', ni(d.trayectoSentido)], ['Medio de transporte', ni(d.trayectoMedio)],
['Origen', ni(d.trayectoOrigen)], ['Destino', ni(d.trayectoDestino)], ['Medio de prueba', ni(d.trayectoPrueba), 'full']])], unbreakable: true });
if (tiene(d, 'Posible enfermedad profesional'))
cont.push({ stack: [subtitulo('Posible enfermedad profesional (DIEP)'), kv([['Agente / factor sospechado', ni((d.epAgente || []).join(', '))], ['Inicio de síntomas', ni(dma(d.epInicio))],
['Síntomas que refiere', ni(d.epSintomas), 'full'], ['Tiempo de exposición', ni(d.epExposicion)], ['Tareas y frecuencia', ni(d.epTareas)]])], unbreakable: true });
if (d.gravedad === 'Grave' || d.gravedad === 'Fatal') {
var P = d.protocolo || {}, PR = [['suspension', 'Suspender faenas afectadas'], ['inspeccion', 'Aviso a la Inspección del Trabajo'], ['seremi', 'Aviso a la SEREMI de Salud'], ['mutual', 'Aviso a la mutualidad']];
cont.push({ stack: [subtitulo('Protocolo de accidente ' + d.gravedad.toLowerCase()), tablaAzul(['Acción', 'Estado', 'Fecha y hora', 'Detalle'], [150, 60, 80, '*'],
PR.map(function (x) { var o = P[x[0]] || {}; return [x[1], { text: o.e || 'Pendiente', bold: true, color: o.e === 'Hecho' ? C.ve : C.ro }, s(o.f).replace('T', ' ') || '—', s(o.det) || '—']; }))], unbreakable: true });
}
var e = edadEn(t.nacimiento, fEv), ant = antig(t.ingreso, fEv);
var nacTxt = vacio(t.nacimiento) ? 'No informado' : (e != null && e >= 15 && e <= 90 ? dma(t.nacimiento) + ' — ' + e + ' años' : dma(t.nacimiento) + ' (por confirmar)');
var ingTxt = vacio(t.ingreso) ? 'No informado' : (ant ? dma(t.ingreso) + ' — ' + ant : dma(t.ingreso) + ' (por confirmar)');
var est = vacio(d.estatura) ? 'No informado' : (/[,.]/.test(d.estatura) || +d.estatura < 3 ? s(d.estatura).replace('.', ',') + ' m' : (+d.estatura / 100).toFixed(2).replace('.', ',') + ' m');
cont.push({ stack: [sec(lk && (d.tipos || []).length === 1 ? 'Datos de la persona denunciante' : 'Datos del trabajador'), kv([
['Nombre completo', ni(t.nombre)], ['RUN (C.D.I.)', ni(rutF(t.run))],
['Dirección', ni(titulo(t.direccion) === t.direccion ? t.direccion : t.direccion, true)], ['Comuna', ni(titulo(t.comuna), true)],
['Teléfono', ni(fonoF(t.telefono))], ['Nacionalidad', ni(titulo(t.nacionalidad), true)],
['Fecha de nacimiento / Edad', nacTxt], les ? ['Estatura / Peso', est + ' / ' + (vacio(d.peso) ? 'No informado' : s(d.peso) + ' kg')] : ['Cargo / oficio', ni(frase(t.cargo || d.oficio))],
les ? ['Cargo / oficio', ni(frase(t.cargo || d.oficio))] : ['Tipo de contrato', ni(d.contrato)],
les ? ['Tipo de contrato', ni(d.contrato)] : ['Fecha de ingreso / Antigüedad', ingTxt],
les ? ['Fecha de ingreso / Antigüedad', ingTxt] : ['Sistema de salud', ni(t.salud)],
les ? ['Sistema de salud', ni(t.salud)] : ['Contacto de emergencia', ni(t.emergencia)],
les ? ['Contacto de emergencia', ni(t.emergencia)] : ['Jefatura directa', ni(t.jefatura, true)],
les ? ['Jefatura directa', ni(t.jefatura, true)] : null])], unbreakable: true });
if (les) {
var evaB = null;
if (d.eva !== '' && d.eva != null) {
var EV = ['#1b9e3e', '#5cb85c', '#8bc34a', '#cddc39', '#ffeb3b', '#ffc107', '#ff9800', '#ff7043', '#f4511e', '#e53935', '#b71c1c'];
evaB = { margin: [0, 6, 0, 0], table: { widths: Array(11).fill('*'), body: [EV.map(function (c, i) { var on = String(d.eva) === String(i);
return { text: String(i), alignment: 'center', bold: on, fontSize: on ? 11 : 8.5, color: i > 7 || on ? '#fff' : '#333', fillColor: on ? '#000' : c }; })] },
layout: { hLineWidth: function () { return 1.5; }, vLineWidth: function () { return 1.5; }, hLineColor: function () { return '#fff'; }, vLineColor: function () { return '#fff'; } } };
}
cont.push({ stack: [sec(tiene(d, 'Posible enfermedad profesional') && !tiene(d, 'Accidente del trabajo') && !tiene(d, 'Accidente de trayecto') ? 'Molestia y atención' : 'Lesión y atención', 160),
kv([['Parte(s) del cuerpo', ni((d.partes || []).map(parteTxt).join(', ')), 'full'], ['Tipo de lesión', ni(d.tipoLesion)], ['Dolor (EVA 0 a 10)', d.eva === '' || d.eva == null ? 'No informado' : String(d.eva)],
['¿Requiere atención inmediata?', ni(siNo(d.requiereAtencion))], ['¿Acepta derivación al OAL?', ni(siNo(d.aceptaDerivacion))],
s(d.aceptaDerivacion).toUpperCase() === 'NO' ? ['Motivo de la negativa', ni(d.motivoNegativa), 'full'] : null,
['Centro de atención', ni(d.centro)], ['Folio ' + docOAL(d), ni(d.folioDiat)],
['Reposo', vacio(d.reposoDesde) ? 'No informado' : dma(d.reposoDesde) + (d.reposoHasta ? ' al ' + dma(d.reposoHasta) : '')], ['Días perdidos', ni(d.diasPerdidos)],
['Fecha de alta', ni(dma(d.fechaAlta), true)]]), evaB || { text: '' }], unbreakable: true });
}
if (!lk || (d.tipos || []).length > 1) cont.push(bloqueDeclaracion(d, X, sec, secNum));
if (lk) cont.push({ stack: [sec('Denuncia Ley Karin (Ley 21.643)'), kv([['Conducta denunciada', ni((d.lkConducta || []).join(', ')), 'full'],
['Recepción de la denuncia', ni(dma(d.lkRecepcion), true)], ['Forma de recepción', ni(d.lkForma, true)], ['Persona denunciada', ni(d.lkDenunciado, true), 'full'],
['Relato de los hechos', ni(d.lkRelato), 'full'], ['Medidas de resguardo', ni((d.lkResguardo || []).join(', ')), 'full'], ['Investigación', ni(d.lkInvestiga, true)],
['Aviso a la Dirección del Trabajo', ni(dma(d.lkAvisoDT))], ['Derivación psicológica OAL', ni(siNo(d.lkPsico), true)]])] });
var tl = lineaTiempo(d);
if (tl || (d.testigos || []).some(function (w) { return s(w.nombre); })) {
var bloq = [sec('Investigación del evento', tl ? Math.min((tl._alto || 200) + 30, 600) : 120)];
if (tl) bloq.push(tl);
var tes = (d.testigos || []).filter(function (w) { return s(w.nombre); });
if (tes.length) {
bloq.push(subtitulo('Testigos'));
bloq.push(tablaAzul(['N°', 'Nombre', 'Calidad', 'Lo que informa'], [20, 120, 80, '*'], tes.map(function (w, i) {
return [String(i + 1), { text: [{ text: s(w.nombre) }, { text: w.externo === 'SI' ? '\nExterno' + (w.empresaExt ? ': ' + w.empresaExt : '') : (w.cargo ? '\n' + frase(w.cargo) : ''), fontSize: 7.5, color: C.gris }] },
ni(w.clase), vacio(w.relato) ? { text: 'Sin relato registrado (ver anexos si respondió por enlace).', color: C.gris, italics: true } : { stack: parrafos(w.relato).map(function (p) { return rico(p, { margin: [0, 0, 0, 3] }); }) }];
})));
}
cont.push({ stack: bloq });
}
var hayCausas = ['accInseguras', 'condInseguras', 'factPersonales', 'factTrabajo'].some(function (k) { return !vacio(d[k]); });
var arb = arbolPdf(d);
if (hayCausas || arb) {
secNum.causas = nSec + 1;
var bc = [sec('Causas del evento', 200)];
if (hayCausas) bc.push(cuadrosCausas(d));
cont.push({ stack: bc });
if (arb) cont.push(arb);
}
var A = letrasArbol(d.arbol);
var meds = (d.inmediatas || []).map(function (m) { return Object.assign({ _inm: true }, m); }).concat(d.medidas || []).filter(function (m) { return s(m.medida); });
var vistas = {}; meds = meds.filter(function (m) { var k = s(m.medida).toLowerCase().replace(/\W+/g, ''); if (vistas[k]) return false; vistas[k] = 1; return true; });
if (meds.length) {
cont.push({ stack: [sec('Medidas correctivas', 110), tablaAzul(['N°', 'Medida', 'Atiende', 'Responsable / firma', 'Plazo', 'Estado'], [20, '*', 52, 108, 58, 56],
meds.map(function (m, i) {
var at = (m.atiende || []).map(function (id) { return A.map[id] ? 'Causa ' + A.map[id] : ''; }).filter(String);
var resp = (m.responsables && m.responsables.length ? m.responsables : s(m.responsable).split(/\s*;\s*|\n/)).filter(String);
var cum = m.estado === 'Cumplida';
return [{ text: String(i + 1), alignment: 'center' }, { text: s(m.medida) }, { text: at.length ? at.join('\n') : 'General', alignment: 'center' },
{ text: resp.length ? resp.join('\n') : 'Por asignar', color: resp.length ? C.tx : C.ro }, { text: m._inm ? 'Inmediato' : (dma(m.plazo) || 'Por definir'), alignment: 'center' },
{ text: cum ? 'Cumplida' + (m.cumplida ? '\n' + dma(m.cumplida) : '') : 'Pendiente', bold: true, color: cum ? C.ve : C.na2, alignment: 'center' }];
}), true)] });
}
var concl = (d.conclusiones || []).filter(function (c) { return c && !vacio(c.x); });
if (concl.length) {
var CC = [C.az, C.ro, C.na, C.az2, C.ve, '#6a1b9a', '#00838f'];
cont.push({ stack: [sec('Conclusiones', 120), { _alto: concl.reduce(function (a, c) { return a + Math.ceil((s(c.x).length + 30) / 105) * 10.5 + 11; }, 0), table: { widths: [22, '*'], dontBreakRows: true, body: concl.map(function (c, i) {
return [{ stack: [{ canvas: [{ type: 'rect', x: 0, y: 0, w: 15, h: 15, r: 2.5, color: CC[i % CC.length] }] }, sobre({ text: String(i + 1), color: '#fff', bold: true, fontSize: 8.5, alignment: 'center' }, 0, -13.2, 15)], fillColor: '#f7f9fd' },
{ text: [{ text: s(c.t) ? s(c.t).replace(/\.?$/, '. ') : '', bold: true }].concat(rico(c.x).text), fontSize: 8.8, fillColor: '#f7f9fd', lineHeight: 1.08 }];
}) }, layout: { hLineWidth: function () { return 0.6; }, vLineWidth: function (i, n) { return i === 1 ? 0 : 0.6; }, hLineColor: function () { return C.borde; }, vLineColor: function () { return C.borde; },
paddingLeft: function (i) { return i ? 2 : 5; }, paddingRight: function () { return 6; }, paddingTop: function () { return 5; }, paddingBottom: function () { return 5; } } },
vacio(d.porConfirmar) ? { text: '' } : { text: [{ text: 'Por confirmar: ', bold: true }, { text: s(d.porConfirmar) }], fontSize: 7.6, color: C.gris, margin: [0, 4, 0, 0] }] });
}
if (!esLK(d) && (s(d.ds44Part) || s(d.ds44Genero) || s(d.ds44Cphs) || s(d.ds44Matriz))) {
var grave = d.gravedad === 'Grave' || d.gravedad === 'Fatal', gen = s((d.trabajador || {}).genero);
cont.push({ stack: [sec('Cumplimiento del DS 44 (art. 71)', 150), kv([
['Metodología', 'Árbol de causas (metodología del organismo administrador).'],
['Participación de los trabajadores', ni(d.ds44Part)],
['Representante de los trabajadores', ni(d.ds44Repr)],
gen ? ['Sexo del trabajador', /^F/i.test(gen) ? 'Mujer' : /^M/i.test(gen) ? 'Hombre' : titulo(gen)] : null,
['Comité Paritario informado el', ni(dma(d.ds44Cphs))],
grave ? ['Sesión extraordinaria del comité', ni(dma(d.ds44CphsExt))] : null,
['Matriz de riesgos revisada', s(d.ds44Matriz) ? s(d.ds44Matriz) + (s(d.ds44MatrizF) ? ' (' + dma(d.ds44MatrizF) + ')' : '') : 'No informado'],
['Enfoque de género', { text: ni(d.ds44Genero), fontSize: 9 }, 'full']]) ] });
}
var parts = (d.participantes || []).filter(function (p) { return s(p.nombre); });
if (!parts.length) parts = [{}, {}];
cont.push({ stack: [sec('Participantes de la investigación', 110), tablaAzul(['N°', 'Nombre', 'RUN', 'Cargo', 'Firma'], [20, 160, 80, 110, '*'],
parts.map(function (p, i) { return [{ text: String(i + 1), alignment: 'center', margin: [0, 10, 0, 10] }, { text: s(p.nombre), margin: [0, 10, 0, 10] },
{ text: rutF(p.run), alignment: 'center', margin: [0, 10, 0, 10] }, { text: frase(p.cargo), margin: [0, 10, 0, 10] }, { text: '' }]; }), true)] });
var fotos = (X.fotos || []).filter(function (f) { return f.data; });
var vids = (X.videos || srv.videos || []);
if (fotos.length || vids.length) {
var bf = [sec('Registro fotográfico' + (vids.length ? ' y videos' : ''), 260)];
fotos.forEach(function (f, i) { f._n = i + 1; });
var i = 0;
while (i < fotos.length) {
var f = fotos[i], ancha = f.w && f.h && f.w > f.h * 1.25;
if (ancha) { bf.push({ _alto: 200, stack: [{ image: f.data, fit: [380, f.w / f.h > 4 ? 90 : 170], alignment: 'center' }, pie(f)], margin: [0, 6, 0, 6], unbreakable: true }); i++; continue; }
var grupo = []; while (i < fotos.length && grupo.length < 3 && !(fotos[i].w > fotos[i].h * 1.25)) grupo.push(fotos[i++]);
bf.push({ _alto: 275, columns: grupo.map(function (g) { return { width: (W - 24) / 3, stack: [{ image: g.data, fit: [(W - 24) / 3, 245], alignment: 'center' }, pie(g)] }; }), columnGap: 12, margin: [0, 6, 0, 6], unbreakable: true });
}
if (vids.length) {
bf.push(subtitulo('Videos (medios de prueba en la carpeta del caso)'));
bf.push({ ul: vids.map(function (v, k) { return { text: [{ text: 'Video ' + (k + 1) + (s(v.nota) ? ' — ' + s(v.nota) : '') + ': ' }, { text: s(v.nombre) || 'ver video', link: v.url, color: C.az2, decoration: 'underline' }], fontSize: 8.6 }; }) });
}
cont.push({ stack: bf });
}
cont.push({ text: 'Registrado por: ' + (s(d.registradoPor) || s(X.usuario)) + (/asesor/i.test(s(d.registradoPor)) || !/Zunino/i.test(s(d.registradoPor)) ? '' : ', Asesor en Prevención de Riesgos') +
' · Documento generado el ' + s(X.generado || '').slice(0, 10) + '.', fontSize: 7.6, color: C.gris, margin: [0, 12, 0, 0] });
return cont;
}
function pie(f) { return { text: [{ text: 'Foto ' + f._n, bold: true }, { text: s(f.nota) ? ' — ' + s(f.nota) : '' }], fontSize: 7.4, color: C.gris, alignment: 'center', margin: [0, 4, 0, 0] }; }
function tablaAzul(cabeza, anchos, filas, cebra) {
var est = 22; filas.forEach(function (r) { var mx = 1; r.forEach(function (c, k) { var w = typeof anchos[k] === 'number' ? anchos[k] : 180, tx = typeof c === 'object' ? JSON.stringify(c.text || c.stack || '') : String(c);
mx = Math.max(mx, Math.ceil(tx.length * 4.4 / Math.max(w - 10, 10))); }); est += mx * 10.5 + 13; });
return { _alto: est, table: { headerRows: 1, widths: anchos, dontBreakRows: true, body: [cabeza.map(function (h) { return { text: h, bold: true, color: '#fff', fillColor: C.az, fontSize: 7.8, alignment: 'center' }; })]
.concat(filas.map(function (r, i) { return r.map(function (c) { c = typeof c === 'object' ? c : { text: s(c) }; c.fontSize = c.fontSize || 8.6; if (cebra && i % 2 === 1 && !c.fillColor) c.fillColor = '#eef3fb'; return c; }); })) },
layout: { hLineWidth: function () { return 0.6; }, vLineWidth: function () { return 0.6; }, hLineColor: function () { return C.borde; }, vLineColor: function () { return C.borde; },
paddingLeft: function () { return 5; }, paddingRight: function () { return 5; }, paddingTop: function (i) { return i ? 6 : 5; }, paddingBottom: function (i) { return i ? 6 : 5; } } };
}
function bloqueDeclaracion(d, X, sec) {
var t = d.trabajador || {}, srv = d._srv || {};
var relato = s(d.declRelato), que = s(d.declQue), sug = s(d.declSugerencia);
if (!relato && !que) { // casos antiguos: separar el texto armado
var dec = s(d.declaracion);
var m1 = dec.match(/^Qué pasó:\s*(.+?)\.?\s*(\n|$)/i); if (m1) { que = m1[1]; dec = dec.replace(m1[0], ''); }
var m3 = dec.match(/Cómo se podría evitar \(opinión del trabajador\):\s*([\s\S]+)$/i); if (m3) { sug = m3[1].trim(); dec = dec.replace(m3[0], ''); }
dec = dec.replace(/^Qué pudo haber pasado:.*$/im, function (x) { que = que ? que + '. ' + x : x; return ''; });
relato = dec.trim();
}
var firma = X.firmaTrab, fechaDecl = dma(d.fechaDeclaracion) || s((firma && firma.fecha) || '').slice(0, 10);
var b = [sec('Declaración del trabajador', 260), kv([['¿Qué labor realizaba?', ni(d.labor, true)], ['¿Trabajo habitual?', ni(siNo(d.habitual))],
['¿Practica algún deporte?', vacio(d.deporte) ? 'No' : s(d.deporte)], ['Fecha de la declaración', fechaDecl ? fechaDecl + (firma ? ' (firma electrónica)' : '') : 'No informada']])];
var caja = [{ text: 'YO, ' + s(t.nombre) + ', DECLARO QUE:', bold: true, fontSize: 9.2, color: C.az, margin: [0, 0, 0, 8] }];
if (que) caja.push({ text: [{ text: 'Qué pasó: ', bold: true }, { text: que.replace(/\.?$/, '.') }], fontSize: 9, margin: [0, 0, 0, 7] });
if (relato) caja.push({ text: '“' + quitaComillas(relato) + '”', italics: true, fontSize: 9, lineHeight: 1.12, margin: [0, 0, 0, 8] });
else caja.push({ text: 'Sin relato registrado.', italics: true, color: C.gris, fontSize: 9, margin: [0, 0, 0, 8] });
var anexoTxt = X.anexos && X.anexos.length ? 'Transcripción literal de la declaración del trabajador. Documento original firmado: Anexo 1.' : 'Transcripción literal de la declaración del trabajador.';
caja.push({ columns: [
{ width: '*', stack: [{ text: 'Declaro que lo informado es verdadero y corresponde a lo que sé de los hechos.', italics: true, fontSize: 7.8, color: '#33435c' },
{ text: anexoTxt, fontSize: 6.6, color: C.gris, margin: [0, 2, 0, 0] }], margin: [0, firma ? 26 : 22, 0, 0] },
{ width: 150, stack: firma && firma.data ? [{ image: firma.data, fit: [118, 42], alignment: 'center' },
{ text: 'Firma electrónica simple (Ley 19.799)', fontSize: 6.6, color: C.ve, alignment: 'center', margin: [0, 2, 0, 0] },
{ text: s(firma.fecha), fontSize: 6.6, color: C.ve, alignment: 'center' }]
: [{ canvas: [{ type: 'line', x1: 10, y1: 38, x2: 140, y2: 38, lineWidth: 0.7, lineColor: '#333' }] }, { text: 'Firma del trabajador', fontSize: 7, color: C.gris, alignment: 'center', margin: [0, 2, 0, 0] }] }] });
if (sug) caja.push({ text: [{ text: 'Cómo se podría evitar (opinión del trabajador): ', bold: true }, { text: sug }], fontSize: 8.8, margin: [0, 8, 0, 0] });
b.push({ margin: [0, 8, 0, 0], table: { widths: ['*'], body: [[{ stack: caja, fillColor: C.decl }]] },
layout: { hLineWidth: function () { return 0.6; }, vLineWidth: function (i) { return i === 0 ? 3 : 0.6; }, hLineColor: function () { return C.borde; },
vLineColor: function (i) { return i === 0 ? C.az : C.borde; }, paddingLeft: function () { return 10; }, paddingRight: function () { return 10; }, paddingTop: function () { return 9; }, paddingBottom: function () { return 9; } } });
var tom = X.firmaTom || {}, nomR = s(tom.nombre || d.entrevistador), carR = s(tom.cargo || d.entrevistadorCargo);
var linea = '____________________';
b.push({ margin: [0, 8, 0, 0], table: { widths: ['*'], body: [[{ fillColor: C.decl, text: [{ text: 'Certificación de quien recibe la declaración. ', bold: true },
{ text: 'Yo, ' }, { text: nomR || linea, bold: !!nomR }, { text: ', cargo ' }, { text: carR || linea, bold: !!carR },
{ text: ', certifico que la declaración anterior fue entregada ante mí por el trabajador ' + s(t.nombre) + ', de la empresa ' }, { text: ni(t.empresa, true), bold: true },
{ text: ', y que se ajusta a los hechos relatados y registrados en este documento.' }], fontSize: 8.8, lineHeight: 1.1 }]] },
layout: { hLineWidth: function () { return 0.6; }, vLineWidth: function () { return 0.6; }, hLineColor: function () { return C.borde; }, vLineColor: function () { return C.borde; },
paddingLeft: function () { return 10; }, paddingRight: function () { return 10; }, paddingTop: function () { return 8; }, paddingBottom: function () { return 8; } } });
b.push({ columns: [{ text: '' }, { width: 230, stack: [
tom.data ? { image: tom.data, fit: [120, 40], alignment: 'center' } : { text: '', margin: [0, 34, 0, 0] },
{ canvas: [{ type: 'line', x1: 0, y1: 2, x2: 230, y2: 2, lineWidth: 0.7, lineColor: '#333' }] },
{ text: nomR && tom.data ? nomR + (carR ? ' — ' + carR : '') : 'Nombre y firma de quien recibe la declaración', fontSize: 7, color: C.gris, alignment: 'center', margin: [0, 3, 0, 0] }] }], margin: [0, 6, 0, 0] });
return { stack: b, unbreakable: true, _alto: 330 + Math.ceil((relato.length + que.length + sug.length) / 95) * 11 };
}
function lineaTiempo(d) {
var txt = s(d.descripcion);
if (!txt) return null;
var p = { a: '', d: '', s: '' }, m = txt.split(/\n?\s*(ANTES|DURANTE|DESPU[ÉE]S)\s*(?:\([^)]*\))?\s*:\s*/i);
if (m.length > 1) { for (var i = 1; i < m.length; i += 2) { var k = /^A/i.test(m[i]) ? 'a' : /^DU/i.test(m[i]) ? 'd' : 's'; p[k] = (p[k] ? p[k] + '\n' : '') + s(m[i + 1]); } }
else p.d = txt;
var col = [[C.az2, '#eff0fb', 'ANTES', p.a], [C.na, '#ebf7fe', 'DURANTE', p.d], [C.ve, '#edf7ee', 'DESPUÉS', p.s]];
var cw = W / 3, cs = [];
cs.push({ type: 'line', x1: cw / 2, y1: 16, x2: W - cw / 2, y2: 16, lineWidth: 1.6, lineColor: '#9fb0cc' });
col.forEach(function (c, i) { var x = cw * i + cw / 2; cs.push({ type: 'ellipse', x: x, y: 16, r1: 8, r2: 8, color: '#fff', lineColor: c[0], lineWidth: 2.2 }, { type: 'ellipse', x: x, y: 16, r1: 3.6, r2: 3.6, color: c[0] }); });
var cab = { columns: col.map(function (c) { return { width: cw, text: c[2], bold: true, color: c[0], fontSize: 7.6, alignment: 'center' }; }) };
var cuerpo = col.map(function (c, i) {
var ps = parrafos(c[3]); return { fillColor: c[1], stack: ps.length ? ps.map(function (x) { return rico(x, { fontSize: 8.8, margin: [0, 0, 0, 7], lineHeight: 1.08 }); }) : [{ text: 'No informado', color: C.gris, fontSize: 8.8 }],
border: [true, true, true, true], borderColor: [c[0], c[0], c[0], c[0]] };
});
var mx = Math.max(p.a.length, p.d.length, p.s.length);
return { _alto: 70 + Math.ceil(mx / 30) * 10.5, stack: [cab, { canvas: cs, margin: [0, 1, 0, 0] }, { margin: [0, 4, 0, 0], table: { widths: ['*', '*', '*'], body: [cuerpo] },
layout: { hLineWidth: function () { return 1; }, vLineWidth: function () { return 1; }, paddingLeft: function () { return 7; }, paddingRight: function () { return 7; }, paddingTop: function () { return 7; }, paddingBottom: function () { return 2; } } }],
unbreakable: true };
}
function cuadrosCausas(d) {
var X4 = [['CAUSAS INMEDIATAS — ACCIONES INSEGURAS', d.accInseguras, C.ro, '#fdecea'], ['CAUSAS INMEDIATAS — CONDICIONES INSEGURAS', d.condInseguras, C.na, '#ebf7fe'],
['CAUSAS BÁSICAS — FACTORES PERSONALES', d.factPersonales, C.az2, '#eff0fb'], ['CAUSAS BÁSICAS — FACTORES DEL TRABAJO', d.factTrabajo, C.az, '#eff0fb']];
var cab = function (x) { return { text: x[0], bold: true, color: '#fff', fontSize: 7.6, fillColor: x[2], border: [true, true, true, false], borderColor: [x[2], x[2], x[2], x[2]], margin: [2, 2, 0, 2] }; };
var cue = function (x) { var v = vacio(x[1]) ? { text: 'Sin causas identificadas en esta categoría.', color: C.gris, italics: true } : viñetas(x[1]);
v.fontSize = 8.8; v.fillColor = x[3]; v.border = [true, false, true, true]; v.borderColor = [x[2], x[2], x[2], x[2]]; v.margin = [2, 3, 0, 3]; return v; };
var sp = { text: '', border: [false, false, false, false] };
var fila = function (a, b) { return [[cab(a), sp, cab(b)], [cue(a), sp, cue(b)]]; };
return { stack: [0, 2].map(function (k) { return { margin: [0, k ? 9 : 2, 0, 0], table: { widths: ['*', 10, '*'], dontBreakRows: true, body: fila(X4[k], X4[k + 1]) },
layout: { hLineWidth: function () { return 0.8; }, vLineWidth: function () { return 0.8; }, paddingLeft: function () { return 6; }, paddingRight: function () { return 6; }, paddingTop: function () { return 4; }, paddingBottom: function () { return 4; } } }; }), unbreakable: true };
}
function sinUnb(n) { if (!n || typeof n !== 'object') return; if (Array.isArray(n)) { n.forEach(sinUnb); return; }
delete n.unbreakable; ['stack', 'columns', 'ul', 'ol'].forEach(function (k) { if (n[k]) sinUnb(n[k]); });
if (n.table && n.table.body) n.table.body.forEach(function (r) { r.forEach(sinUnb); }); }
function plano(cont) {
var out = [];
cont.forEach(function (n) {
if (!n || typeof n !== 'object') return;
var tieneSec = n.stack && n.stack[0] && n.stack[0].esSec;
if (n.unbreakable && n._alto != null && n._alto > 690) n.unbreakable = false;   // más alto que una página: se deja cortar
if (n.unbreakable) { var u = true; sinUnb(n.stack || n.columns || []); if (n.table) sinUnb(n); n.unbreakable = u;
if (tieneSec) delete n.stack[0].id; out.push(n); return; }
if (tieneSec) { // el título va siempre pegado a lo primero que sigue (sin títulos huérfanos)
var resto = n.stack.slice(1), prim = resto.shift(), sc = n.stack[0]; delete sc.id;
var g = { stack: [sc, prim] }, alto = prim && prim._alto != null ? prim._alto : 300;
sinUnb(g.stack); if (alto < 640) g.unbreakable = true; out.push(g);
resto.forEach(function (r) { var u = !!r.unbreakable && !(r._alto > 690); sinUnb(r); if (u) r.unbreakable = true; out.push(r); }); return; }
var u2 = !!n.unbreakable; sinUnb(n); if (u2) n.unbreakable = true; out.push(n);
});
return out;
}
function docDef(d, X, nAnexo, anexosInfo) {
var cont = plano(construir(d, X));
(anexosInfo || []).forEach(function (a, ia) {
for (var p = 0; p < a.paginas; p++) cont.push({ text: '', pageBreak: 'before', anexo: true });
});
var total = function (pc) { return pc; };
var nAx = (anexosInfo || []).reduce(function (s, a) { return s + a.paginas; }, 0);
var mapaAnexo = function (pagina, pc) { // devuelve {n, de, titulo, pie} si la página es de anexo
var ini = pc - nAx; if (pagina <= ini) return null; var k = pagina - ini;
for (var i = 0; i < anexosInfo.length; i++) { if (k <= anexosInfo[i].paginas) return { num: i + 1, p: k, de: anexosInfo[i].paginas, t: anexosInfo[i].titulo, pie: anexosInfo[i].pie }; k -= anexosInfo[i].paginas; }
return null;
};
var asesor = s(X.asesor) || 'Daniel Zunino Urrutia — Asesor en Prevención de Riesgos (Reg. BB/P-226)';
return {
pageSize: 'A4', pageMargins: [45, 40, 45, 52],
info: { title: 'Reporte e Investigación de Evento — Caso ' + s(d.id), author: asesor.split(' — ')[0] + ' — Integra Prevención SpA', subject: (d.tipos || []).join(' + '), creator: 'Portal Integra Prevención' },
defaultStyle: { font: 'Lato', fontSize: 9, color: C.tx, lineHeight: 1.05 },
background: function (pagina, tam) {
var a = mapaAnexo(pagina, X._pc || 0);
var fondo = [{ canvas: [{ type: 'rect', x: 0, y: 0, w: tam.width, h: 11, color: C.az }, { type: 'rect', x: 0, y: 0, w: 108, h: 11, color: C.na }] }];
if (a) { var txt = 'ANEXO ' + a.num + ' — ' + a.t + (a.de > 1 ? ' (' + a.p + '/' + a.de + ')' : ''), w = (MED ? MED(txt, 7.4, true) : txt.length * 4) + 34;
fondo.push({ absolutePosition: { x: tam.width - 45 - w, y: 18 }, columns: [{ width: w, stack: [{ canvas: [{ type: 'rect', x: 0, y: 0, w: w, h: 17, r: 5, color: C.na }] },
sobre({ text: txt, color: '#fff', bold: true, fontSize: 7.4, alignment: 'center' }, 0, -13.2, w)] }] }); }
return fondo;
},
footer: function (pagina, pc) {
var a = mapaAnexo(pagina, pc);
return { margin: [45, 14, 45, 0], stack: [{ canvas: [{ type: 'line', x1: 0, y1: 0, x2: W, y2: 0, lineWidth: 0.6, lineColor: '#b9c6dc' }] },
{ columns: [{ text: a ? s(a.pie) + ' · Integra Prevención SpA' : asesor + ' · Integra Prevención SpA', fontSize: 6.8, color: C.gris },
{ text: 'Caso N° ' + s(d.id) + ' · Página ' + pagina + ' de ' + pc, fontSize: 6.8, color: C.gris, alignment: 'right', width: 150 }], margin: [0, 6, 0, 0] }] };
},
content: cont
};
}
function b64aBytes(b) { var bin = atob(b), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }
async function generar(d, X, libs) {
libs = libs || {};
var pdfMake = libs.pdfMake || root.pdfMake, PDFLib = libs.PDFLib || root.PDFLib;
MED = libs.medidor || MED;
var anexos = [];
for (var i = 0; i < (X.anexos || []).length; i++) {
var a = X.anexos[i];
try { var bytes = a.bytes || b64aBytes(a.b64); var doc = await PDFLib.PDFDocument.load(bytes, { ignoreEncryption: true });
anexos.push({ titulo: a.titulo, pie: a.pie, paginas: doc.getPageCount(), doc: doc, bytes: bytes }); } catch (e) { console.warn('anexo', e); }
}
X.anexos = anexos;
var dd = docDef(d, X, 0, anexos);
var buf = await new Promise(function (ok, ko) { try { pdfMake.createPdf(dd, null, libs.fuentes).getBuffer(function (b) { ok(b); }); } catch (e) { ko(e); } });
var base = await PDFLib.PDFDocument.load(buf);
var pc = base.getPageCount();
if (anexos.length) {
X._pc = pc; dd = docDef(d, X, 0, anexos);
buf = await new Promise(function (ok) { pdfMake.createPdf(dd, null, libs.fuentes).getBuffer(function (b) { ok(b); }); });
base = await PDFLib.PDFDocument.load(buf); pc = base.getPageCount();
var nAx = anexos.reduce(function (s, a) { return s + a.paginas; }, 0), pag = pc - nAx;
for (var k = 0; k < anexos.length; k++) {
var orig = anexos[k].doc;
for (var j = 0; j < anexos[k].paginas; j++) {
var emb = await base.embedPage(orig.getPage(j)), dest = base.getPage(pag++);
var Wp = dest.getWidth(), Hp = dest.getHeight(), ow = emb.width, oh = emb.height;
var esc = Math.min((Wp - 70) / ow, (Hp - 48 - 58) / oh);
dest.drawPage(emb, { x: (Wp - ow * esc) / 2, y: Hp - 44 - oh * esc, width: ow * esc, height: oh * esc });
}
}
}
base.setTitle('Reporte e Investigación de Evento — Caso ' + s(d.id));
return await base.save();
}
function nombreArchivo(d) {
var p = titulo(s((d.trabajador || {}).nombre)).split(' ').filter(String);
var r = p.length >= 4 ? [p[0], p[2]] : p.length === 3 ? [p[0], p[1]] : p;
var base = esLK(d) ? 'Informe Ley Karin ' + s(d.id) : 'Informe ' + r.join(' ');
return (base + ' ' + dma(d.fechaDMA || d.fecha)).replace(/[\/\\:*?"<>|_]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 110) + '.pdf';
}
root.Informe = { generar: generar, docDef: docDef, nombreArchivo: nombreArchivo, letrasArbol: letrasArbol, setMedidor: function (f) { MED = f; } };
})(typeof window !== 'undefined' ? window : global);
