"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type Cat = {
  name: string;
  description: string;
  /** Reemplaza por la ruta real, ej. "/cats/michi.jpg" */
  image?: string;
  emoji: string;
};

const cats: Cat[] = [
  {
    name: "Michi",
    description:
      "El veterano del hogar. Experto en encontrar el rayo de sol perfecto y supervisar todo desde lo alto del sofá.",
    emoji: "🐈",
  },
  {
    name: "Luna",
    description:
      "Curiosa e incansable. Si algo se mueve, Luna lo persigue; si algo brilla, Luna lo investiga.",
    emoji: "🐈‍⬛",
  },
  {
    name: "Simba",
    description:
      "El más mimoso de todos. Ronronea apenas te sientas y considera tu regazo su territorio oficial.",
    emoji: "🐱",
  },
];

export default function CatsSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      // Título: reveal al entrar en viewport.
      gsap.fromTo(
        ".cats-title",
        { autoAlpha: 0, y: 50 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".cats-title",
            start: "top 80%",
          },
        },
      );

      // Tarjetas: reveal escalonado.
      gsap.fromTo(
        ".cat-card",
        { autoAlpha: 0, y: 80 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.8,
          ease: "power3.out",
          stagger: 0.18,
          scrollTrigger: {
            trigger: ".cats-grid",
            start: "top 75%",
          },
        },
      );
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      className="relative z-10 min-h-screen w-full bg-background px-6 py-28"
    >
      <h2 className="cats-title invisible mx-auto mb-20 max-w-4xl text-center text-4xl font-bold tracking-tight opacity-0 sm:text-6xl">
        Presentación de los gatos
      </h2>

      <div className="cats-grid mx-auto grid max-w-6xl gap-10 sm:grid-cols-2 lg:grid-cols-3">
        {cats.map((cat) => (
          <article
            key={cat.name}
            className="cat-card invisible group overflow-hidden rounded-2xl border border-white/10 bg-white/5 opacity-0 backdrop-blur transition-transform duration-300 hover:-translate-y-2"
          >
            {/* Placeholder de imagen — reemplaza por <Image /> o <img> con la foto real */}
            <div className="flex aspect-[4/3] w-full items-center justify-center bg-gradient-to-br from-neutral-700 to-neutral-900 text-7xl">
              {cat.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span aria-hidden>{cat.emoji}</span>
              )}
            </div>

            <div className="p-6">
              <h3 className="mb-2 text-2xl font-semibold">{cat.name}</h3>
              <p className="text-sm leading-relaxed text-white/70">
                {cat.description}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
