import Link from "next/link";
import type { SocialLink } from "@/lib/schemas/portfolio";

interface FooterProps {
  name: string;
  location: string;
  email: string;
  socialLinks: SocialLink[];
}

export function Footer({ name, location, email, socialLinks }: FooterProps) {
  const publishedLinks = socialLinks.filter((link) => link.isPublished);

  return (
    <footer className="relative z-10 border-t border-white/10 bg-[#060611]/95">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div>
          <p className="font-display font-medium text-slate-200">{name}</p>
          <p className="mt-0.5 text-xs text-slate-400">{location}</p>
        </div>

        <div className="flex flex-wrap items-center gap-5">
          <a
            href={`mailto:${email}`}
            className="font-mono text-xs text-slate-300 transition-colors hover:text-cyan-300"
          >
            {email}
          </a>
          {publishedLinks.map((link) => (
            <Link
              key={link.slug}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-medium text-slate-300 transition-colors hover:text-cyan-300"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
