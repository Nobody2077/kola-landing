# Kola · Landing de producto 3D con scroll

**[Ver la demo en vivo](https://nobody2077.github.io/kola-landing/)**

Demo 1 del portafolio web. Es una página de una bebida inventada (Kola) donde una botellita de vidrio en 3D
gira y cambia de sabor mientras haces scroll.

- **Tecnología:** HTML + CSS + JavaScript sin frameworks. **Three.js** para el 3D, cargado desde un CDN, así que
  no hay que instalar nada.
- **Reglas de diseño:** [DISEÑO.md](DISEÑO.md).

## Cómo verla en tu PC

Los módulos de JavaScript no funcionan si abres el `index.html` con doble clic: el navegador los bloquea por
seguridad cuando la dirección empieza con `file://`. Hace falta un servidor local:

```bash
cd kola-landing
npx serve .
```

Después abre la dirección que te muestra (por ejemplo http://localhost:3000).

Otra opción: en VS Code, instala la extensión **Live Server** y haz clic derecho en `index.html` → *Open with
Live Server*.

## Archivos

```
kola-landing/
├── index.html        estructura de la página
├── css/estilo.css    colores, tipografía y diseño
├── js/main.js        escena 3D: cámara, luces y bucle de dibujo
├── js/botella.js     construye la botella, el líquido y la tapa
├── DISEÑO.md         reglas de diseño
└── README.md         este archivo
```

## DÓNDE NOS QUEDAMOS

- [x] Paso 1: carpeta + DISEÑO.md
- [x] Paso 2: botella retro de vidrio con líquido, tapa y luz de contorno
- [x] Paso 3: gotas de condensación (normal map), etiqueta por sabor, burbujas y brillo del líquido
- [x] Paso 4: scroll con sección sticky, 4 capítulos, textos, puntos e inclinación con el mouse
- [x] Paso 5: final con las 3 botellas + botón (revisado en 1440×900 y 390×844, consola sin errores)
- [ ] Paso 6: revisión en computadora y celular → GitHub Pages
