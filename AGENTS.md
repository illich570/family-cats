<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Proyecto: Gatos en Casa · Scroll Experience

Guía para futuras sesiones de Claude Code en este proyecto.

## Qué es

Página one-page con **scroll-driven animations** sobre la temática de gatos. Estado actual: **MVP**.
Dos secciones:
1. **Apertura (`VideoScrollSection`)** — un video se fija en pantalla (`pin`) y el scroll controla su `currentTime` (scrub de fotogramas). Encima, textos con scroll-reveal sincronizados al progreso.
2. **Presentación de los gatos (`CatsSection`)** — título + grid de tarjetas (placeholders) con reveal escalonado al entrar en viewport.

## Stack

- **Next.js** (App Router) + **TypeScript**
- **Tailwind CSS v4** — configuración en CSS (`app/globals.css` con `@import "tailwindcss"` y `@theme`), **no hay `tailwind.config`**.
- **GSAP** + **ScrollTrigger** + **`@gsap/react`** (`useGSAP`).
- Tema oscuro por defecto.

## Estructura

```
app/
  layout.tsx        # root layout, fuentes Geist, metadata
  page.tsx          # ensambla las secciones
  globals.css       # Tailwind v4 + tema (oscuro)
components/
  VideoScrollSection.tsx
  CatsSection.tsx
public/
  cats-home.mp4              # video usado (all-intra, ver abajo)
  cats-home-original.mp4     # backup local del video original (NO se commitea)
```

## Comandos

```bash
npm run dev       # desarrollo (http://localhost:3000)
npm run build     # build de producción
npm run lint      # ESLint
npx tsc --noEmit  # typecheck
```

## Convenciones y aprendizajes clave

- **Patrón GSAP:** usar `useGSAP(() => {...}, { scope: ref })` para que el cleanup revierta animaciones y mate los ScrollTrigger automáticamente. Registrar plugins una vez por módulo: `gsap.registerPlugin(ScrollTrigger, useGSAP)`.
- **Evitar FOUC (flash al recargar):** los elementos animados arrancan ocultos por CSS (`invisible opacity-0`) y GSAP los revela con `autoAlpha`. Usar siempre `fromTo` con estado inicial explícito (no `from`) para que el estado inicial del CSS coincida con el de GSAP. Si agregas nuevos elementos animados, repite este patrón.
- **Scrub de video fluido:** el video DEBE estar codificado **all-intra** (un keyframe por frame). Si lo reemplazas, re-encodea:
  ```bash
  ffmpeg -y -i original.mp4 -an -vcodec libx264 -pix_fmt yuv420p \
    -x264-params "keyint=1:scenecut=0" -crf 20 -movflags +faststart public/cats-home.mp4
  ```
  Sin esto, el scroll se ve "a saltos" porque el navegador decodifica desde el keyframe anterior.
- El scrub se hace animando un objeto proxy `{ time }` y volcándolo a `video.currentTime` en `onUpdate`, sólo si `video.readyState >= 2`.
- La timeline del video se crea recién tras `loadedmetadata` (se necesita `video.duration`); luego `ScrollTrigger.refresh()`.

## Pendientes / siguientes pasos

- Reemplazar las fotos placeholder de los gatos: rellenar el campo `image` del array `cats` en `CatsSection.tsx` (archivos en `public/cats/`).
- Posible conflicto menor: las `.cat-card` tienen `transition-transform` para el hover, pero GSAP escribe `transform` inline; si el hover deja de levantar, usar `scale`/`box-shadow` o `clearProps: "transform"` al terminar el reveal.
- Más secciones de scroll-driven animation conforme crezca más allá del MVP.
