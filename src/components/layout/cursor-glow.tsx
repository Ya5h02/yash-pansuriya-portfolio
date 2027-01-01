"use client";

import { useEffect, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";

interface ClickRipple {
  id: number;
  x: number;
  y: number;
}

export function CursorGlow() {
  const prefersReducedMotion = useReducedMotion();
  const [isEnabled, setIsEnabled] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isInteractive, setIsInteractive] = useState(false);
  const [ripples, setRipples] = useState<ClickRipple[]>([]);

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);

  // Tight spring for core dot
  const dotX = useSpring(rawX, { stiffness: 700, damping: 34, mass: 0.2 });
  const dotY = useSpring(rawY, { stiffness: 700, damping: 34, mass: 0.2 });

  // Trailing spring for outer precision reticle
  const ringX = useSpring(rawX, { stiffness: 220, damping: 24, mass: 0.5 });
  const ringY = useSpring(rawY, { stiffness: 220, damping: 24, mass: 0.5 });

  // Soft spring for ambient glow
  const glowX = useSpring(rawX, { stiffness: 120, damping: 26, mass: 0.8 });
  const glowY = useSpring(rawY, { stiffness: 120, damping: 26, mass: 0.8 });

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }

    const hasFinePointer = window.matchMedia("(pointer: fine)").matches;
    if (!hasFinePointer) {
      return;
    }

    setIsEnabled(true);

    const handleMouseMove = (event: MouseEvent) => {
      rawX.set(event.clientX);
      rawY.set(event.clientY);
      setIsVisible(true);

      const target = event.target as HTMLElement | null;
      const interactive = Boolean(
        target?.closest("a, button, input, textarea, select, [role='tab']"),
      );
      setIsInteractive(interactive);
    };

    const handleMouseLeave = () => {
      setIsVisible(false);
    };

    const handleMouseDown = (event: MouseEvent) => {
      const id = Date.now();
      setRipples((prev) => [
        ...prev.slice(-3),
        { id, x: event.clientX, y: event.clientY },
      ]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((item) => item.id !== id));
      }, 550);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);
    window.addEventListener("mousedown", handleMouseDown);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("mousedown", handleMouseDown);
    };
  }, [prefersReducedMotion, rawX, rawY]);

  if (!isEnabled || prefersReducedMotion) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
    >
      {/* Ambient cyan/violet radial aura */}
      <motion.div
        style={{
          x: glowX,
          y: glowY,
          translateX: "-50%",
          translateY: "-50%",
        }}
        animate={{ opacity: isVisible ? 0.5 : 0 }}
        transition={{ duration: 0.2 }}
        className="absolute top-0 left-0 h-72 w-72 rounded-full blur-3xl"
      >
        <div
          className="h-full w-full rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(34, 211, 238, 0.16) 0%, rgba(139, 92, 246, 0.1) 45%, transparent 72%)",
          }}
        />
      </motion.div>

      {/* Outer trailing precision reticle */}
      <motion.div
        style={{
          x: ringX,
          y: ringY,
          translateX: "-50%",
          translateY: "-50%",
        }}
        animate={{
          opacity: isVisible ? 1 : 0,
          scale: isInteractive ? 1.45 : 1,
          rotate: isInteractive ? 45 : 0,
        }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className={`absolute top-0 left-0 h-9 w-9 rounded-full border transition-colors duration-200 ${
          isInteractive
            ? "border-violet-400/75 bg-violet-400/5 shadow-[0_0_16px_rgba(139,92,246,0.35)]"
            : "border-cyan-400/45 shadow-[0_0_12px_rgba(34,211,238,0.2)]"
        }`}
      >
        <span className="absolute -top-0.5 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-cyan-300/80" />
        <span className="absolute -bottom-0.5 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-violet-400/80" />
      </motion.div>

      {/* Tight inner core dot */}
      <motion.div
        style={{
          x: dotX,
          y: dotY,
          translateX: "-50%",
          translateY: "-50%",
        }}
        animate={{
          opacity: isVisible ? 1 : 0,
          scale: isInteractive ? 0.6 : 1,
        }}
        transition={{ duration: 0.15 }}
        className="absolute top-0 left-0 h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_10px_#22d3ee]"
      />

      {/* Click pulse ripples */}
      <AnimatePresence>
        {ripples.map((ripple) => (
          <motion.span
            key={ripple.id}
            initial={{ opacity: 0.75, scale: 0.3 }}
            animate={{ opacity: 0, scale: 2.2 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            style={{
              left: ripple.x,
              top: ripple.y,
              translateX: "-50%",
              translateY: "-50%",
            }}
            className="absolute h-8 w-8 rounded-full border border-cyan-300/80"
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
