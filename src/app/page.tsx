import { portfolioSeedData } from "@/lib/data/portfolio-seed";

export default function HomePage() {
  const { profile, hero } = portfolioSeedData;

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-6 py-20">
      <p className="text-sm tracking-wide text-cyan-400">{profile.location}</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
        {profile.name}
      </h1>
      <p className="mt-2 text-lg text-slate-300">
        {profile.title} | {profile.subtitle}
      </p>
      <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-400">
        {hero.headline} {hero.supportingLine}
      </p>
    </main>
  );
}
