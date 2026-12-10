// =========================================================
// botella.js: construye la botellita Kola por código.
//
// Idea clave: LatheGeometry funciona como el torno de un alfarero.
// Le damos la MITAD del contorno de la botella (una lista de puntos)
// y la gira 360° alrededor del eje vertical para formar el sólido.
// =========================================================
import * as THREE from 'three';

// ---------- 1. El contorno (la silueta) ----------
// Cada punto es (radio, altura). El radio es la distancia al eje central.
// La altura va de 0 (base) a ~2 (boca). Es un diseño propio: cuerpo casi recto,
// hombro marcado y cuello largo. No copia la forma de ninguna marca.
const CONTORNO = [
  [0.00, 0.00],  // centro de la base
  [0.30, 0.00],  // borde de la base
  [0.355, 0.03], // talón redondeado
  [0.37, 0.12],
  [0.37, 0.55],  // cuerpo: aquí va la etiqueta
  [0.365, 0.98],
  [0.35, 1.08],  // empieza el hombro
  [0.29, 1.22],
  [0.20, 1.35],
  [0.145, 1.47], // fin del hombro
  [0.13, 1.62],  // cuello largo
  [0.13, 1.84],
  [0.155, 1.87], // anillo de la boca (donde muerde la tapa)
  [0.16, 1.92],
  [0.14, 1.95],
];

// Suaviza el contorno: SplineCurve pasa una curva suave por los puntos
// y getPoints(120) devuelve 120 puntos intermedios. Más puntos = más liso.
function contornoSuave() {
  const curva = new THREE.SplineCurve(CONTORNO.map(([r, y]) => new THREE.Vector2(r, y)));
  return curva.getPoints(120);
}

// ---------- 2. Texturas hechas con código ----------

// Gotas de condensación como NORMAL MAP.
// Un normal map no agrega geometría: le dice a la luz hacia dónde "mira" cada píxel.
// Pintamos cada gota como una mini cúpula; el color de cada píxel guarda su inclinación:
//   rojo = inclinación izquierda/derecha, verde = arriba/abajo, azul = hacia afuera.
// El color "neutro" (128, 128, 255) significa "plano".
function crearGotas(tamano = 512, cantidad = 420) {
  const datos = new Uint8ClampedArray(tamano * tamano * 4);
  for (let i = 0; i < datos.length; i += 4) {
    datos[i] = 128; datos[i + 1] = 128; datos[i + 2] = 255; datos[i + 3] = 255;
  }
  for (let g = 0; g < cantidad; g++) {
    // Muchas gotas chicas y pocas grandes, como en una botella real recién sacada del refri
    const r = 1.5 + Math.random() ** 3 * 9;
    const cx = Math.random() * tamano;
    const cy = Math.random() * tamano;
    for (let y = -r; y <= r; y++) {
      for (let x = -r; x <= r; x++) {
        const nx = x / r;
        const ny = y / r;
        const d = nx * nx + ny * ny;
        if (d > 1) continue; // fuera del círculo
        const nz = Math.sqrt(1 - d);
        // "% tamano" hace que la textura sea repetible sin cortes en los bordes
        const px = ((Math.round(cx + x) % tamano) + tamano) % tamano;
        const py = ((Math.round(cy + y) % tamano) + tamano) % tamano;
        const k = (py * tamano + px) * 4;
        datos[k] = (nx * 0.5 + 0.5) * 255;
        datos[k + 1] = (-ny * 0.5 + 0.5) * 255;
        datos[k + 2] = nz * 255;
      }
    }
  }
  const tex = new THREE.DataTexture(datos, tamano, tamano);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.needsUpdate = true;
  return tex;
}
// Para que las gotas sean REDONDAS, cada repetición de la textura debe medir lo mismo
// de ancho que de alto sobre la superficie:
//  - Vidrio: rodea ~2.3 de circunferencia y su perfil mide ~2.4 de largo → 3 × 3 repeticiones.
//  - Etiqueta: misma circunferencia, pero solo 0.5 de alto → 3 a lo ancho y 0.5 / (2.35 / 3) ≈ 0.64 a lo alto.
// clone() reutiliza la misma imagen: solo cambia cómo se repite (no gasta memoria extra).
const GOTAS = crearGotas();
const GOTAS_ETIQUETA = GOTAS.clone();
GOTAS_ETIQUETA.repeat.set(3, 0.64);

