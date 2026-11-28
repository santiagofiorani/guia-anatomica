/* =====================================================================
   Motor del mapa anatómico.
   No contiene anatomía: todo el contenido de cada región está en js/modulos/*.js,
   que se registran en window.MODULOS antes de cargar este archivo.
   Las fotos se procesan solo en este dispositivo (canvas en memoria): nada se envía a ningún servidor.
   ===================================================================== */
(function () {
'use strict';

/* ---------- Módulo activo ---------- */
const MODS = window.MODULOS || [];
if (!MODS.length) { document.body.insertAdjacentHTML('afterbegin', '<p class="warn">No hay ningún módulo anatómico cargado.</p>'); return; }
const qs = new URLSearchParams(location.search).get('m');
let MOD = MODS.find(m => m.id === qs) || MODS[0];

/* Código de color anatómico (común a todos los módulos) */
const COL = { vena: '#2f6fe4', arteria: '#e0322f', nervio: '#f2c200', abordaje: '#6d2ed1', zona: '#ff7a00', punto: '#6d2ed1' };

/* ---------- Estado ---------- */
const $ = id => document.getElementById(id);
const cv = $('cv'), ctx = cv.getContext('2d'), stage = $('stage');
let photo = null, W = 0, H = 0, step = 'foto', pts = {}, skipOpc = false, cm = null, hi = null, drag = null, measuring = false, meas = [];
let fuenteFoto = null; /* {inclinacion:grados|null} si viene de la cámara en vivo */
const lay = { sup: true, deep: true, appr: false, refs: true, labels: true };

/* ---------- Contenido del módulo en la página ---------- */
function montarModulo() {
  $('subtitulo').textContent = MOD.subtitulo;
  $('guia').innerHTML = MOD.guiaHTML;
  $('encuadre-txt').innerHTML = MOD.encuadreHTML;
  $('escala-txt').innerHTML = MOD.escalaHTML;
  $('fuentes').innerHTML = MOD.fuentesHTML;
  const sel = $('sel-mod');
  if (MODS.length > 1) {
    sel.innerHTML = MODS.map(m => '<option value="' + m.id + '"' + (m === MOD ? ' selected' : '') + '>' + m.titulo + '</option>').join('');
    sel.parentElement.classList.remove('hidden');
  }
}
$('sel-mod').addEventListener('change', e => {
  const m = MODS.find(x => x.id === e.target.value); if (!m) return;
  MOD = m; history.replaceState(null, '', '?m=' + encodeURIComponent(m.id));
  photo = null; pts = {}; skipOpc = false; cm = null; hi = null; montarModulo(); go('foto');
});

/* ---------- Foto ---------- */
function usarLienzo(src, sw, sh, info) {
  const sc = Math.min(1, 2000 / Math.max(sw, sh));
  W = Math.round(sw * sc); H = Math.round(sh * sc);
  photo = document.createElement('canvas'); photo.width = W; photo.height = H;
  photo.getContext('2d').drawImage(src, 0, 0, W, H);
  fuenteFoto = info || null;
  pts = {}; skipOpc = false; cm = null; hi = null; $('in-cm').value = ''; $('escala-msg').textContent = 'Sin escala el mapa se dibuja igual, pero no podrás medir en cm.';
  go('encuadre');
}
function loadFile(f) {
  if (!f) return;
  const url = URL.createObjectURL(f), im = new Image();
  im.onload = () => { usarLienzo(im, im.naturalWidth, im.naturalHeight, null); URL.revokeObjectURL(url); };
  im.onerror = () => { URL.revokeObjectURL(url); aviso('No se pudo abrir esa imagen.'); };
  im.src = url;
}
function aviso(t) { const el = $('foto-msg'); el.textContent = t || ''; el.classList.toggle('hidden', !t); }
$('in-cam').addEventListener('change', e => { loadFile(e.target.files[0]); e.target.value = ''; });
$('in-gal').addEventListener('change', e => { loadFile(e.target.files[0]); e.target.value = ''; });

/* ---------- Geometría ---------- */
function frame() {
  const M = MOD.marco, A = pts[M.a], B = pts[M.b];
  if (!A || !B || M.curva.some(id => !pts[id])) return null;
  const L = Math.hypot(B.x - A.x, B.y - A.y); if (L < 5) return null;
  const ux = { x: (B.x - A.x) / L, y: (B.y - A.y) / L }; let n = { x: -ux.y, y: ux.x };
  const proj = Q => ({ u: ((Q.x - A.x) * ux.x + (Q.y - A.y) * ux.y) / L, v: (Q.x - A.x) * n.x + (Q.y - A.y) * n.y });
  let vs = M.curva.map(id => proj(pts[id]));
  if (vs.reduce((a, b) => a + b.v, 0) < 0) { n = { x: -n.x, y: -n.y }; vs = vs.map(q => ({ u: q.u, v: -q.v })); }
  vs.sort((a, b) => a.u - b.u);
  const F = { A, L, ux, n, vs };
  F.c = u => { /* distancia craneal de la curva a la línea caudal en u (interpolación lineal, extrapolada en los extremos) */
    let i = 0; if (u > vs[1].u) i = 1; const a = vs[i], b = vs[i + 1], t = (b.u - a.u) ? (u - a.u) / (b.u - a.u) : 0;
    return Math.max(.05 * L, a.v + (b.v - a.v) * t);
  };
  F.mid = F.c(.5);
  const O = M.opcional && pts[M.opcional];
  if (O) { const q = proj(O); const sv = n.x * (O.x - A.x) + n.y * (O.y - A.y); F.opc = { u: q.u, w: 1 - sv / F.c(q.u) }; F.opcEst = false; }
  else { F.opc = M.opcional0 || { u: 0, w: .5 }; F.opcEst = !!M.opcional; }
  F.bad = vs.some(q => q.v <= 0);
  /* Punto de control (p. ej. ombligo): debería quedar sobre el eje; si se aleja más de un 25 % del ancho, se avisa */
  const C = M.control && pts[M.control];
  if (C) { const q = proj(C); F.controlMal = Math.abs(q.v) > .25 * F.c(q.u); }
  return F;
}
function P(F, q) {
  let u, w;
  if (q.e) { u = F.opc.u + q.e[0]; w = F.opc.w + q.e[1]; }
  else if (q.cv !== undefined) { /* relativo a un punto de la curva marcada (0 = el más próximo al inicio del eje); t = fracción hacia el siguiente, du = desplazamiento en u */
    const a = F.vs[q.cv], b = F.vs[Math.min(q.cv + 1, F.vs.length - 1)];
    u = a.u + (q.t || 0) * (b.u - a.u) + (q.du || 0); w = q.w || 0;
  }
  else { u = q.u; w = (q.vw !== undefined) ? q.vw : q.w; }
  const v = F.c(u) * (1 - w);
  return { x: F.A.x + u * F.L * F.ux.x + v * F.n.x, y: F.A.y + u * F.L * F.ux.y + v * F.n.y };
}
function veinPts(F, off) { /* la curva marcada, prolongada un poco en ambos extremos */
  const u0 = F.vs[0].u, u2 = F.vs[2].u, ps = [];
  for (let i = 0; i <= 10; i++) { const u = (u0 - .06) + (u2 - u0 + .1) * i / 10; ps.push(P(F, { u, w: off || 0 })); }
  return ps;
}

/* ---------- Dibujo ---------- */
function smooth(c, ps) {
  c.beginPath(); c.moveTo(ps[0].x, ps[0].y);
  if (ps.length === 2) { c.lineTo(ps[1].x, ps[1].y); return; }
  for (let i = 1; i < ps.length - 1; i++) { const mx = (ps[i].x + ps[i + 1].x) / 2, my = (ps[i].y + ps[i + 1].y) / 2; c.quadraticCurveTo(ps[i].x, ps[i].y, mx, my); }
  const e = ps[ps.length - 1]; c.lineTo(e.x, e.y);
}
function band(c, ps, col, wid, deep, dim) {
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.globalAlpha = dim ? .12 : (deep ? .3 : .42);
  smooth(c, ps); c.strokeStyle = col; c.lineWidth = wid; c.stroke();
  c.globalAlpha = dim ? .25 : .95; smooth(c, ps); c.lineWidth = Math.max(1.5, wid * .12);
  if (deep) c.setLineDash([wid * .5, wid * .35]); c.strokeStyle = col; c.stroke(); c.restore();
}
function tagAt(c, p, num, col, r) {
  c.save(); c.beginPath(); c.arc(p.x, p.y, r, 0, 7); c.fillStyle = col; c.fill();
  c.lineWidth = r * .18; c.strokeStyle = '#fff'; c.stroke();
  c.fillStyle = (col === '#f2c200' || col === '#ff7a00') ? '#111' : '#fff'; c.font = '700 ' + Math.round(r * 1.1) + 'px IBM Plex Sans,sans-serif';
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(num, p.x, p.y + r * .05); c.restore();
}
const usesOpc = s => !!(s.p && s.p.some(q => q.e));
/* Estructuras que solo existen si se marcó la referencia opcional (p. ej. ramas prepuciales en machos) */
const visible = (s, F) => lay[s.L] && !(s.requiereOpcional && (!F || F.opcEst));
function structPts(F, s) { return s.vein ? veinPts(F, 0) : s.veinOff ? veinPts(F, s.veinOff) : s.p.map(q => P(F, q)); }
function drawOverlay(c, F, k) {
  const bw = F.mid, dimAll = hi !== null, S = MOD.estructuras;
  const R = Object.assign({ u0: -.08, u1: 1.061, w0: -.2, w1: 1.1 }, MOD.marco.recorte); /* zona donde se dibuja */
  const U = []; for (let u = R.u0; u <= R.u1; u += .04) U.push(u);
  c.save(); c.beginPath();
  U.forEach((u, i) => { const p = P(F, { u, w: R.w0 }); i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); });
  U.slice().reverse().forEach(u => { const p = P(F, { u, w: R.w1 }); c.lineTo(p.x, p.y); });
  c.closePath(); c.clip();
  for (const s of S) {
    if (!visible(s, F)) continue;
    const col = COL[s.k], dim = dimAll && hi !== s.id, deep = s.L === 'deep', wide = ((F.opcEst && usesOpc(s)) ? 1.6 : 1) * (s.ancho || 1);
    if (s.poly) {
      const ps = s.poly.map(q => P(F, q)); c.save(); c.beginPath(); ps.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.closePath();
      c.globalAlpha = dim ? .08 : .22; c.fillStyle = col; c.fill(); c.globalAlpha = dim ? .2 : .9; c.setLineDash([8 * k, 6 * k]); c.lineWidth = 2 * k; c.strokeStyle = col; c.stroke(); c.restore();
    } else if (s.pt) {
      const p = P(F, s.pt); c.save(); c.globalAlpha = dim ? .15 : .9; c.beginPath(); c.arc(p.x, p.y, bw * .16, 0, 7); c.lineWidth = 3 * k; c.strokeStyle = col; c.setLineDash([6 * k, 5 * k]); c.stroke(); c.restore();
    } else if (s.k === 'abordaje') {
      const ps = structPts(F, s); c.save(); c.globalAlpha = dim ? .2 : 1; c.lineCap = 'round'; c.strokeStyle = col; c.lineWidth = Math.max(3 * k, bw * .035);
      smooth(c, ps); c.stroke(); if (s.ext) { c.setLineDash([10 * k, 8 * k]); smooth(c, s.ext.map(q => P(F, q))); c.stroke(); } c.restore();
    } else band(c, structPts(F, s), col, bw * (s.k === 'vena' ? .08 : s.k === 'arteria' ? .065 : .055) * (deep ? 1.25 : 1) * wide, deep, dim);
  }
  c.restore();
  if (lay.labels) for (const s of S) {
    if (!visible(s, F) || (hi !== null && hi !== s.id)) continue;
    let p; if (s.poly) p = P(F, s.labAt); else if (s.pt) p = P(F, s.pt); else { const ps = structPts(F, s); p = s.vein || s.veinOff ? ps[s.vein ? 3 : 7] : ps[Math.min(s.lab, ps.length - 1)]; }
    tagAt(c, p, s.n, COL[s.k], Math.max(9 * k, bw * .05));
  }
}
function drawRefs(c, k, plain) {
  const M = MOD.marco;
  MOD.referencias.forEach((m, i) => {
    const p = pts[m.id]; if (!p) return;
    if (plain) { c.save(); c.beginPath(); c.arc(p.x, p.y, 5 * k, 0, 7); c.lineWidth = 2.5 * k; c.strokeStyle = '#fff'; c.stroke(); c.beginPath(); c.arc(p.x, p.y, 2.5 * k, 0, 7); c.fillStyle = '#6d2ed1'; c.fill(); c.restore(); return; }
    const r = 9 * k; c.save(); c.beginPath(); c.arc(p.x, p.y, r, 0, 7); c.fillStyle = M.curva.includes(m.id) ? (MOD.colorCurva || '#2f6fe4') : '#6d2ed1'; c.fill(); c.lineWidth = 2.5 * k; c.strokeStyle = '#fff'; c.stroke();
    c.fillStyle = '#fff'; c.font = '700 ' + Math.round(11 * k) + 'px IBM Plex Sans,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(i + 1, p.x, p.y + .5 * k); c.restore();
  });
  c.save(); c.setLineDash([6 * k, 6 * k]); c.lineWidth = 1.5 * k;
  const A = pts[M.a], B = pts[M.b];
  if (A && B) { c.strokeStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.moveTo(A.x, A.y); c.lineTo(B.x, B.y); c.stroke(); }
  const v = M.curva.filter(x => pts[x]).map(x => pts[x]);
  if (v.length > 1) { c.strokeStyle = 'rgba(120,170,255,.95)'; c.beginPath(); v.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.stroke(); }
  c.restore();
}
/* Silueta guía: la usa el paso de encuadre y la cámara en vivo. gw/gh = tamaño de la imagen en el espacio de dibujo. */
function dibujarGuia(c, gw, gh, k, sil) {
  sil = sil || MOD.silueta; if (!sil) return;
  c.save(); c.strokeStyle = '#b98cff'; c.lineWidth = 3 * k; c.setLineDash([12 * k, 9 * k]);
  const mx = gw * sil.marco.mx, my = gh * sil.marco.my; c.strokeRect(mx, my, gw - 2 * mx, gh - 2 * my);
  c.beginPath(); c.moveTo(gw * sil.eje.x0, gh * sil.eje.y); c.lineTo(gw * sil.eje.x1, gh * sil.eje.y); c.lineWidth = 2 * k; c.stroke();
  c.setLineDash([]); c.globalAlpha = .25; c.fillStyle = '#b98cff';
  c.beginPath();
  for (const s of sil.forma) {
    const a = s.slice(1).map((v, i) => v * (i % 2 ? gh : gw));
    if (s[0] === 'M') c.moveTo(a[0], a[1]); else if (s[0] === 'L') c.lineTo(a[0], a[1]);
    else if (s[0] === 'C') c.bezierCurveTo(a[0], a[1], a[2], a[3], a[4], a[5]); else if (s[0] === 'Z') c.closePath();
  }
  c.fill(); c.restore();
}
function drawMeasure(c, k) {
  if (!meas.length) return; c.save(); c.strokeStyle = '#fff'; c.fillStyle = '#6d2ed1'; c.lineWidth = 3 * k;
  if (meas.length === 2) { c.beginPath(); c.moveTo(meas[0].x, meas[0].y); c.lineTo(meas[1].x, meas[1].y); c.stroke(); }
  meas.forEach(p => { c.beginPath(); c.arc(p.x, p.y, 7 * k, 0, 7); c.fill(); c.stroke(); }); c.restore();
}
function drawLoupe(c, k, p) {
  const R = 70 * k, z = 2.5, cx = (p.x < W / 2 ? W - R - 12 * k : R + 12 * k), cy = R + 12 * k;
  c.save(); c.beginPath(); c.arc(cx, cy, R, 0, 7); c.clip();
  c.drawImage(photo, p.x - R / z, p.y - R / z, 2 * R / z, 2 * R / z, cx - R, cy - R, 2 * R, 2 * R);
  c.strokeStyle = '#fff'; c.lineWidth = 1.5 * k; c.beginPath(); c.moveTo(cx - R, cy); c.lineTo(cx + R, cy); c.moveTo(cx, cy - R); c.lineTo(cx, cy + R); c.stroke(); c.restore();
  c.save(); c.beginPath(); c.arc(cx, cy, R, 0, 7); c.lineWidth = 3 * k; c.strokeStyle = '#6d2ed1'; c.stroke(); c.restore();
}
function render() {
  if (!photo) return;
  const cssW = stage.clientWidth || 600, dpr = window.devicePixelRatio || 1;
  const scale = cssW / W; cv.width = Math.round(cssW * dpr); cv.height = Math.round(H * scale * dpr);
  ctx.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0); ctx.drawImage(photo, 0, 0);
  const k = 1 / scale;
  if (step === 'encuadre') dibujarGuia(ctx, W, H, k);
  if (step === 'mapa') { const F = frame(); if (F) drawOverlay(ctx, F, k); drawMeasure(ctx, k); }
  if (step === 'refs' || step === 'escala') drawRefs(ctx, k);
  if (step === 'mapa' && lay.refs) drawRefs(ctx, k, true);
  if (drag) drawLoupe(ctx, k, drag.p);
}
new ResizeObserver(render).observe(stage);

