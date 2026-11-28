/* =====================================================================
   Módulo anatómico 2 · Abdomen ventral (perro)
   ---------------------------------------------------------------------
   Contenido aprobado por Santiago Fiorani (28-11-2026) a partir de la propuesta con fuentes.
   Posiciones APROXIMADAS (sin medida publicada; pendientes de revisar con Evans):
     - salida de la a. epigástrica superficial craneal (hacia la 2.ª mama),
     - pedículo del colgajo a la altura del anillo inguinal (justo caudal al pezón inguinal),
     - zona de anastomosis (alrededor de la 3.ª mama),
     - zona craneal junto al xifoides.

   Sistema de coordenadas (marco):
   Eje: xifoides (u=0) → borde craneal del pubis (u=1) = línea media ventral.
   Curva marcada: la línea de pezones de UNA cadena (w=0 sobre la línea de pezones, w=1 sobre la línea media).
   w negativo = lateral a los pezones; w=-1 está a la misma distancia lateral a los pezones que la línea media
   (borde lateral del colgajo epigástrico superficial caudal según Smeak y Campbell).
   Puntos {cv:i, t, du, w}: relativos al pezón i marcado (0 = el más craneal, 2 = el inguinal);
   t = fracción hacia el siguiente pezón.
   Opcional: base del prepucio (solo machos). Las estructuras con requiereOpcional solo se dibujan si se marca.
   Control: el ombligo debe quedar sobre la línea media.
   ===================================================================== */
