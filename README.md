# Mapa anatómico quirúrgico

App web (PWA) que, sobre la foto de un perro, dibuja corredores de riesgo de vasos y nervios a partir de referencias anatómicas que se marcan en la pantalla.

**Privacidad:** las fotos se procesan solo en el teléfono (canvas en memoria). No se suben a ningún servidor. El service worker solo guarda los archivos de la app y las tipografías.

## Estructura

```
index.html                     Página y estructura de la interfaz
css/estilos.css                Estilos
js/motor.js                    Motor: geometría, dibujo, pasos, medición, exportación (sin anatomía)
js/camara.js                   Cámara en vivo (getUserMedia) + nivel de burbuja (DeviceOrientation)
js/modulos/antebrazo-medial.js Módulo 1: referencias, estructuras, textos y silueta guía
js/modulos/abdomen-ventral.js  Módulo 2: abdomen ventral (línea media + línea mamaria)
manifest.webmanifest, sw.js    PWA (instalación y uso sin conexión)
iconos/                        Iconos de la app
```

## Añadir una región anatómica

1. Copia `js/modulos/antebrazo-medial.js` como `js/modulos/<region>.js` y cambia `id`, textos, `referencias`, `estructuras`, `marco` y `silueta`.
2. Enlázalo en `index.html` (antes de `js/motor.js`).
3. Añádelo a la lista `ARCHIVOS` de `sw.js` y sube `VERSION`.

Con más de un módulo aparece un selector de región en la cabecera; también se puede abrir uno directamente con `?m=<id>`.

## Publicar cambios

Cada vez que cambies cualquier archivo, sube `VERSION` en `sw.js` (`v1` → `v2`…). Si no, los móviles que ya tienen la app instalada seguirán usando la versión guardada.

La cámara en vivo y el nivel necesitan HTTPS (GitHub Pages lo da). En iOS, el permiso del sensor de inclinación se pide al pulsar «Cámara en vivo con guía».

---
Santiago Fiorani