/* ---------- Interacción ---------- */
function toImg(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height, k: W / r.width }; }
const nextL = () => MOD.referencias.find(m => !pts[m.id] && !(m.opt && skipOpc));
cv.addEventListener('pointerdown', e => {
  if (!photo) return; const q = toImg(e);
  if (step === 'refs') {
    let best = null, bd = 18 * q.k;
    for (const m of MOD.referencias) { const p = pts[m.id]; if (!p) continue; const dd = Math.hypot(p.x - q.x, p.y - q.y); if (dd < bd) { bd = dd; best = m.id; } }
    if (best) { drag = { id: best, p: pts[best] }; cv.setPointerCapture(e.pointerId); }
    else { const m = nextL(); if (!m) return; pts[m.id] = { x: q.x, y: q.y }; drag = { id: m.id, p: pts[m.id] }; cv.setPointerCapture(e.pointerId); updRefs(); }
    render();
  } else if (step === 'mapa' && measuring) {
    if (meas.length >= 2) meas = []; meas.push({ x: q.x, y: q.y }); updMeasure(); render();
  }
});
cv.addEventListener('pointermove', e => { if (!drag) return; const q = toImg(e); drag.p.x = Math.max(0, Math.min(W, q.x)); drag.p.y = Math.max(0, Math.min(H, q.y)); render(); });
const endDrag = () => { if (drag) { drag = null; render(); updRefs(); } };
cv.addEventListener('pointerup', endDrag); cv.addEventListener('pointercancel', endDrag);

