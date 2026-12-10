// =========================================================
// main.js: prepara la escena 3D y la mueve según el scroll.
//
// Todo programa de Three.js tiene 4 piezas:
//   1. Renderer: el "pintor" que dibuja en el <canvas>
//   2. Scene: el "escenario" donde ponemos objetos y luces
//   3. Camera: desde dónde miramos
//   4. Bucle: una función que se repite ~60 veces por segundo y vuelve a dibujar
// =========================================================
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { crearBotella } from './botella.js';

// Sabores (los mismos colores que DISEÑO.md)
const SABORES = [
  { nombre: 'Original', liquido: '#2b1206', acento: '#ff9a3d' },
  { nombre: 'Lima',     liquido: '#7fbf1e', acento: '#c6ff3d' },
  { nombre: 'Berry',    liquido: '#8e1240', acento: '#ff3d8b' },
];

// La etiqueta se dibuja con las tipografías de la página. Si dibujamos antes de que
// terminen de descargarse, el canvas usaría una letra genérica. Por eso esperamos
// (con un límite de 3 s, para no quedarnos colgados si no hay internet).
await Promise.race([
  Promise.all([document.fonts.load('700 190px Unbounded'), document.fonts.load('500 44px Inter')]),
  new Promise((listo) => setTimeout(listo, 3000)),
]);

// ---------- Interruptores de diagnóstico ----------
// Se activan agregando "?algo" al final de la dirección, por ejemplo:
//   .../kola-landing/?sinbrillo     o varios a la vez:   ?sin3d   ?sinaa&sinentorno
// Sirven para depurar POR ELIMINACIÓN: apagas una pieza a la vez y miras si el problema se va.
const diag = new URLSearchParams(location.search);

// ---------- 1. Renderer ----------
const canvas = document.getElementById('escena');
// Con "?sin3d" escondemos el lienzo entero: si el problema sigue, NO es del 3D.
if (diag.has('sin3d')) canvas.style.display = 'none';
// antialias suaviza los bordes "en escalera". Con "?sinaa" lo apagamos (sospechoso 5).
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !diag.has('sinaa') });
// En pantallas retina el pixelRatio es 2 o 3. Lo limitamos a 2:
// a 3 el celular dibuja más del doble de píxeles y se calienta, casi sin diferencia visible.
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
// Tone mapping: comprime las luces muy fuertes para que no se "quemen" en blanco,
// como hace una cámara de fotos. ACES es el estándar del cine.
renderer.toneMapping = THREE.ACESFilmicToneMapping;

// ---------- 2. Escena ----------
const escena = new THREE.Scene();
escena.background = new THREE.Color('#07070a');

// Reflejos de estudio: RoomEnvironment es una "habitación" con paneles de luz
// generada por código (no se descarga nada). El vidrio la refleja y por eso parece real.
const pmrem = new THREE.PMREMGenerator(renderer);
// Con "?sinentorno" no hay reflejos de estudio (sospechoso 6: se calcula con texturas especiales
// de "medio flotante" que algunos teléfonos manejan distinto).
if (!diag.has('sinentorno')) escena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

// Brillo de fondo: un plano detrás de las botellas con un degradado circular BLANCO.
// Lo teñimos con material.color, así cambiar de sabor es solo cambiar un color
// (y podemos hacerlo de a poco, en vez de redibujar la textura).
function crearBrillo() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(256, 256, 0, 256, 256, 256);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.33)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
const brillo = new THREE.Mesh(
  new THREE.PlaneGeometry(7, 7),
  new THREE.MeshBasicMaterial({ map: crearBrillo(), color: SABORES[0].acento, transparent: true, opacity: 0.45, depthWrite: false }),
);
brillo.position.z = -2.5;
escena.add(brillo);

// Luces: un brillo en el borde aparece cuando la luz llega "rozando". Por eso hay
// dos contraluces (atrás a la izquierda y atrás a la derecha): cada una dibuja
// una línea de luz en un costado. Más una luz suave de frente.
const contraluzIzq = new THREE.DirectionalLight('#ffffff', 2.4);
contraluzIzq.position.set(-3, 2, -3);
const contraluzDer = new THREE.DirectionalLight('#ffffff', 2.4);
contraluzDer.position.set(3, 2, -3);
const frente = new THREE.DirectionalLight('#ffffff', 0.6);
frente.position.set(2, 1, 4);
escena.add(contraluzIzq, contraluzDer, frente);

// ---------- 3. Cámara ----------
// Campo de visión chico (30°) = teleobjetivo: menos deformación, como en fotos de producto.
// La cámara un poco baja hace que la botella "suba" en la pantalla y deje lugar al título.
const camara = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
camara.position.set(0, -0.45, 7);

// ---------- Las botellas ----------
// "grupo" junta las tres botellas: inclinarlo hacia el mouse las inclina a todas.
const grupo = new THREE.Group();
escena.add(grupo);

