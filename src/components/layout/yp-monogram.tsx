"use client";

import { motion, useReducedMotion } from "motion/react";

interface YpMonogramProps {
  className?: string;
}

export function YpMonogram({ className = "h-8 w-8" }: YpMonogramProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="2"
        y="2"
        width="36"
        height="36"
        rx="8"
        fill="#0B0D1E"
        stroke="rgba(34, 211, 238, 0.28)"
        strokeWidth="1.25"
      />
      {/* Y stem and arms */}
      <motion.path
        d="M11 11L17.5 20.5V29M24 11L17.5 20.5"
        stroke="#22D3EE"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={prefersReducedMotion ? false : { pathLength: 0.2, opacity: 0.7 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
      />
      {/* P stem and loop */}
      <motion.path
        d="M23.5 29V15.5H28.5C30.7 15.5 32 16.9 32 19C32 21.1 30.7 22.5 28.5 22.5H23.5"
        stroke="#A78BFA"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={prefersReducedMotion ? false : { pathLength: 0.2, opacity: 0.7 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.85, delay: 0.1, ease: "easeOut" }}
      />
      <circle cx="32.5" cy="9.5" r="1.5" fill="#22D3EE" />
    </svg>
  );
}