function updRefs() {
  const LMK = MOD.referencias, m = nextL(), i = m ? LMK.indexOf(m) : -1;
  $('cue-n').textContent = m ? i + 1 : '✓';
  $('cue-t').textContent = m ? m.t : 'Referencias completas';
  $('cue-d').textContent = m ? m.d : 'Puedes arrastrar cualquier punto para corregirlo (aparece una lupa). Después, continúa.';
  $('chips').innerHTML = LMK.map((x, j) => '<span class="' + (pts[x.id] ? 'ok' : '') + '">' + (j + 1) + ' ' + x.c + (x.opt && skipOpc && !pts[x.id] ? ' · saltado' : '') + '</span>').join('');
  $('b-skip').classList.toggle('hidden', !(m && m.opt));
  if (step === 'refs') $('b-next').disabled = !!m;
  $('b-undo').disabled = !Object.keys(pts).length && !skipOpc;
}
$('b-skip').onclick = () => { skipOpc = true; updRefs(); render(); };
$('b-undo').onclick = () => {
  const done = MOD.referencias.filter(m => pts[m.id]), opc = MOD.marco.opcional;
  if (skipOpc && !(opc && pts[opc])) { skipOpc = false; } else if (done.length) delete pts[done[done.length - 1].id];
  updRefs(); render();
};

