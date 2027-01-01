"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { YpMonogram } from "@/components/layout/yp-monogram";

interface HeroOrbitalStageProps {
  name: string;
  avatarUrl: string | null;
  yearsExperience: string;
}

export function HeroOrbitalStage({
  name,
  avatarUrl,
  yearsExperience,
}: HeroOrbitalStageProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="relative mx-auto flex w-full max-w-[360px] items-center justify-center py-10 sm:max-w-[420px] lg:py-12">
      {/* Counter-rotating orbital rings */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible"
      >
        <div className="animate-orbit-cw relative h-[290px] w-[290px] rounded-full border border-dashed border-cyan-400/25 sm:h-[360px] sm:w-[360px]">
          <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-cyan-400 shadow-[0_0_12px_#22d3ee]" />
        </div>
        <div className="animate-orbit-ccw absolute h-[230px] w-[230px] rounded-full border border-dashed border-violet-400/30 sm:h-[290px] sm:w-[290px]">
          <span className="absolute top-1/2 -right-1 h-2 w-2 -translate-y-1/2 rounded-full bg-violet-400 shadow-[0_0_12px_#8b5cf6]" />
        </div>
      </div>

      {/* Radial glow behind portrait */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-56 w-56 rounded-full bg-gradient-to-tr from-cyan-500/20 via-violet-500/20 to-cyan-400/15 blur-2xl sm:h-68 sm:w-68"
      />

      {/* Floating factual badges */}
      <motion.div
        aria-hidden="true"
        animate={prefersReducedMotion ? undefined : { y: [0, -6, 0] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute top-2 right-0 z-20 inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-[#0b0d1e]/95 px-3 py-1 font-mono text-[11px] text-cyan-200 shadow-lg"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
        <span>{yearsExperience.toUpperCase()} EXP</span>
      </motion.div>

      <motion.div
        aria-hidden="true"
        animate={prefersReducedMotion ? undefined : { y: [0, 6, 0] }}
        transition={{
          duration: 5.1,
          delay: 0.4,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="pointer-events-none absolute top-1/2 -left-2 z-20 hidden -translate-y-1/2 items-center gap-2 rounded-full border border-violet-400/40 bg-[#0b0d1e]/95 px-3 py-1 font-mono text-[11px] text-violet-200 shadow-lg sm:inline-flex"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
        <span>10+ PROJECTS</span>
      </motion.div>

      <motion.div
        aria-hidden="true"
        animate={prefersReducedMotion ? undefined : { y: [0, -5, 0] }}
        transition={{
          duration: 4.8,
          delay: 0.8,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="pointer-events-none absolute right-2 bottom-2 z-20 inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-[#0b0d1e]/95 px-3 py-1 font-mono text-[11px] text-cyan-200 shadow-lg"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
        <span>4 MARKETS</span>
      </motion.div>

      {/* Circular Portrait Frame with top/bottom bracket ticks */}
      <div className="relative z-10 flex items-center justify-center">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-3 left-1/2 h-2.5 w-8 -translate-x-1/2 border-t-2 border-r-2 border-l-2 border-cyan-400/80"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-3 left-1/2 h-2.5 w-8 -translate-x-1/2 border-r-2 border-b-2 border-l-2 border-violet-400/80"
        />

        <div className="relative h-52 w-52 overflow-hidden rounded-full border-2 border-cyan-400/65 bg-[#0b0d1e] p-1.5 shadow-[0_0_40px_rgba(34,211,238,0.2)] sm:h-64 sm:w-64">
          <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-gradient-to-b from-[#11142b] to-[#060611]">
            {avatarUrl ? (
              <Image
                src={avatarUrl}
                alt={`${name} portrait`}
                fill
                priority
                className="object-cover"
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-center">
                <YpMonogram className="h-20 w-20 sm:h-24 sm:w-24" />
                <span className="mt-2 font-mono text-[10px] tracking-widest text-slate-400 uppercase">
                  {name}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
