/* =====================================================================
   Cámara en vivo (getUserMedia, cámara trasera) con silueta guía superpuesta
   y nivel de burbuja (DeviceOrientation).
   El vídeo se queda en el dispositivo: la captura se copia a un canvas en memoria
   y se entrega al motor; no se envía nada a ningún servidor.
   ===================================================================== */
(function () {
'use strict';
const $ = id => document.getElementById(id);
const M = window.Mapa;
if (!M) return;

const box = $('cam'), video = $('cam-v'), over = $('cam-o'), octx = over.getContext('2d');
const nivel = $('nivel'), burbuja = $('burbuja'), nivelTxt = $('nivel-txt'), bLive = $('b-live');
const TOL_OK = 2, TOL_CASI = 5, MAX_DEG = 10; /* grados */

let stream = null, inclinacion = null, oriTimer = null, oriActivo = false;

const soportaCamara = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
if (!soportaCamara) bLive.classList.add('hidden');

/* ---------- Silueta sobre el vídeo ---------- */
function dibujarSobreVideo() {
  if (box.classList.contains('hidden')) return;
  const dpr = window.devicePixelRatio || 1, bw = over.clientWidth, bh = over.clientHeight;
  over.width = Math.round(bw * dpr); over.height = Math.round(bh * dpr);
  octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, over.width, over.height);
  const vw = video.videoWidth, vh = video.videoHeight; if (!vw || !vh) return;
  /* el vídeo usa object-fit:contain: calcula el rectángulo que ocupa la imagen real */
  const s = Math.min(bw / vw, bh / vh), rw = vw * s, rh = vh * s, dx = (bw - rw) / 2, dy = (bh - rh) / 2;
  octx.setTransform(dpr, 0, 0, dpr, dx * dpr, dy * dpr);
  M.dibujarGuia(octx, rw, rh, 1, M.modulo.silueta);
}
new ResizeObserver(dibujarSobreVideo).observe(over);
video.addEventListener('loadedmetadata', dibujarSobreVideo);
video.addEventListener('resize', dibujarSobreVideo);

/* ---------- Nivel de burbuja ---------- */
function anguloPantalla() {
  if (screen.orientation && typeof screen.orientation.angle === 'number') return screen.orientation.angle;
  return typeof window.orientation === 'number' ? window.orientation : 0;
}
function onOri(e) {
  if (e.beta === null || e.gamma === null || e.beta === undefined) return;
  oriActivo = true; clearTimeout(oriTimer);
  const b = e.beta * Math.PI / 180, g = e.gamma * Math.PI / 180;
  /* inclinación total del eje de la cámara respecto a la vertical (0° = móvil horizontal, cámara hacia abajo) */
  const tilt = Math.acos(Math.max(-1, Math.min(1, Math.cos(b) * Math.cos(g)))) * 180 / Math.PI;
  inclinacion = tilt;
  /* la burbuja se va hacia el lado alto: x = −gamma, y = −beta, girado según la orientación de la pantalla */
  const a = anguloPantalla() * Math.PI / 180, dx = -e.gamma, dy = -e.beta;
  const sx = dx * Math.cos(a) + dy * Math.sin(a), sy = -dx * Math.sin(a) + dy * Math.cos(a);
  const R = (nivel.clientWidth - burbuja.clientWidth) / 2, m = Math.hypot(sx, sy), lim = m > MAX_DEG ? MAX_DEG / m : 1;
  burbuja.style.transform = 'translate(' + (sx * lim / MAX_DEG * R).toFixed(1) + 'px,' + (sy * lim / MAX_DEG * R).toFixed(1) + 'px)';
  const st = tilt <= TOL_OK ? 'ok' : tilt <= TOL_CASI ? 'casi' : 'mal';
  nivel.dataset.st = st;
  nivelTxt.textContent = (st === 'ok' ? 'Paralelo · ' : st === 'casi' ? 'Casi · ' : 'Inclinado · ') + tilt.toFixed(1).replace('.', ',') + '°';
}
function nivelNoDisponible(t) { inclinacion = null; nivel.dataset.st = 'na'; burbuja.style.transform = ''; nivelTxt.textContent = t; }
function iniciarNivel(permiso) {
  oriActivo = false; inclinacion = null; nivel.dataset.st = 'na'; nivelTxt.textContent = 'Buscando el sensor de inclinación…';
  if (!('DeviceOrientationEvent' in window)) { nivelNoDisponible('Nivel no disponible en este dispositivo: nivela a ojo.'); return; }
  /* Se escucha siempre: algunos navegadores responden «denied» al permiso y aun así envían datos.
     Solo si en 2 s no llega ninguna lectura se avisa de que no hay nivel. */
  window.addEventListener('deviceorientation', onOri);
  const sinDatos = r => {
    clearTimeout(oriTimer);
    oriTimer = setTimeout(() => {
      if (!oriActivo) nivelNoDisponible(r && r !== 'granted' ? 'Sin permiso para el sensor de movimiento: nivela a ojo.' : 'Este dispositivo no informa de la inclinación: nivela a ojo.');
    }, 2000);
  };
  Promise.resolve(permiso).then(sinDatos, () => sinDatos('denied'));
}
function pararNivel() { window.removeEventListener('deviceorientation', onOri); clearTimeout(oriTimer); }

/* ---------- Abrir / cerrar ---------- */
function mensajeError(err) {
  const n = err && err.name;
  if (!window.isSecureContext) return 'La cámara en vivo necesita una conexión segura (https). Usa «Cámara del sistema» o «Elegir de la galería».';
  if (n === 'NotAllowedError' || n === 'SecurityError') return 'No hay permiso para usar la cámara. Puedes concederlo en los ajustes del navegador o usar «Cámara del sistema».';
  if (n === 'NotFoundError' || n === 'OverconstrainedError') return 'No se encontró ninguna cámara. Usa «Elegir de la galería».';
  if (n === 'NotReadableError') return 'La cámara está ocupada por otra aplicación. Ciérrala y vuelve a intentarlo.';
  return 'No se pudo abrir la cámara en vivo. Usa «Cámara del sistema» o «Elegir de la galería».';
}
async function abrir() {
  M.aviso('');
  /* iOS: el permiso del sensor debe pedirse dentro del toque del usuario, antes de cualquier await */
  let permiso = null;
  if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') {
    try { permiso = DeviceOrientationEvent.requestPermission(); } catch (e) { permiso = Promise.resolve('denied'); }
  }
  bLive.disabled = true;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1440 } }
    });
  } catch (err) {
    bLive.disabled = false; M.aviso(mensajeError(err)); return;
  }
  bLive.disabled = false;
  video.srcObject = stream;
  box.classList.remove('hidden'); document.body.classList.add('cam-on');
  try { await video.play(); } catch (e) { /* algunos navegadores ya reproducen por autoplay */ }
  iniciarNivel(permiso);
  dibujarSobreVideo();
  $('b-cap').focus();
}
function cerrar() {
  pararNivel();
  if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; }
  video.srcObject = null;
  box.classList.add('hidden'); document.body.classList.remove('cam-on');
}
function capturar() {
  const vw = video.videoWidth, vh = video.videoHeight;
  if (!vw || !vh) return;
  const c = document.createElement('canvas'); c.width = vw; c.height = vh;
  c.getContext('2d').drawImage(video, 0, 0, vw, vh);
  const incl = inclinacion;
  cerrar();
  M.usarLienzo(c, vw, vh, { inclinacion: incl });
}

bLive.addEventListener('click', abrir);
$('b-cap').addEventListener('click', capturar);
$('b-cam-off').addEventListener('click', cerrar);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && stream) cerrar(); });
/* liberar la cámara si se cambia de aplicación o se cierra la página */
document.addEventListener('visibilitychange', () => { if (document.hidden && stream) cerrar(); });
window.addEventListener('pagehide', cerrar);
})();