/* ---------- Escala y medición ---------- */
const num = v => v.toFixed(1).replace('.', ','); /* decimales con coma */
function pxPerCm() { const F = frame(); return (F && cm) ? F.L / cm : null; }
$('in-cm').addEventListener('input', e => {
  const v = parseFloat(String(e.target.value).replace(',', '.')); cm = (v >= 2 && v <= 60) ? v : null;
  const k = pxPerCm(); $('escala-msg').textContent = k ? ('Escala: ' + num(k) + ' píxeles por cm.') : 'Sin escala el mapa se dibuja igual, pero no podrás medir en cm.';
});
function updMeasure() {
  const k = pxPerCm(), F = frame(), T = MOD.textos; let t = '';
  if (F) {
    t = T.escala + ': <b>' + (cm ? num(cm) + ' cm' : 'sin escala') + '</b>';
    if (F.opcEst && T.opcEstimado) t += '<br><span style="color:var(--warn)">' + T.opcEstimado + '</span>';
    if (F.bad) t += '<br><span style="color:var(--warn)">' + T.curvaMal + '</span>';
    if (F.controlMal && T.controlMal) t += '<br><span style="color:var(--warn)">' + T.controlMal + '</span>';
  }
  if (measuring) t += '<br>' + (meas.length < 2 ? 'Toca dos puntos en la foto para medir.' : ('Distancia medida: <b>' + (k ? num(Math.hypot(meas[0].x - meas[1].x, meas[0].y - meas[1].y) / k) + ' cm' : 'necesitas la escala (paso 3)') + '</b>'));
  $('readout').innerHTML = t;
}
$('b-measure').onclick = () => { measuring = !measuring; meas = []; $('b-measure').textContent = measuring ? 'Terminar medición' : 'Medir distancia'; stage.classList.toggle('scroll-ok', !measuring); updMeasure(); render(); };

