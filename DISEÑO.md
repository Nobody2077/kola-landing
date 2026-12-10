# Kola · Reglas de diseño

Este archivo es el "criterio" de la página. Antes de agregar algo, se revisa aquí.
Si una decisión no está escrita, se decide, se prueba y se anota.

## La idea en una frase

**El scroll cuenta una sola historia:** una botellita de vidrio en el centro que gira y cambia de sabor
mientras bajas, y al final aparecen las tres juntas.

## Marca (inventada)

- **Nombre:** Kola. Siempre así: K mayúscula y el resto en minúsculas.
- **Tono:** corto, fresco y con energía. Frases de 3 a 7 palabras. Nada de "la mejor bebida del mundo".
- **Producto:** botellita retro de vidrio de 250 ml, con silueta propia. **No** usa la forma ni las estrías de
  ninguna marca real.

## Sabores

| Sabor | Líquido | Acento (UI y brillo) | Frase |
|---|---|---|---|
| Kola Original | `#2B1206` caramelo muy oscuro | `#FF9A3D` ámbar | El clásico, sin vueltas. |
| Kola Lima | `#7FBF1E` verde lima | `#C6FF3D` lima eléctrico | Ácida. Helada. Directa. |
| Kola Berry | `#8E1240` frutos rojos | `#FF3D8B` fucsia | Dulce con carácter. |

El color de acento de cada sabor se usa en un solo lugar a la vez: el brillo del fondo, un detalle del texto
o el punto activo. **Nunca** se pone todo de color.

## Paleta base

| Uso | Color |
|---|---|
| Fondo | `#07070A` (casi negro, un toque azul) |
| Superficie (tarjetas, botones) | `#121218` |
| Borde sutil | `rgba(255,255,255,0.08)` |
| Texto principal | `#F4F1EA` (blanco cálido, no blanco puro) |
| Texto secundario | `#9A978F` |

**Por qué:** el blanco puro sobre negro puro cansa la vista y se ve barato. Un negro con algo de azul y un
blanco algo cálido se ven "de estudio".

## Tipografía

- **Títulos:** *Unbounded* (Google Fonts, licencia OFL), peso 700, letras un poco juntas (`letter-spacing: -0.02em`).
- **Texto:** *Inter* (Google Fonts, licencia OFL), peso 400 y 500.
- **Escala:** 14 · 16 · 20 · 28 · 44 · 72 px. Los títulos grandes usan `clamp()` para achicarse en el celular.
- **Máximo 2 tipografías.** Una tercera ya se ve desordenada.

## Espaciado

Escala de 8 px: **4 · 8 · 16 · 24 · 32 · 48 · 64 · 96 · 128**. No se usan otros valores
(nada de `margin: 13px`).

**Regla:** las cosas relacionadas van juntas (8–16) y los bloques distintos van lejos (64–128). El espacio
vacío es parte del diseño: una página "premium" respira.

## Movimiento (principios de Emil Kowalski y de la buena animación de interfaz)

1. **Corto:** de 150 a 300 ms en la interfaz. Hasta 600 ms en cambios grandes, como el color del fondo.
2. **Curva ease-out** (`cubic-bezier(0.22, 1, 0.36, 1)`): arranca rápido y frena suave, como algo real.
   **Nunca `linear`** en la interfaz.
3. **Solo se anima `transform` y `opacity`.** Animar `width`, `top` o `margin` traba el celular.
4. **Los textos que salen** suben 20 px y se desvanecen; **el nuevo entra 150 ms después**. Nunca se ven dos
   textos encima.
5. **El scroll manda:** la botella gira según cuánto bajaste, no con un temporizador. Si el usuario para,
   la botella para.
6. **Respetar "reducir movimiento"** (`prefers-reduced-motion`): la botella no gira y los textos solo se
   desvanecen.

## 3D

- **Una sola botella protagonista**, siempre centrada.
- **Luz:** reflejos de estudio (entorno), más **una luz fuerte detrás** para que el contorno del vidrio brille
  sobre el fondo oscuro.
- **Vidrio** físico (transmisión, grosor y refracción) con **gotas de condensación** mediante un *normal map*.
- **Liviano:** sin modelos descargados. La botella se construye por código (`LatheGeometry`).
- **Celular primero:** si el celular va lento, se baja la resolución antes de quitar efectos.

## Pantallas: celular, tablet y computadora

- **El diseño se elige por la FORMA de la pantalla, no por su ancho:** vertical (`ancho / alto < 0.8`) →
  botella arriba y texto abajo; horizontal → texto a la izquierda y botella al centro.
- **CSS y JavaScript usan la misma regla** (`@media (max-aspect-ratio: 4/5)` y `aspect < 0.8`). Si cada uno
  decide distinto, el texto termina encima de la botella. *Lección aprendida en la tablet (711 px CSS de ancho,
  justo encima del antiguo corte de 700 px).*
- **Los textos crecen con la pantalla** usando `clamp(mínimo, vmin, máximo)`. `vmin` = 1 % del lado más corto:
  crece igual en vertical que en horizontal.
- **La cámara se calcula, no se adivina:** en vertical, la distancia hace que la botella ocupe ~56 % del alto y
  que las 3 del final quepan a lo ancho.

## Revisión (cada paso)

- Captura en computadora (1440×900), tablet vertical (711×1018), tablet horizontal (1138×610) y
  celular (390×844). **Y en un dispositivo real** antes de dar algo por terminado.
- ¿Se lee el texto sobre la botella? ¿El contraste es suficiente?
- ¿Va fluido? ¿Hay errores en la consola?
- ¿Algo se ve "genérico"? Si es así, ¿qué regla de este archivo falta?
