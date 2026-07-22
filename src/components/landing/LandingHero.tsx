"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useMemo } from "react";

function useParticles(count: number) {
  return useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 8,
        duration: 14 + Math.random() * 10,
        size: 1 + Math.random() * 2,
      })),
    [count],
  );
}

export function LandingHero() {
  const router = useRouter();
  const particles = useParticles(28);

  return (
    <section className="relative flex min-h-svh w-full flex-col items-center justify-center overflow-hidden bg-rr-bg">
      {/* Ambient glow orbs, slow-breathing */}
      <motion.div
        className="rr-glow-orb absolute -top-32 left-1/4 h-[420px] w-[420px] opacity-40"
        animate={{ scale: [1, 1.15, 1], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="rr-glow-orb absolute bottom-[-10%] right-[10%] h-[360px] w-[360px] opacity-30"
        animate={{ scale: [1.1, 0.95, 1.1], opacity: [0.25, 0.4, 0.25] }}
        transition={{ duration: 11, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
      />

      {/* Slow-moving light rays */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          background:
            "repeating-linear-gradient(100deg, transparent, transparent 60px, rgba(255,23,79,0.5) 61px, transparent 130px)",
        }}
      />

      {/* Floating dust particles */}
      <div className="pointer-events-none absolute inset-0">
        {particles.map((p) => (
          <motion.span
            key={p.id}
            className="absolute rounded-full bg-rr-glow/70"
            style={{
              left: `${p.left}%`,
              width: p.size,
              height: p.size,
              bottom: "-5%",
            }}
            animate={{ y: ["0%", "-120vh"], opacity: [0, 0.6, 0] }}
            transition={{
              duration: p.duration,
              delay: p.delay,
              repeat: Infinity,
              ease: "linear",
            }}
          />
        ))}
      </div>

      <div className="rr-grain" />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center px-6 text-center">
        <motion.p
          initial={{ opacity: 0, letterSpacing: "0.1em" }}
          animate={{ opacity: 1, letterSpacing: "0.4em" }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          className="mb-6 text-[10px] uppercase text-rr-muted sm:text-xs"
        >
          Est. Private Archive
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="font-display text-[4rem] font-light leading-[0.95] tracking-tight text-white sm:text-[7rem] md:text-[9rem]"
          style={{ textShadow: "0 0 60px rgba(255,23,79,0.35)" }}
        >
          RED ROOM
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="mt-6 font-display text-xl italic text-rr-muted sm:text-2xl"
        >
          Private Collection
        </motion.p>

        <motion.button
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.85, ease: [0.22, 1, 0.36, 1] }}
          onClick={() => router.push("/gallery")}
          className="rr-focus rr-btn-glow group mt-14 flex items-center gap-3 rounded-full border border-rr-accent/60 bg-rr-panel/60 px-9 py-3.5 text-xs uppercase tracking-[0.3em] text-white transition-colors duration-300 hover:bg-rr-accent/10"
        >
          Enter
          <span className="h-1.5 w-1.5 rounded-full bg-rr-accent transition-transform duration-300 group-hover:translate-x-1" />
        </motion.button>
      </div>
    </section>
  );
}
