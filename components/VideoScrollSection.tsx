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

        // Centros (en progreso 0→1) donde cada texto queda 100% visible.
        // El scroll se "imanta" (snap) a estos puntos: una parada por texto.
        const centers = [0.2, 0.5, 0.8];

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
            // Scroll snapping: tras soltar, salta al punto más cercano.
            // 0 = inicio, cada center = un texto visible, 1 = libera a la sección siguiente.
            snap: {
              snapTo: [0, ...centers, 1],
              duration: { min: 0.4, max: 0.9 },
              delay: 0.3,
              ease: "power1.inOut",
            },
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

        // Textos overlay sincronizados con los centros de snap.
        // Cada texto: entra antes del center, se mantiene visible EN el center
        // (donde para el snap) y sale después. Plateau visible de center±0.04.
        const reveals = gsap.utils.toArray<HTMLElement>(".video-reveal");
        const enterDur = 0.08;
        const exitDur = 0.08;
        reveals.forEach((el, i) => {
          const c = centers[i];
          tl.fromTo(
            el,
            { autoAlpha: 0, y: 60 },
            { autoAlpha: 1, y: 0, duration: enterDur },
            c - 0.12, // entra y queda 100% visible en c - 0.04
          ).to(el, { autoAlpha: 0, y: -60, duration: exitDur }, c + 0.04);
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
