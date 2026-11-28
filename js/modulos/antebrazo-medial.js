/* =====================================================================
   Módulo anatómico 1 · Antebrazo, vista medial (perro)
   ---------------------------------------------------------------------
   Solo datos: el motor (js/motor.js) no sabe nada de esta región.
   Contenido anatómico copiado sin cambios de la versión de un solo archivo.

   Sistema de coordenadas (marco):
   Eje: olécranon (u=0) → hueso accesorio del carpo (u=1), es decir, el borde caudal del antebrazo.
   Lado craneal: la vena cefálica marcada (w=0 sobre la vena, w=1 sobre la línea caudal).
   Epicóndilo medial opcional: si falta se estima en u≈0,12 · w≈0,5 y los corredores del codo se ensanchan.

   Puntos de las estructuras: {u,w} absolutos; {e:[du,dw]} relativos al punto opcional (epicóndilo);
   {vw:k,u} = sobre la curva marcada con desplazamiento w=k.
   ===================================================================== */
(window.MODULOS = window.MODULOS || []).push({
  id: 'antebrazo-medial',
  titulo: 'Antebrazo, vista medial',
  subtitulo: 'Módulo 1 · Antebrazo, vista medial (perro)',
  archivo: 'mapa-antebrazo-medial.png',

  /* Qué referencias definen el marco. La curva debe tener exactamente 3 puntos. */
  marco: { a: 'ole', b: 'acc', curva: ['v1', 'v2', 'v3'], opcional: 'epi', opcional0: { u: .12, w: .5 } },

  textos: {
    escala: 'Olécranon–accesorio del carpo',
    exportEscala: 'olécranon–accesorio',
    opcEstimado: 'Epicóndilo no marcado: su posición se estima y los corredores del codo (5–8) se dibujan más anchos.',
    opcEstimadoCorto: 'epicóndilo estimado',
    curvaMal: 'Algún punto de la vena quedó del lado caudal de la línea olécranon–accesorio. Revisa las referencias.'
  },

  /* Silueta guía del encuadre, en fracciones del ancho (x) y alto (y) de la imagen. */
  silueta: {
    marco: { mx: .08, my: .2 },
    eje: { y: .5, x0: .05, x1: .95 },
    forma: [['M', .14, .4], ['C', .4, .36, .75, .44, .85, .45], ['L', .86, .55], ['C', .75, .57, .4, .64, .14, .6], ['Z']]
  },

  guiaHTML: `
      <svg viewBox="0 0 420 300" role="img" aria-label="Esquema: antebrazo horizontal visto desde arriba, codo a un lado y carpo al otro, móvil paralelo a la mesa">
        <rect x="6" y="6" width="408" height="288" rx="14" fill="none" stroke="currentColor" stroke-opacity=".25"/>
        <rect x="28" y="34" width="364" height="160" rx="8" fill="none" stroke="#6d2ed1" stroke-width="2" stroke-dasharray="7 6"/>
        <text x="34" y="28" font-size="12" fill="#6d2ed1">encuadre: codo y carpo dentro, con margen</text>
        <path d="M62 86 C 120 70, 300 92, 352 100 L 356 132 C 300 140, 120 158, 62 150 Z" fill="#e8b892" fill-opacity=".55" stroke="currentColor" stroke-opacity=".55" stroke-width="1.5"/>
        <line x1="40" y1="118" x2="380" y2="118" stroke="#6d2ed1" stroke-width="1.5" stroke-dasharray="3 5"/>
        <circle cx="70" cy="118" r="7" fill="#6d2ed1"/><text x="56" y="176" font-size="13" font-weight="600" fill="currentColor">CODO</text>
        <circle cx="348" cy="116" r="7" fill="#6d2ed1"/><text x="326" y="176" font-size="13" font-weight="600" fill="currentColor">CARPO</text>
        <text x="150" y="112" font-size="12" fill="currentColor" fill-opacity=".8">cara medial hacia la cámara</text>
        <path d="M210 60 v-18 m-5 6 l5-6 5 6" stroke="currentColor" stroke-width="1.5" fill="none"/><text x="218" y="50" font-size="12" fill="currentColor">craneal</text>
        <g transform="translate(40,262)"><rect x="0" y="6" width="120" height="14" rx="3" fill="#e8b892" fill-opacity=".6"/><rect x="34" y="-34" width="52" height="8" rx="3" fill="currentColor" fill-opacity=".7"/><line x1="60" y1="-26" x2="60" y2="4" stroke="#6d2ed1" stroke-dasharray="3 3"/><text x="134" y="-18" font-size="12" fill="currentColor">móvil paralelo a la piel,</text><text x="134" y="-2" font-size="12" fill="currentColor">justo encima del centro (90°)</text></g>
      </svg>
      <ol class="check">
        <li><b>Posición:</b> el miembro como irá en quirófano, con la <b>cara medial hacia la cámara</b> (decúbito lateral sobre ese miembro, con el otro retirado, o decúbito dorsal con el miembro abducido).</li>
        <li><b>Codo y carpo en extensión</b> y el antebrazo recto, sobre la línea central.</li>
        <li><b>Móvil paralelo a la piel</b>, perpendicular sobre el centro del antebrazo, a unos 40–60 cm. Una foto en ángulo deforma las distancias.</li>
        <li><b>Encuadre:</b> que se vean el codo y el carpo completos, con margen.</li>
        <li><b>Luz uniforme</b>, sin flash directo ni sombras duras.</li>
        <li><b>Vena cefálica visible:</b> que alguien comprima a la altura del codo (como para una vía) mientras sacas la foto. La vena es una de las referencias.</li>
        <li>Ten a mano la <b>cinta métrica</b>: después medirás del olécranon al hueso accesorio del carpo.</li>
      </ol>`,

  encuadreHTML: 'Comprueba con la guía violeta: antebrazo recto y dentro del marco, codo y carpo visibles, foto tomada de frente y <b>vena cefálica visible</b>. Si la tomaste en otra orientación no pasa nada: las referencias definen la orientación.',

  escalaHTML: 'Apoya la cinta sobre la piel y mide desde la punta del <b>olécranon</b> hasta el <b>hueso accesorio del carpo</b> (los puntos 1 y 2 que marcaste), siguiendo el borde caudal del antebrazo.',

  fuentesHTML: `
    <p>Las estructuras se sitúan con un sistema de coordenadas propio del antebrazo: el eje es la línea olécranon–hueso accesorio del carpo (borde caudal) y la vena cefálica que marcas define el lado craneal; el ancho entre ambas escala cada paciente. Si marcas el epicóndilo medial, las estructuras del codo se colocan respecto a él; si no, se estima su posición y los corredores del codo se dibujan más anchos. Las posiciones son aproximadas y se dibujan como corredores, no como líneas exactas.</p>
    <p>Referencias consultadas: AO VET Surgery Reference (abordajes al húmero y al radio distal); estudio de la inervación del codo canino, <i>PLOS ONE</i> 2025 (PMC11771925); guías de disección de anatomía canina de la Universidad de Minnesota y NC State; Kangal dogs, irrigación del miembro torácico (PubMed 11206000); estudio multicéntrico del colgajo braquial superficial (Univ. de Bolonia; Henney y Pavletic 1988); estudio de artroscopia y nervio cubital en el perro (PMC12378507). Revisión pendiente con Evans, <i>Miller's Anatomy of the Dog</i>.</p>`,

  /* Referencias que el usuario toca, en orden. opt:true = se puede saltar. */
  referencias: [
    { id: 'ole', c: 'Olécranon', t: 'Olécranon', d: 'La punta ósea del codo (caudal). Marca la punta.' },
    { id: 'acc', c: 'Accesorio del carpo', t: 'Hueso accesorio del carpo', d: 'Prominencia ósea en la cara caudal (palmar) del carpo, justo proximal a la almohadilla carpiana. Se nota incluso con pelo.' },
    { id: 'v1', c: 'Cefálica proximal', t: 'Vena cefálica · punto proximal', d: 'Con la vena comprimida en el codo, toca la vena en su parte proximal, cerca del pliegue del codo.' },
    { id: 'v2', c: 'Cefálica media', t: 'Vena cefálica · punto medio', d: 'Toca la vena hacia la mitad del antebrazo.' },
    { id: 'v3', c: 'Cefálica distal', t: 'Vena cefálica · punto distal', d: 'Toca la vena cerca del carpo, antes de que pase al dorso de la mano.' },
    { id: 'epi', c: 'Epicóndilo (opcional)', t: 'Epicóndilo medial (opcional)', d: 'Prominencia ósea medial del codo, craneal y algo distal al olécranon. Si lo encuentras, afina el codo. Si no, pulsa «Saltar».', opt: true }
  ],

  /* Estructuras. k = código de color (vena, arteria, nervio, abordaje, zona, punto); L = capa (sup, deep, appr). */
  estructuras: [
    { id: 'cef', n: 1, name: 'Vena cefálica (marcada)', k: 'vena', L: 'sup', lab: 2, vein: true,
      why: 'La marcaste tú: es la referencia craneal del mapa. En el abordaje craneomedial al radio hay que identificarla y apartarla junto con el extensor radial del carpo; si hace falta, puede ligarse (descrito en los abordajes del húmero).' },
    { id: 'cub', n: 2, name: 'Vena mediana cubital', k: 'vena', L: 'sup', lab: 1,
      p: [{ vw: 0, u: .12 }, { u: .06, w: .25 }, { u: -.02, w: .45 }],
      why: 'Comunica la vena cefálica con la vena braquial en la flexura del codo. Cuidado al incidir sobre la cara craneomedial del codo.' },
    { id: 'acv', n: 3, name: 'Vena cefálica accesoria (variable)', k: 'vena', L: 'sup', lab: 1,
      p: [{ u: 1.02, w: -.1 }, { u: .9, w: -.05 }, { u: .78, w: 0 }],
      why: 'Viene del dorso del carpo y se une a la cefálica en la parte distal del antebrazo. El nivel de unión varía entre pacientes.' },
    { id: 'rad', n: 4, name: 'Rama medial del n. radial superficial + rama medial de la a. antebraquial craneal superficial', k: 'nervio', L: 'sup', lab: 2, veinOff: .09,
      why: 'Rama sensitiva que acompaña a la vena cefálica por su lado medial, junto con su arteria; por eso se dibuja pegada a la vena que marcaste. Lesionarla deja alteraciones sensitivas o neuromas en el dorso de la mano: se protege y se aparta junto con la vena.' },
    { id: 'bsup', n: 5, name: 'A. braquial superficial', k: 'arteria', L: 'sup', lab: 0,
      p: [{ e: [-.14, -.05] }, { u: .07, w: .2 }, { u: .13, w: .03 }],
      why: 'Sale de la a. braquial por encima del codo y cruza la cara flexora (craneal) del codo; continúa como a. antebraquial craneal superficial. Es el pedículo del colgajo axial braquial superficial.' },
    { id: 'braq', n: 6, name: 'A./v. braquial → a. mediana', k: 'arteria', L: 'deep', lab: 2,
      p: [{ e: [-.2, -.12] }, { e: [0, -.12] }, { u: .25, w: .47 }, { u: .45, w: .5 }, { u: .7, w: .52 }, { u: .92, w: .56 }, { u: 1.02, w: .62 }],
      why: 'Pasa craneal al epicóndilo medial. En el tercio proximal da la a. interósea común y sigue como a. mediana, bajo el pronador redondo y el flexor radial del carpo, hasta el canal carpiano. Es la arteria principal del antebrazo: evitarla en la disección del tercio proximal.' },
    { id: 'med', n: 7, name: 'N. mediano', k: 'nervio', L: 'deep', lab: 4,
      p: [{ e: [-.2, -.07] }, { e: [0, -.07] }, { u: .25, w: .53 }, { u: .45, w: .56 }, { u: .7, w: .58 }, { u: .92, w: .62 }, { u: 1.02, w: .68 }],
      why: 'En la cara craneal del codo pasa hacia el ligamento colateral medial y se mete bajo el pronador redondo y el flexor radial del carpo; acompaña a la a. mediana hacia el canal carpiano. Inerva los flexores del carpo y los dedos y la piel palmar.' },
    { id: 'ulnn', n: 8, name: 'N. cubital', k: 'nervio', L: 'deep', lab: 1,
      p: [{ e: [-.18, .14] }, { e: [0, .22] }, { u: .3, w: .86 }, { u: .6, w: .9 }, { u: .95, w: .93 }],
      why: 'Palpable caudal al epicóndilo medial, entre este y el olécranon. Sigue bajo la cabeza cubital del flexor cubital del carpo hacia la cara caudal del antebrazo. Riesgo en abordajes y portales caudomediales del codo.' },
    { id: 'inc', n: 9, name: 'Incisión del abordaje craneomedial al radio', k: 'abordaje', L: 'appr', lab: 1,
      p: [{ u: .5, w: .2 }, { u: .95, w: .22 }], ext: [{ u: .14, w: .18 }, { u: .5, w: .2 }],
      why: 'Incisión craneomedial desde la mitad de la diáfisis hasta la articulación radiocarpiana; puede ampliarse proximalmente hasta el epicóndilo (línea discontinua). Antes, aparta la vena cefálica y la rama del n. radial superficial.' },
    { id: 'alert', n: 10, name: 'Zona de alerta: tercio proximal medial', k: 'zona', L: 'appr',
      poly: [{ u: .12, w: .3 }, { u: .4, w: .32 }, { u: .4, w: .72 }, { u: .12, w: .78 }], labAt: { u: .3, w: .7 },
      why: 'La parte proximal del radio es más difícil de exponer por la cara medial: aquí convergen la a. braquial/mediana, el n. mediano y la a. interósea común bajo la musculatura flexora.' },
    { id: 'flap', n: 11, name: 'Base del colgajo braquial superficial', k: 'punto', L: 'appr',
      pt: { u: .11, w: .06 },
      why: 'El colgajo se centra sobre el tercio dorsal de la superficie flexora del codo y se extiende proximalmente, paralelo a la diáfisis del húmero (fuera de esta foto). No incidir en la base: ahí entra el pedículo.' }
  ]
});