// Más interruptores de diagnóstico (el objeto "diag" se creó arriba, junto al renderer)
if (diag.has('sinbrillo')) brillo.visible = false;                 // sospechoso 1: el degradado del fondo
if (diag.has('sintonos')) renderer.toneMapping = THREE.NoToneMapping; // sospechoso 2: el tone mapping
if (diag.has('res1')) renderer.setPixelRatio(1);                    // sospechoso 3: la resolución

const principal = crearBotella(SABORES[0]);
// Las dos de los costados solo aparecen en el último capítulo
const izquierda = crearBotella(SABORES[0]);
const derecha = crearBotella(SABORES[1]);
izquierda.botella.visible = derecha.botella.visible = false;
grupo.add(principal.botella, izquierda.botella, derecha.botella);
const botellas = [principal, izquierda, derecha];

// Sospechoso 4: el vidrio con transmisión (el material más exigente para la tarjeta gráfica).
// Con "?sinvidrio" lo cambiamos por un vidrio simple semitransparente.
if (diag.has('sinvidrio')) {
  grupo.traverse((pieza) => {
    if (pieza.material && pieza.material.transmission > 0) {
      pieza.material.transmission = 0;
      pieza.material.transparent = true;
      pieza.material.opacity = 0.25;
    }
  });
}

// ---------- Tamaño de pantalla ----------
let esCelular = false;
// Cuánto mide (en unidades 3D) lo que la cámara ve de alto a una distancia dada.
// Sale de la trigonometría del campo de visión: alto = 2 · distancia · tan(fov / 2).
const tanMitadFov = Math.tan(THREE.MathUtils.degToRad(30 / 2));
let altoVisible = 0;

// Medimos el LIENZO, no la ventana. El lienzo mide 100lvh (ver estilo.css): no cambia cuando
// Safari esconde o muestra sus barras al hacer scroll. Si usáramos window.innerHeight,
// la cámara se recalcularía a mitad del scroll y la botella daría un "saltito" de tamaño.
let anchoAnterior = 0;
let altoAnterior = 0;

function ajustarTamano() {
  const ancho = canvas.clientWidth;
  const alto = canvas.clientHeight;
  if (ancho === anchoAnterior && alto === altoAnterior) return; // nada cambió de verdad
  anchoAnterior = ancho;
  altoAnterior = alto;
  renderer.setSize(ancho, alto, false);
  camara.aspect = ancho / alto;
  // MISMA regla que el CSS (max-aspect-ratio: 4/5): si son distintas, el texto
  // y la botella se acomodan cada uno a su manera y se chocan (lo vimos en la tablet).
  esCelular = camara.aspect < 0.8;
  if (esCelular) {
    // Pantalla vertical: elegimos la distancia para que
    //  - la botella (≈2.2 de alto) ocupe ~56 % del alto de la pantalla, y
    //  - las 3 botellas del final (≈2.4 de ancho) quepan a lo ancho.
    // Nos quedamos con la MÁS lejana de las dos, para que se cumplan ambas.
    const porAlto = 2.2 / (0.56 * 2 * tanMitadFov);
    const porAncho = 2.4 / (2 * tanMitadFov * camara.aspect);
    camara.position.z = Math.max(porAlto, porAncho);
  } else {
    camara.position.z = 7;
  }
  altoVisible = 2 * camara.position.z * tanMitadFov;
  camara.updateProjectionMatrix();
}
window.addEventListener('resize', ajustarTamano);
ajustarTamano();

// =========================================================
// 4. La historia: el scroll manda
// =========================================================
const historia = document.getElementById('historia');
const portada = document.querySelector('.portada');
const capitulos = [...document.querySelectorAll('.capitulo')];
const puntos = [...document.querySelectorAll('.puntos li')];
const reducirMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Progreso de la historia: 0 cuando la sección llega arriba, 1 cuando terminó de pasar.
function progresoHistoria() {
  const caja = historia.getBoundingClientRect();
  const recorrido = caja.height - window.innerHeight; // cuánto se puede scrollear dentro
  return THREE.MathUtils.clamp(-caja.top / recorrido, 0, 1);
}

// Cambio de capítulo: el que sale sube y se desvanece; el nuevo entra 150 ms después (CSS).
let capituloActual = 0;
function irACapitulo(n) {
  if (n === capituloActual) return;
  const anterior = capitulos[capituloActual];
  anterior.classList.remove('activo');
  anterior.classList.add('saliendo');
  setTimeout(() => anterior.classList.remove('saliendo'), 200);
  capitulos[n].classList.add('activo');
  puntos.forEach((p, i) => p.classList.toggle('activo', i === n));

  // Sabor: los capítulos 0, 1 y 2 son los sabores; el 3 (final) se queda con Berry
  const sabor = SABORES[Math.min(n, 2)];
  principal.cambiarSabor(sabor);
  colorObjetivo.set(sabor.acento);
  document.documentElement.style.setProperty('--acento', sabor.acento);
  capituloActual = n;
}