/* ---------- Leyenda y capas ---------- */
function legend() {
  $('legend').innerHTML = MOD.estructuras.map(s => '<li data-id="' + s.id + '" class="' + (hi === s.id ? 'hi' : '') + '"><div class="hd"><span class="num" style="background:' + COL[s.k] + ';color:' + (s.k === 'nervio' || s.k === 'zona' ? '#111' : '#fff') + '">' + s.n + '</span><b>' + s.name + '</b><span class="tag">' + ({ sup: 'superficial', deep: 'profunda', appr: 'abordaje/colgajo' })[s.L] + '</span></div><p>' + s.why + '</p></li>').join('');
}
$('legend').addEventListener('click', e => {
  const li = e.target.closest('li'); if (!li) return; const id = li.dataset.id; hi = (hi === id) ? null : id;
  const s = MOD.estructuras.find(x => x.id === id); if (hi && !lay[s.L]) { lay[s.L] = true; document.querySelector('[data-l="' + s.L + '"]').checked = true; }
  legend(); render(); stage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});
$('toggles').addEventListener('change', e => { const l = e.target.dataset.l; if (l) { lay[l] = e.target.checked; render(); } });

/* ---------- Navegación ---------- */
const ORDER = ['foto', 'encuadre', 'refs', 'escala', 'mapa'];
function go(s) {
  if (s !== 'foto' && !photo) s = 'foto';
  step = s; measuring = false; meas = []; $('b-measure').textContent = 'Medir distancia';
  for (const id of ORDER) $('s-' + id).classList.toggle('hidden', id !== s);
  stage.classList.toggle('hidden', s === 'foto'); $('nav').classList.toggle('hidden', s === 'foto');
  stage.classList.toggle('scroll-ok', s !== 'refs');
  $('b-undo').classList.toggle('hidden', s !== 'refs');
  $('b-next').classList.toggle('hidden', s === 'mapa');
  $('b-next').disabled = false; $('b-next').textContent = s === 'encuadre' ? 'La foto sirve, continuar' : s === 'escala' ? 'Ver el mapa' : 'Continuar';
  $('b-back').textContent = s === 'encuadre' ? 'Repetir foto' : 'Atrás';
  const idx = { foto: 0, encuadre: 0, refs: 1, escala: 2, mapa: 3 }[s];
  [...$('steps').children].forEach((el, i) => el.className = i === idx ? 'on' : i < idx ? 'done' : '');
  if (s === 'encuadre') mostrarInclinacion();
  if (s === 'refs') updRefs(); else $('b-skip').classList.add('hidden');
  if (s === 'mapa') { legend(); updMeasure(); }
  if (s === 'foto') aviso('');
  render();
  const tgt = s === 'refs' ? $('s-refs') : s === 'encuadre' ? $('s-encuadre') : s === 'mapa' ? stage : null;
  if (tgt) tgt.scrollIntoView({ behavior: 'smooth', block: 'start' }); else window.scrollTo({ top: 0, behavior: 'smooth' });
}
function mostrarInclinacion() {
  const el = $('encuadre-incl'), g = fuenteFoto && fuenteFoto.inclinacion;
  if (g === null || g === undefined) { el.classList.add('hidden'); return; }
  el.classList.remove('hidden');
  el.className = g > 5 ? 'incl mal' : 'incl';
  el.textContent = 'Inclinación del móvil al capturar: ' + num(g) + '°' +
    (g > 5 ? '. Es bastante: la foto puede deformar las distancias; si puedes, repítela con el nivel centrado.' : '.');
}
$('b-next').onclick = () => { const i = ORDER.indexOf(step); if (i < ORDER.length - 1) go(ORDER[i + 1]); };
$('b-back').onclick = () => { const i = ORDER.indexOf(step); go(step === 'encuadre' ? 'foto' : ORDER[Math.max(0, i - 1)]); };
$('b-refs').onclick = () => go('refs');