// La etiqueta: un <canvas> de 2D que dibujamos con texto y formas,
// y que después Three.js "envuelve" alrededor del cuerpo.
// Dibujamos el logo 2 veces (adelante y atrás) para que siempre se vea uno.
function crearEtiqueta(sabor) {
  const c = document.createElement('canvas');
  c.width = 2048;
  c.height = 440; // proporción ≈ circunferencia / alto de la banda
  const ctx = c.getContext('2d');

  ctx.fillStyle = sabor.acento;
  ctx.fillRect(0, 0, c.width, c.height);

  for (const centro of [512, 1536]) {
    // Líneas finas arriba y abajo: detalle "de imprenta"
    ctx.fillStyle = '#07070a';
    ctx.fillRect(centro - 420, 42, 840, 6);
    ctx.fillRect(centro - 420, c.height - 48, 840, 6);

    // Logo
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.font = '700 190px Unbounded';
    ctx.fillText('Kola', centro, 270);

    // Sabor y contenido
    ctx.font = '500 44px Inter';
    ctx.letterSpacing = '12px';
    ctx.fillText(sabor.nombre.toUpperCase(), centro, 350);
    ctx.font = '500 30px Inter';
    ctx.letterSpacing = '4px';
    ctx.fillText('250 ml', centro, 120);
    ctx.letterSpacing = '0px';
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  // El cilindro empieza su textura (u = 0) justo de frente a la cámara.
  // Corremos un cuarto para que el centro del logo (u = 0.25) quede ahí.
  tex.offset.x = 0.25;
  tex.anisotropy = 8; // nitidez cuando la etiqueta se ve de costado
  return tex;
}

// ---------- 3. Materiales ----------

// Vidrio físico. Las propiedades que hacen que parezca vidrio:
//  - transmission: 1   → deja pasar la luz (transparente de verdad, no solo opacidad)
//  - thickness         → grosor simulado: dobla lo que se ve detrás (refracción)
//  - ior: 1.5          → índice de refracción del vidrio real
//  - roughness baja    → superficie lisa: reflejos nítidos
//  - clearcoat         → una capa de "barniz" extra que da brillo de producto
function materialVidrio() {
  return new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0,
    roughness: 0.04,
    transmission: 1,
    thickness: 0.35,
    ior: 1.5,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.25, // reflejos del estudio (bajados de 1.6: en pantallas OLED como la del iPhone se veían quemados)
    // Tinte del vidrio: la luz que lo atraviesa se tiñe apenas de verde agua,
    // como el vidrio real de botella. Así el cuello vacío se lee como vidrio y no como hueco negro.
    attenuationColor: new THREE.Color('#bfe8dc'),
    attenuationDistance: 1.2,
    // Gotas: deforman los reflejos del barniz y la refracción
    normalMap: GOTAS,
    normalScale: new THREE.Vector2(0.35, 0.35),
    clearcoatNormalMap: GOTAS,
    clearcoatNormalScale: new THREE.Vector2(0.6, 0.6),
  });
}

// El líquido NO es transparente a propósito: Three.js dibuja los objetos
// transparentes viendo solo lo opaco que hay detrás. Si el líquido también fuera
// transparente, el vidrio no lo "vería". Así, el vidrio lo refracta bien.
function materialLiquido(color) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.25,
    metalness: 0,
    // envMapIntensity bajo: el líquido refleja poco el "estudio", así se ve
    // profundo y oscuro (los reflejos brillantes los pone el vidrio de afuera).
    envMapIntensity: 0.35,
    sheen: 0.25,              // un brillo suave en los bordes, como líquido con luz detrás
    sheenColor: new THREE.Color(color).offsetHSL(0, 0, 0.2),
    // Brillo propio muy leve: imita la luz de contraluz que atraviesa el líquido
    emissive: new THREE.Color(color),
    emissiveIntensity: 0.18,
  });
}

// ---------- 4. Piezas ----------

function crearVidrio(puntos) {
  // 64 segmentos alrededor: suficiente para que no se vean "caras" en la curva
  const geo = new THREE.LatheGeometry(puntos, 64);
  return new THREE.Mesh(geo, materialVidrio());
}

// El líquido es el mismo contorno pero más angosto (las paredes del vidrio
// tienen grosor) y cortado a la altura del llenado.
function crearLiquido(puntos, color, nivel = 1.72) {
  const pared = 0.9; // 90 % del radio del vidrio
  const interior = puntos
    .filter((p) => p.y > 0.04 && p.y < nivel)
    .map((p) => new THREE.Vector2(p.x * pared, p.y));
  // Cerramos la forma: centro abajo y centro arriba (la superficie del líquido)
  interior.unshift(new THREE.Vector2(0, 0.04));
  interior.push(new THREE.Vector2(interior[interior.length - 1].x, nivel), new THREE.Vector2(0, nivel));
  const geo = new THREE.LatheGeometry(interior, 64);
  return new THREE.Mesh(geo, materialLiquido(color));
}

