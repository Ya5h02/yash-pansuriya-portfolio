const LIGHT_POINTS = [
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

export function AmbientBackground() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      <div
        className="absolute -top-40 left-1/2 h-[420px] w-[760px] -translate-x-1/2 rounded-full opacity-35 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(34, 211, 238, 0.14) 0%, rgba(139, 92, 246, 0.08) 45%, transparent 75%)",
        }}
      />
      <div
        className="absolute right-0 bottom-0 h-[360px] w-[540px] rounded-full opacity-25 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(139, 92, 246, 0.12) 0%, transparent 70%)",
        }}
      />
      <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
        {LIGHT_POINTS.map((point, index) => (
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
    </div>
  );
}
