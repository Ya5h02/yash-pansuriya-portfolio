interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
}: SectionHeadingProps) {
  const isCentered = align === "center";

  return (
    <div className={isCentered ? "mx-auto max-w-2xl text-center" : "max-w-2xl text-left"}>
      <div
        className={`inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-[#0b0d1e] px-3 py-1 font-mono text-xs tracking-widest text-cyan-300 uppercase ${
          isCentered ? "justify-center" : ""
        }`}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
        <span>{eyebrow}</span>
      </div>
      <h2 className="font-display mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
        {title}
      </h2>
      {description ? (
        <p className="mt-3 text-base leading-relaxed text-slate-400">{description}</p>
      ) : null}
    </div>
  );
}