(window.MODULOS = window.MODULOS || []).push({
  id: 'abdomen-ventral',
  titulo: 'Abdomen ventral',
  subtitulo: 'Módulo 2 · Abdomen ventral (perro)',
  archivo: 'mapa-abdomen-ventral.png',
  colorCurva: '#d14d8b',

  marco: {
    a: 'xif', b: 'pub', curva: ['m1', 'm3', 'm5'],
    opcional: 'prep', opcional0: { u: .85, w: 1 },
    control: 'umb',
    recorte: { u0: -.06, u1: 1.06, w0: -1.25, w1: 1.12 }
  },

  textos: {
    escala: 'Xifoides–pubis',
    exportEscala: 'xifoides–pubis',
    opcEstimado: '',
    opcEstimadoCorto: '',
    curvaMal: 'Algún pezón quedó sobre la línea media o al otro lado. Marca los tres pezones de la misma cadena.',
    controlMal: 'El ombligo queda lejos de la línea xifoides–pubis: revisa esos dos puntos o repite la foto con el abdomen recto.'
  },

  silueta: {
    marco: { mx: .05, my: .14 },
    eje: { y: .5, x0: .03, x1: .97 },
    forma: [['M', .1, .5], ['C', .1, .26, .35, .2, .55, .21], ['C', .75, .22, .9, .3, .9, .5], ['C', .9, .7, .75, .78, .55, .79], ['C', .35, .8, .1, .74, .1, .5], ['Z']]
  },

  guiaHTML: `
      <svg viewBox="0 0 420 300" role="img" aria-label="Esquema: perro en decúbito dorsal visto desde arriba, xifoides a un lado y pubis al otro, móvil paralelo al abdomen">
        <rect x="6" y="6" width="408" height="288" rx="14" fill="none" stroke="currentColor" stroke-opacity=".25"/>
        <rect x="24" y="30" width="372" height="196" rx="8" fill="none" stroke="#6d2ed1" stroke-width="2" stroke-dasharray="7 6"/>
        <text x="30" y="24" font-size="12" fill="#6d2ed1">encuadre: del xifoides al pubis, con margen</text>
        <ellipse cx="210" cy="128" rx="160" ry="74" fill="#e8b892" fill-opacity=".55" stroke="currentColor" stroke-opacity=".55" stroke-width="1.5"/>
        <line x1="36" y1="128" x2="384" y2="128" stroke="#6d2ed1" stroke-width="1.5" stroke-dasharray="3 5"/>
        <circle cx="62" cy="128" r="7" fill="#6d2ed1"/><text x="40" y="214" font-size="13" font-weight="600" fill="currentColor">XIFOIDES</text>
        <circle cx="358" cy="128" r="7" fill="#6d2ed1"/><text x="330" y="214" font-size="13" font-weight="600" fill="currentColor">PUBIS</text>
        <circle cx="214" cy="128" r="4" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="200" y="150" font-size="11" fill="currentColor" fill-opacity=".8">ombligo</text>
        <g fill="#d14d8b"><circle cx="96" cy="84" r="5"/><circle cx="160" cy="80" r="5"/><circle cx="224" cy="80" r="5"/><circle cx="286" cy="83" r="5"/><circle cx="340" cy="90" r="5"/></g>
        <text x="150" y="70" font-size="11" fill="currentColor" fill-opacity=".8">pezones de una cadena</text>
        <path d="M118 262 h-18 m6 -5 l-6 5 6 5" stroke="currentColor" stroke-width="1.5" fill="none"/><text x="124" y="266" font-size="12" fill="currentColor">craneal</text>
        <text x="230" y="258" font-size="12" fill="currentColor">móvil paralelo al abdomen,</text><text x="230" y="274" font-size="12" fill="currentColor">justo encima del ombligo (90°)</text>
      </svg>
      <ol class="check">
        <li><b>Posición:</b> decúbito dorsal, como irá en quirófano, con los miembros pélvicos algo separados y el abdomen recto (sin girar).</li>
        <li><b>Móvil paralelo al abdomen</b>, encima del ombligo, a unos 40–60 cm. Una foto en ángulo deforma las distancias.</li>
        <li><b>Encuadre:</b> que se vean el xifoides y el pubis, con margen, y la cadena mamaria del lado que te interesa.</li>
        <li><b>Pezones visibles:</b> si hay mucho pelo, apártalo o rasura un poco; los pezones de una cadena son referencias.</li>
        <li><b>Luz uniforme</b>, sin flash directo ni sombras duras.</li>
        <li>Ten a mano la <b>cinta métrica</b>: después medirás del xifoides al borde craneal del pubis por la línea media.</li>
      </ol>`,

  encuadreHTML: 'Comprueba con la guía violeta: abdomen recto y dentro del marco, xifoides y pubis visibles, foto tomada de frente y <b>pezones de una cadena visibles</b>. Si la tomaste en otra orientación no pasa nada: las referencias definen la orientación.',

  escalaHTML: 'Apoya la cinta sobre la piel y mide por la línea media desde el <b>xifoides</b> hasta el <b>borde craneal del pubis</b> (los puntos 1 y 2 que marcaste).',

  fuentesHTML: `
    <p>Las estructuras se sitúan con un sistema de coordenadas propio del abdomen: el eje es la línea media (xifoides–pubis) y los tres pezones que marcas definen la línea mamaria de una cadena; el ancho entre ambas escala cada paciente. Solo se dibuja el lado de la cadena marcada. El borde lateral del colgajo se traza a la misma distancia lateral a los pezones que la línea media, como describen las fuentes. Las posiciones marcadas como aproximadas no tienen una medida publicada y se dibujan como corredores anchos.</p>
    <p>Referencias consultadas: Smeak DD, <i>Caudal superficial epigastric flap</i>, Today's Veterinary Practice (NAVC Institute); Campbell BG, <i>How to perform a caudal superficial epigastric flap</i>, dvm360, 2012; WCVM (Univ. de Saskatchewan), <i>Ventral celiotomy</i>; <i>A step-by-step guide to exploratory celiotomy</i>, Clinician's Brief; Univ. de Missouri, laboratorio de cirugía VMS6430; guías de disección de anatomía canina de la Universidad de Minnesota y NC State; Degner DA et al., <i>The cranial superficial epigastric skin flap in the dog</i>, VCOT 1994;7:18-20; Luiz, Miglino y Santos, segmentos arteriales de la mama canina. Revisión pendiente con Evans, <i>Miller's Anatomy of the Dog</i>.</p>`,

  referencias: [
    { id: 'xif', c: 'Xifoides', t: 'Cartílago xifoides', d: 'Extremo caudal del esternón, en la línea media. Palpa la punta del cartílago y márcala.' },
    { id: 'pub', c: 'Pubis', t: 'Borde craneal del pubis', d: 'En la línea media, el borde óseo craneal de la sínfisis pélvica. Se palpa justo craneal a la base de los muslos.' },
    { id: 'm1', c: 'Pezón 1 (torácico craneal)', t: 'Pezón más craneal de la cadena', d: 'Elige una cadena mamaria y toca su pezón más craneal (1.ª mama, torácica craneal).' },
    { id: 'm3', c: 'Pezón 3 (abdominal craneal)', t: 'Tercer pezón de la misma cadena', d: 'En la misma cadena, el 3.º contando desde craneal (abdominal craneal).' },
    { id: 'm5', c: 'Pezón inguinal', t: 'Pezón más caudal (inguinal)', d: 'En la misma cadena, el pezón más caudal, en la región inguinal.' },
    { id: 'umb', c: 'Ombligo', t: 'Ombligo', d: 'La cicatriz umbilical en la línea media. Sirve de control: debe quedar sobre la línea xifoides–pubis.' },
    { id: 'prep', c: 'Prepucio (solo machos)', t: 'Base del prepucio (solo machos)', d: 'En machos, toca la base craneal del prepucio. En hembras, pulsa «Saltar».', opt: true }
  ],

  estructuras: [
    { id: 'alba', n: 1, name: 'Línea alba · incisión de celiotomía media', k: 'abordaje', L: 'appr', lab: 1,
      p: [{ u: 0, w: 1 }, { u: .55, w: 1 }, { u: 1, w: 1 }],
      why: 'La celiotomía exploratoria va del xifoides al pubis. La línea alba mide solo 2–3 mm en el perro y es más ancha y fácil de identificar en el ombligo; cerca del pubis es más fina. En machos la incisión cutánea rodea la base del prepucio (habitualmente por la derecha) y se seccionan los músculos prepuciales.' },
    { id: 'cse', n: 2, name: 'A./v. epigástricas superficiales caudales', k: 'arteria', L: 'sup', lab: 2,
      p: [{ cv: 2, du: .05, w: 0 }, { cv: 2, w: 0 }, { cv: 1, t: .5, w: 0 }, { cv: 1, w: 0 }],
      why: 'Nacen de la a. pudenda externa al salir del anillo inguinal superficial y discurren cranealmente, profundas a las mamas, siguiendo la línea mamaria. Son el pedículo del colgajo epigástrico superficial caudal: no traccionar ni pinzar en la base.' },
    { id: 'crse', n: 3, name: 'A./v. epigástricas superficiales craneales (aprox.)', k: 'arteria', L: 'sup', lab: 0, ancho: 1.6,
      p: [{ cv: 0, t: .5, w: .25 }, { cv: 0, t: .75, w: .05 }, { cv: 1, w: 0 }],
      why: 'Proceden de la a. epigástrica craneal cerca del arco costal, perforan el recto del abdomen y discurren caudalmente sobre su cara externa hacia las mamas craneales (penetran en la 2.ª mama en ~52 % de los casos). Su punto de salida no tiene medida publicada: se dibuja como corredor ancho.' },
    { id: 'anast', n: 4, name: 'Zona de anastomosis craneal–caudal (aprox.)', k: 'zona', L: 'deep',
      poly: [{ cv: 1, t: -.35, w: .35 }, { cv: 1, t: .35, w: .35 }, { cv: 1, t: .35, w: -.35 }, { cv: 1, t: -.35, w: -.35 }], labAt: { cv: 1, w: -.25 },
      why: 'Los territorios epigástricos superficiales craneal y caudal se anastomosan sobre las mamas abdominales (en ~78 % de los perros en el estudio de Luiz y cols.; anastomosis en todos los colgajos en Degner 1994). Relevante en mastectomías y al planificar la longitud del colgajo.' },
    { id: 'ped', n: 5, name: 'Pedículo del colgajo · anillo inguinal superficial (aprox.)', k: 'punto', L: 'appr',
      pt: { cv: 2, du: .05, w: 0 },
      why: 'Base del colgajo epigástrico superficial caudal, a la altura del anillo inguinal superficial, donde la a. epigástrica superficial caudal sale de la pudenda externa. Si el vaso no se ve a través de la piel, su origen se estima a esa altura. No incidir aquí; disecar con cuidado junto al tronco pudendoepigástrico.' },
    { id: 'flap', n: 6, name: 'Colgajo epigástrico superficial caudal', k: 'abordaje', L: 'appr',
      /* la 2.ª mama se toma a mitad de camino entre los pezones 1 y 3 marcados; «entre la 1.ª y la 2.ª» = t 0,25 */
      poly: [{ u: 1, w: 1 }, { cv: 0, t: .25, w: 1 }, { cv: 0, t: .25, w: -1 }, { cv: 2, w: -1 }, { cv: 2, du: .05, w: -.3 }], labAt: { cv: 1, w: -.6 },
      why: 'Borde medial: línea media desde el pubis hasta entre la 1.ª y la 2.ª mama (en machos incluye la piel lateral a la base del prepucio). Borde lateral: paralelo, a la misma distancia lateral a los pezones que la línea media; se estrecha hacia el anillo inguinal para no dañar el vaso. La parte distal es la más expuesta a necrosis.' },
    { id: 'prepv', n: 7, name: 'Ramas prepuciales (machos, aprox.)', k: 'arteria', L: 'sup', lab: 1, requiereOpcional: true,
      p: [{ cv: 2, w: 0 }, { e: [0, -.3] }, { e: [0, 0] }],
      why: 'Ramas de los vasos pudendos externos / epigástricos superficiales caudales hacia el prepucio. Al rodear el prepucio en la celiotomía, o al rotar la base del colgajo, hay que identificarlas y ligarlas antes de incidir el tejido subcutáneo en la zona prepucial craneal.' },
    { id: 'xifz', n: 8, name: 'Vasos junto al xifoides · grasa falciforme (aprox.)', k: 'zona', L: 'appr',
      poly: [{ u: -.03, w: .75 }, { u: .1, w: .75 }, { u: .1, w: 1.1 }, { u: -.03, w: 1.1 }], labAt: { u: .05, w: .8 },
      why: 'En el extremo craneal de la celiotomía, la grasa falciforme puede tapar el abdomen craneal; se separa de la pared y del xifoides, pinzando o ligando los vasos de esa zona.' }
  ]
});
