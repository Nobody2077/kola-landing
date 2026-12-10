# Kola · Landing de producto 3D con scroll

**[Ver la demo en vivo →](https://nobody2077.github.io/kola-landing/)**

Landing page inmersiva de una bebida inventada (Kola). Una botellita de vidrio en 3D tiempo real gira y cambia de
sabor mientras haces scroll; al final aparecen los tres sabores juntos.

![Final: las tres botellas de Kola con el llamado a la acción](docs/capturas/pc_4final.jpg)

## Responsive: computadora, tablet y celular

El diseño se acomoda según la **forma** de la pantalla. En horizontal, el texto va a la izquierda y la botella al
centro. En vertical, la botella va arriba y el texto abajo, con tamaños que crecen con la pantalla. Se probó en
navegadores de escritorio, en una tablet Android y en un iPhone 13.

![La misma página en computadora, tablet y celular](docs/capturas/responsive.jpg)

## El recorrido

| Portada | 01 · Original |
|---|---|
| ![Portada](docs/capturas/pc_0portada.jpg) | ![Original](docs/capturas/pc_1original.jpg) |

| 02 · Lima | 03 · Berry |
|---|---|
| ![Lima](docs/capturas/pc_2lima.jpg) | ![Berry](docs/capturas/pc_3berry.jpg) |

## Qué tiene

- **Botella hecha con código**, sin modelos descargados. Su silueta es un perfil de puntos que `LatheGeometry`
  gira 360°.
- **Vidrio físico:** transmisión, refracción, grosor, tinte y barniz, con reflejos de estudio.
- **Gotas de condensación** como *normal map* generado por código, también sobre la etiqueta.
- **Etiqueta por sabor** dibujada en un `<canvas>`, más burbujas con `InstancedMesh`.
- **Scrollytelling:** sección *sticky* de 400vh dividida en 4 capítulos. El progreso del scroll (de 0 a 1) controla
  el giro, el sabor, el color del fondo y la entrada de las otras dos botellas.
- **Animaciones de interfaz** cortas, con curva ease-out, animando solo `transform` y `opacity`.
- **Respeta "reducir movimiento"** del sistema.
- **Inclinación hacia el mouse** en computadora.
- **Pensada para celulares:**
  - el lienzo usa `lvh` y los textos `svh`, así la botella no salta cuando Safari esconde sus barras;
  - la resolución se limita a 2×.

Las reglas visuales (paleta, tipografía, espaciado y movimiento) están en [DISEÑO.md](DISEÑO.md).

## Tecnología

HTML, CSS y JavaScript **sin frameworks ni compilación**. Three.js 0.187 se carga desde un CDN con un *import
map*. Publicada con GitHub Pages.

## Cómo verla en tu PC

Los módulos de JavaScript no funcionan si abres el `index.html` con doble clic: el navegador los bloquea por
seguridad cuando la dirección empieza con `file://`. Hace falta un servidor local:

```bash
cd kola-landing
npx serve .
```

O en VS Code, con la extensión **Live Server**: clic derecho en `index.html` → *Open with Live Server*.

### Modo diagnóstico

Si agregas parámetros a la dirección, puedes apagar piezas para depurar en un dispositivo:

| Parámetro | Qué apaga |
|---|---|
| `?sin3d` | todo el lienzo 3D |
| `?sinbrillo` | el degradado de fondo |
| `?sinvidrio` | el vidrio con transmisión |
| `?sinentorno` | los reflejos de estudio |
| `?sintonos` | el tone mapping |
| `?sinaa` | el antialias |
| `?res1` | baja la resolución a 1× |

Por ejemplo: `https://nobody2077.github.io/kola-landing/?sin3d`.

## Archivos

```
kola-landing/
├── index.html        estructura de la página
├── css/estilo.css    colores, tipografía, responsive y transiciones
├── js/main.js        escena 3D, cámara, luces y coreografía del scroll
├── js/botella.js     botella, líquido, etiqueta, gotas y burbujas
├── docs/capturas/    capturas del README
└── DISEÑO.md         reglas de diseño
```

## Estado

- [x] Botella, materiales, gotas, etiqueta y burbujas
- [x] Scroll con capítulos y final de las tres botellas
- [x] Responsive: computadora, tablet y celular, revisado en dispositivos reales
- [x] Publicada en GitHub Pages
- [ ] Granulado del fondo que solo aparece en un iPhone 13: queda en investigación con el modo diagnóstico

*Kola es una marca inventada para esta demo de diseño web.*
