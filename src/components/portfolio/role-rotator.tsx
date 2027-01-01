"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const ROLES = [
  "Software Development Engineer II",
  "Full-Stack Developer",
  "Mobile Application Developer",
  "Real-Time Systems Engineer",
  "AI Engineering Specialist",
] as const;

export function RoleRotator() {
  const prefersReducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }

    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % ROLES.length);
    }, 2800);

    return () => window.clearInterval(timer);
  }, [prefersReducedMotion]);

  const currentRole = ROLES[index] ?? ROLES[0];

  if (prefersReducedMotion) {
    return (
      <p className="mt-3 font-mono text-sm text-cyan-300 sm:text-base">{ROLES[0]}</p>
    );
  }

  return (
    <div className="mt-3 flex min-h-[28px] items-center font-mono text-sm text-cyan-300 sm:text-base">
      <AnimatePresence mode="wait">
        <motion.span
          key={currentRole}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="inline-flex items-center"
        >
          <span>{currentRole}</span>
        </motion.span>
      </AnimatePresence>
    </div>
  );
}
