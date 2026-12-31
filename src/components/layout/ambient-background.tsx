"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";

const STATIC_POINTS = [
  { cx: "12%", cy: "14%", r: 1.2, fill: "#22D3EE", opacity: 0.35 },
  { cx: "28%", cy: "8%", r: 1, fill: "#A78BFA", opacity: 0.28 },
  { cx: "76%", cy: "18%", r: 1.4, fill: "#22D3EE", opacity: 0.32 },
  { cx: "89%", cy: "11%", r: 1, fill: "#F4F6FB", opacity: 0.22 },
  { cx: "64%", cy: "36%", r: 1, fill: "#A78BFA", opacity: 0.24 },
  { cx: "18%", cy: "52%", r: 1.1, fill: "#F4F6FB", opacity: 0.2 },
  { cx: "84%", cy: "64%", r: 1.3, fill: "#22D3EE", opacity: 0.28 },
  { cx: "42%", cy: "78%", r: 1, fill: "#A78BFA", opacity: 0.22 },
  { cx: "9%", cy: "88%", r: 1.2, fill: "#22D3EE", opacity: 0.25 },
  { cx: "71%", cy: "91%", r: 1, fill: "#F4F6FB", opacity: 0.2 },
] as const;

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
}

export function AmbientBackground() {
  const prefersReducedMotion = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return;
    }

    let animationFrameId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const count = Math.min(44, Math.max(18, Math.floor(width / 38)));
    const colors = [
      "rgba(34, 211, 238, 0.55)",
      "rgba(139, 92, 246, 0.5)",
      "rgba(244, 246, 251, 0.3)",
    ];

    const particles: Particle[] = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.28,
      r: (idx % 3) * 0.45 + 1.1,
      color: colors[idx % colors.length] ?? "rgba(34, 211, 238, 0.4)",
    }));

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener("resize", handleResize);

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        if (!p) continue;

        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j += 1) {
          const q = particles[j];
          if (!q) continue;
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);

          if (dist < 140) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(34, 211, 238, ${(1 - dist / 140) * 0.1})`;
            ctx.lineWidth = 0.75;
            ctx.stroke();
          }
        }
      }

      animationFrameId = window.requestAnimationFrame(render);
    };

    animationFrameId = window.requestAnimationFrame(render);

    return () => {
      window.removeEventListener("resize", handleResize);
      window.cancelAnimationFrame(animationFrameId);
    };
  }, [prefersReducedMotion]);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Subtle architectural grid */}
      <div
        className="absolute inset-0 opacity-[0.18]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(148, 163, 184, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(148, 163, 184, 0.08) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      <div
        className="absolute -top-40 left-1/4 h-[460px] w-[760px] -translate-x-1/2 rounded-full opacity-40 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(139, 92, 246, 0.16) 0%, rgba(34, 211, 238, 0.1) 45%, transparent 75%)",
        }}
      />
      <div
        className="absolute right-0 bottom-0 h-[400px] w-[560px] rounded-full opacity-30 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(34, 211, 238, 0.14) 0%, transparent 70%)",
        }}
      />

      {prefersReducedMotion ? (
        <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
          {STATIC_POINTS.map((point, index) => (
            <circle
              key={index}
              cx={point.cx}
              cy={point.cy}
              r={point.r}
              fill={point.fill}
              opacity={point.opacity}
            />
          ))}
        </svg>
      ) : (
        <canvas ref={canvasRef} className="h-full w-full" />
      )}
    </div>
  );
}