// El mouse inclina un poco las botellas (como si las miraras desde otro ángulo)
const mouse = new THREE.Vector2();
window.addEventListener('pointermove', (e) => {
  mouse.x = (e.clientX / window.innerWidth) * 2 - 1;  // -1 (izquierda) a 1 (derecha)
  mouse.y = (e.clientY / window.innerHeight) * 2 - 1; // -1 (arriba) a 1 (abajo)
});

// Suavizado "exponencial": acerca un valor a su objetivo un porcentaje por segundo.
// Usar el tiempo (dt) hace que se vea igual en una pantalla de 60 Hz que en una de 120 Hz.
const suavizar = (actual, objetivo, rapidez, dt) => actual + (objetivo - actual) * (1 - Math.exp(-rapidez * dt));
// Curva de salida: arranca rápido y frena suave (la misma idea que el ease-out del CSS)
const salida = (x) => 1 - (1 - x) ** 3;

const colorObjetivo = new THREE.Color(SABORES[0].acento);

// ---------- Bucle de dibujo ----------
const reloj = new THREE.Timer();

function dibujar(ahora) {
  reloj.update(ahora);
  const dt = Math.min(reloj.getDelta(), 0.1); // segundos desde el cuadro anterior
  const t = reloj.getElapsed();

  const p = progresoHistoria();

  // El título de la portada se desvanece y sube un poco mientras bajas, en la primera
  // cuarta parte de pantalla de scroll. Así se va antes de pasar "por encima" de la botella.
  const salidaPortada = THREE.MathUtils.clamp(window.scrollY / (window.innerHeight * 0.25), 0, 1);
  portada.style.opacity = String(1 - salidaPortada);
  portada.style.transform = reducirMovimiento ? '' : `translateY(${-salidaPortada * 40}px)`;
  irACapitulo(Math.min(3, Math.floor(p * 4)));

  // Giro: una vuelta completa a lo largo de toda la historia. Cada capítulo cambia
  // de sabor cuando la botella está de costado, así el cambio de etiqueta casi no se nota.
  const giroObjetivo = reducirMovimiento ? 0 : p * Math.PI * 2 + Math.sin(t * 0.6) * 0.15;
  principal.botella.rotation.y = suavizar(principal.botella.rotation.y, giroObjetivo, 8, dt);

  // Final (último 25 %): las otras dos botellas entran desde los costados
  const f = reducirMovimiento ? (p >= 0.75 ? 1 : 0) : salida(THREE.MathUtils.clamp((p - 0.75) / 0.2, 0, 1));
  // Distancia entre centros. En vertical se achican (escala 0.8): 0.95 × 0.8 = 0.76,
  // un poco más que el ancho de una botella achicada (0.74 × 0.8 = 0.59), así no se enciman.
  const separacion = esCelular ? 0.95 : 1.0;
  izquierda.botella.visible = derecha.botella.visible = f > 0.001;
  izquierda.botella.position.x = THREE.MathUtils.lerp(-4, -separacion, f);
  derecha.botella.position.x = THREE.MathUtils.lerp(4, separacion, f);
  izquierda.botella.rotation.y = 0.35 + Math.sin(t * 0.6 + 1) * 0.1;
  derecha.botella.rotation.y = -0.35 + Math.sin(t * 0.6 + 2) * 0.1;

  // En computadora el texto está a la izquierda: al final corremos el grupo a la derecha
  // para que las tres botellas no lo tapen. En celular el texto va abajo: subimos el grupo.
  grupo.position.x = esCelular ? 0 : f * 0.9;
  // En vertical subimos la botella un 7.5 % del alto visible: deja la parte de abajo para el texto
  grupo.position.y = esCelular ? altoVisible * 0.075 : 0;
  grupo.scale.setScalar(1 - f * (esCelular ? 0.28 : 0.12));

  // Inclinación hacia el mouse (muy sutil: unos pocos grados)
  if (!reducirMovimiento) {
    grupo.rotation.x = suavizar(grupo.rotation.x, mouse.y * 0.1, 4, dt);
    grupo.rotation.z = suavizar(grupo.rotation.z, -mouse.x * 0.06, 4, dt);
  }

  // El brillo del fondo cambia de color en ~600 ms
  brillo.material.color.lerp(colorObjetivo, 1 - Math.exp(-6 * dt));

  botellas.forEach((b) => b.botella.visible && b.actualizar(dt));
  renderer.render(escena, camara);
}
// setAnimationLoop llama a dibujar() antes de cada cuadro de la pantalla (~60 por segundo)
renderer.setAnimationLoop(dibujar);