/* ---------- Exportar (sin servidor: imagen para mantener pulsada, compartir o descargar) ---------- */
function exportCanvas() {
  const F = frame(), k = Math.max(1, W / 900), items = MOD.estructuras.filter(s => visible(s, F)), lh = 26 * k, pad = 16 * k, leg = pad * 2 + lh * (items.length + 2), T = MOD.textos;
  const c = document.createElement('canvas'); c.width = W; c.height = H + leg; const x = c.getContext('2d');
  x.drawImage(photo, 0, 0); const sv = hi; hi = null; if (F) drawOverlay(x, F, k); if (lay.refs) drawRefs(x, k, true); hi = sv;
  x.fillStyle = '#0f4c48'; x.fillRect(0, H, W, leg); x.fillStyle = '#fff'; x.textBaseline = 'middle';
  x.font = '700 ' + Math.round(16 * k) + 'px IBM Plex Sans,sans-serif';
  x.fillText(MOD.titulo + (cm ? ' · ' + T.exportEscala + ' ' + num(cm) + ' cm' : '') + (F && F.opcEst && T.opcEstimadoCorto ? ' · ' + T.opcEstimadoCorto : ''), pad, H + pad + lh / 2);
  x.font = Math.round(14 * k) + 'px IBM Plex Sans,sans-serif';
  items.forEach((s, i) => { const y = H + pad + lh * (i + 1.5); tagAt(x, { x: pad + 10 * k, y }, s.n, COL[s.k], 10 * k); x.fillStyle = '#fff'; x.fillText(s.name, pad + 28 * k, y); });
  x.fillStyle = '#cfe6e2'; x.font = 'italic ' + Math.round(13 * k) + 'px IBM Plex Sans,sans-serif';
  x.fillText('Estimación por referencias anatómicas: confirmar en la disección. · Santiago Fiorani', pad, H + leg - pad - lh / 2 + 6 * k);
  return c;
}
let exportURL = null, exportBlob = null;
$('b-export').onclick = () => {
  exportCanvas().toBlob(b => {
    if (!b) return;
    if (exportURL) URL.revokeObjectURL(exportURL);
    exportBlob = b; exportURL = URL.createObjectURL(b);
    $('modal-img').src = exportURL;
    const a = $('b-download'); a.href = exportURL; a.download = MOD.archivo;
    const f = new File([b], MOD.archivo, { type: 'image/png' });
    $('b-share').classList.toggle('hidden', !(navigator.canShare && navigator.canShare({ files: [f] })));
    $('modal').classList.add('on'); $('b-close').focus();
  }, 'image/png');
};
$('b-share').onclick = async () => {
  if (!exportBlob) return;
  try { await navigator.share({ files: [new File([exportBlob], MOD.archivo, { type: 'image/png' })], title: 'Mapa anatómico · ' + MOD.titulo }); }
  catch (err) { /* cancelado por el usuario o no admitido: la imagen sigue en pantalla */ }
};
$('b-close').onclick = () => $('modal').classList.remove('on');
document.addEventListener('keydown', e => { if (e.key === 'Escape') $('modal').classList.remove('on'); });

/* ---------- API para la cámara en vivo (js/camara.js) ---------- */
window.Mapa = {
  usarLienzo,
  dibujarGuia,
  get modulo() { return MOD; },
  aviso
};

montarModulo();
go('foto');
})();
