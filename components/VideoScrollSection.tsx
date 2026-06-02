"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Sección de apertura: el video se fija en pantalla (pin) y el scroll
 * controla su `currentTime`, avanzando los fotogramas como un "scrub".
 * Encima aparecen textos con reveal sincronizados al progreso del scroll.
 *
 * El archivo de video debe colocarse en `public/cats-home.mp4`.
 */
export default function VideoScrollSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useGSAP(
    () => {
      const video = videoRef.current;
      const section = sectionRef.current;
      if (!video || !section) return;

      // Construye la animación una vez que conocemos la duración del video.
      const setup = () => {
        const duration = video.duration;
        if (!duration || Number.isNaN(duration)) return;

        // Objeto proxy: GSAP anima este valor y nosotros lo trasladamos a currentTime.
        const playhead = { time: 0 };

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "+=300%", // 3 pantallas de scroll para recorrer el video
            scrub: 1,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        // Scrub del video a lo largo de toda la timeline.
        tl.fromTo(
          playhead,
          { time: 0 },
          {
            time: duration,
            duration: 1,
            onUpdate: () => {
              // Evita seeks mientras un seek previo sigue en curso.
              if (video.readyState >= 2) video.currentTime = playhead.time;
            },
          },
          0,
        );

        // Textos overlay con reveal/exit en distintos tramos del progreso (0 → 1).
        const reveals = gsap.utils.toArray<HTMLElement>(".video-reveal");
        reveals.forEach((el, i) => {
          const start = 0.08 + i * 0.3;
          tl.fromTo(
            el,
            { autoAlpha: 0, y: 60 },
            { autoAlpha: 1, y: 0, duration: 0.12 },
            start,
          ).to(el, { autoAlpha: 0, y: -60, duration: 0.12 }, start + 0.18);
        });

        ScrollTrigger.refresh();
      };

      if (video.readyState >= 1) {
        setup();
      } else {
        video.addEventListener("loadedmetadata", setup, { once: true });
      }
    },
    { scope: sectionRef },
  );

  return (
    <section ref={sectionRef} className="relative h-screen w-full overflow-hidden">
      <video
        ref={videoRef}
        className="absolute inset-0 h-full w-full object-cover"
        src="/cats-home.mp4"
        muted
        playsInline
        preload="auto"
        // Sin autoplay/loop: el scroll es quien controla la reproducción.
      />

      {/* Capa oscura para legibilidad del texto */}
      <div className="absolute inset-0 bg-black/30" />

      {/* Textos con scroll-reveal */}
      <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
        <p className="video-reveal invisible absolute max-w-3xl text-4xl font-bold tracking-tight text-white opacity-0 drop-shadow-lg sm:text-6xl">
          Bienvenido al hogar de los gatos
        </p>
        <p className="video-reveal invisible absolute max-w-2xl text-3xl font-semibold text-white opacity-0 drop-shadow-lg sm:text-5xl">
          Un rincón cálido donde cada día es una siesta perfecta
        </p>
        <p className="video-reveal invisible absolute max-w-2xl text-3xl font-semibold text-white opacity-0 drop-shadow-lg sm:text-5xl">
          Sigue bajando… es hora de conocerlos
        </p>
      </div>

      {/* Indicador de scroll (solo decorativo) */}
      <div className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2 text-sm uppercase tracking-widest text-white/70">
        Scroll ↓
      </div>
    </section>
  );
}