// La etiqueta es un cilindro sin tapas (openEnded), apenas más ancho que el vidrio.
// Tiene "barniz" con gotas para que también se vea mojada.
function crearBandaEtiqueta(sabor) {
  const geo = new THREE.CylinderGeometry(0.374, 0.374, 0.5, 96, 1, true);
  const mat = new THREE.MeshPhysicalMaterial({
    map: crearEtiqueta(sabor),
    roughness: 0.5,
    clearcoat: 1,
    clearcoatRoughness: 0.1,
    clearcoatNormalMap: GOTAS_ETIQUETA,
    clearcoatNormalScale: new THREE.Vector2(0.5, 0.5),
  });
  const banda = new THREE.Mesh(geo, mat);
  banda.position.y = 0.55;
  return banda;
}

// Tapa corona: un cilindro de pocos lados (21) imita los "dientes" de la chapa
function crearTapa(color) {
  const grupo = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color, metalness: 0.85, roughness: 0.3 });
  const falda = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.185, 0.07, 21), metal);
  const techo = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.175, 0.02, 48), metal);
  falda.position.y = 1.93;
  techo.position.y = 1.975;
  grupo.add(falda, techo);
  return grupo;
}

// Burbujas: pequeñas esferas pegadas a la pared interior que suben.
// InstancedMesh dibuja las 40 en UNA sola llamada a la tarjeta gráfica (mucho más rápido
// que 40 objetos separados). Son opacas por la misma razón que el líquido.
function crearBurbujas(puntos, cantidad = 40) {
  const geo = new THREE.SphereGeometry(0.012, 8, 6);
  const mat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.1, emissive: '#ffffff', emissiveIntensity: 0.25 });
  const malla = new THREE.InstancedMesh(geo, mat, cantidad);
  // Radio interior según la altura (usamos los puntos del contorno)
  const radioEn = (y) => {
    const p = puntos.find((q) => q.y >= y) || puntos[puntos.length - 1];
    return p.x * 0.93;
  };
  const datos = Array.from({ length: cantidad }, () => ({
    angulo: Math.random() * Math.PI * 2,
    y: 0.1 + Math.random() * 1.5,
    velocidad: 0.08 + Math.random() * 0.15,
    escala: 0.5 + Math.random(),
  }));
  const m = new THREE.Matrix4();
  const pos = new THREE.Vector3();
  const rot = new THREE.Quaternion();
  const esc = new THREE.Vector3();

  function actualizar(dt) {
    datos.forEach((b, i) => {
      b.y += b.velocidad * dt;
      if (b.y > 1.68) b.y = 0.1; // al llegar arriba, vuelve a empezar abajo
      const r = radioEn(b.y);
      pos.set(Math.sin(b.angulo) * r, b.y, Math.cos(b.angulo) * r);
      esc.setScalar(b.escala);
      malla.setMatrixAt(i, m.compose(pos, rot, esc));
    });
    malla.instanceMatrix.needsUpdate = true;
  }
  actualizar(0);
  return { malla, actualizar };
}

// ---------- 5. La botella completa ----------
// Devuelve un Group (un "contenedor" de piezas que se mueven juntas)
// y funciones para cambiar de sabor y animar las burbujas.
export function crearBotella(sabor) {
  const puntos = contornoSuave();
  const botella = new THREE.Group();

  const liquido = crearLiquido(puntos, sabor.liquido);
  const vidrio = crearVidrio(puntos);
  const etiqueta = crearBandaEtiqueta(sabor);
  const tapa = crearTapa(sabor.acento);
  const burbujas = crearBurbujas(puntos);

  botella.add(liquido, burbujas.malla, vidrio, etiqueta, tapa);

  // Centramos la botella: mide ~2 de alto, así que la bajamos 1
  botella.position.y = -1;

  // Guardamos las etiquetas ya dibujadas para no redibujarlas en cada cambio
  const etiquetas = new Map([[sabor.nombre, etiqueta.material.map]]);

  function cambiarSabor(nuevo) {
    liquido.material.color.set(nuevo.liquido);
    liquido.material.emissive.set(nuevo.liquido);
    liquido.material.sheenColor.set(nuevo.liquido).offsetHSL(0, 0, 0.2);
    tapa.children.forEach((pieza) => pieza.material.color.set(nuevo.acento));
    if (!etiquetas.has(nuevo.nombre)) etiquetas.set(nuevo.nombre, crearEtiqueta(nuevo));
    etiqueta.material.map = etiquetas.get(nuevo.nombre);
  }

  return { botella, cambiarSabor, actualizar: burbujas.actualizar };
}
