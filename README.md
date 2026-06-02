# Gatos en Casa · Scroll Experience

Página con scroll-driven animations (Next.js App Router + TypeScript + Tailwind v4 + GSAP/ScrollTrigger).

## Estructura actual

- `components/VideoScrollSection.tsx` — sección de apertura. El video se **fija (pin)** en pantalla y el scroll controla su `currentTime` (scrub de fotogramas). Encima aparecen textos con reveal sincronizados al progreso.
- `components/CatsSection.tsx` — "Presentación de los gatos": título + grid de tarjetas (placeholders) con reveal escalonado al entrar en viewport.

## Falta agregar (tú)

1. **Video:** coloca tu archivo en `public/cats-home.mp4`.
   - Recomendado: video corto (~5–15 s), `muted`, optimizado para web.
   - Para que el scrub sea fluido, re-encodea con **keyframes frecuentes**:
     ```bash
     ffmpeg -i original.mp4 -g 15 -movflags +faststart -an public/cats-home.mp4
     ```
     (`-g 15` ≈ un keyframe cada 15 frames → seeks más suaves; `-an` quita audio.)
2. **Fotos de los gatos:** edita el array `cats` en `CatsSection.tsx` y rellena el campo
   `image` (ej. `/cats/luna.jpg`, archivos en `public/cats/`). Si `image` está vacío se muestra un emoji placeholder.

## Desarrollo

```bash
npm run dev
```

Abre http://localhost:3000.
