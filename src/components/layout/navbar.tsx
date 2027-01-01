"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { Menu, X } from "lucide-react";
import { PUBLIC_NAV_SECTIONS } from "@/lib/constants/portfolio";
import type { WebsiteSettings } from "@/lib/schemas/portfolio";
import { YpMonogram } from "@/components/layout/yp-monogram";

interface NavbarProps {
  sectionVisibility: WebsiteSettings["sectionVisibility"];
}

export function Navbar({ sectionVisibility }: NavbarProps) {
  const pathname = usePathname();
  const isHomePage = pathname === "/";
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 30,
    restDelta: 0.001,
  });

  const [activeSection, setActiveSection] = useState<string>("home");
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const visibleSections = PUBLIC_NAV_SECTIONS.filter(
    (section) => sectionVisibility[section.id],
  );

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!isHomePage) {
      if (pathname.startsWith("/projects")) {
        setActiveSection("projects");
      }
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      {
        rootMargin: "-35% 0px -55% 0px",
        threshold: 0,
      },
    );

    for (const section of visibleSections) {
      const element = document.getElementById(section.id);
      if (element) {
        observer.observe(element);
      }
    }

    return () => observer.disconnect();
  }, [isHomePage, pathname, visibleSections]);

  useEffect(() => {
    if (!isMobileMenuOpen) {
      return;
    }

    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileMenuOpen]);

  const handleMobileClose = () => {
    setIsMobileMenuOpen(false);
    menuButtonRef.current?.focus();
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        isScrolled
          ? "border-b border-white/10 bg-[#060611]/90 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      {!prefersReducedMotion ? (
        <motion.div
          aria-hidden="true"
          style={{ scaleX }}
          className="fixed top-0 right-0 left-0 z-50 h-0.5 origin-left bg-gradient-to-r from-cyan-400 via-violet-400 to-cyan-300"
        />
      ) : null}

      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:h-20 lg:px-8">
        <Link
          href={isHomePage ? "#home" : "/"}
          className="inline-flex min-h-[44px] items-center gap-3 rounded-md px-1 text-sm font-medium text-white transition-colors hover:text-cyan-300"
          aria-label="Yash Pansuriya home"
        >
          <YpMonogram className="h-8 w-8 shrink-0" />
          <span className="font-display text-base font-semibold tracking-tight">
            Yash Pansuriya
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden lg:block">
          <ul className="flex items-center gap-1 xl:gap-2">
            {visibleSections.map((section) => {
              const isActive = activeSection === section.id;
              const href = isHomePage ? section.href : `/${section.href}`;
              return (
                <li key={section.id}>
                  <Link
                    href={href}
                    onClick={() => setActiveSection(section.id)}
                    aria-current={isActive ? "page" : undefined}
                    className={`relative inline-flex min-h-[44px] items-center px-3 font-mono text-xs tracking-wide transition-colors ${
                      isActive
                        ? "font-medium text-cyan-300"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    <span>{section.label}</span>
                    {isActive ? (
                      <motion.span
                        layoutId="nav-active-underline"
                        aria-hidden="true"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 32,
                        }}
                        className="absolute right-3 bottom-2 left-3 h-0.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.65)]"
                      />
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          {sectionVisibility.contact ? (
            <Link
              href={isHomePage ? "#contact" : "/#contact"}
              className="cyber-chamfer hidden min-h-[40px] items-center border border-cyan-400/40 bg-cyan-400/10 px-4 py-1.5 font-mono text-xs font-medium text-cyan-200 transition-all hover:border-cyan-300 hover:bg-cyan-400/20 lg:inline-flex"
            >
              Connect
            </Link>
          ) : null}

          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setIsMobileMenuOpen(true)}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label="Open navigation menu"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-white/10 bg-[#0b0d1e] text-slate-200 transition-colors hover:border-cyan-400/50 hover:text-cyan-300 lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {isMobileMenuOpen ? (
        <div
          id="mobile-navigation-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-50 flex flex-col bg-[#060611]/98 px-6 py-5 backdrop-blur-lg lg:hidden"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-3">
              <YpMonogram className="h-8 w-8" />
              <span className="font-display text-base font-semibold text-white">
                Navigation
              </span>
            </div>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={handleMobileClose}
              aria-label="Close navigation menu"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-white/15 bg-[#0b0d1e] text-slate-200 hover:border-cyan-400/50 hover:text-cyan-300"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Mobile sections" className="mt-6 flex-1">
            <ul className="flex flex-col gap-2">
              {visibleSections.map((section) => {
                const isActive = activeSection === section.id;
                const href = isHomePage ? section.href : `/${section.href}`;
                return (
                  <li key={section.id}>
                    <Link
                      href={href}
                      onClick={() => {
                        setActiveSection(section.id);
                        setIsMobileMenuOpen(false);
                      }}
                      className={`flex min-h-[48px] items-center justify-between rounded-lg border px-4 text-base transition-colors ${
                        isActive
                          ? "border-cyan-400/50 bg-[#0b0d1e] font-medium text-cyan-300"
                          : "border-white/5 bg-[#0b0d1e]/50 text-slate-200 hover:border-white/15 hover:text-white"
                      }`}
                    >
                      <span>{section.label}</span>
                      {isActive ? (
                        <span className="h-2 w-2 rounded-full bg-cyan-400" />
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
