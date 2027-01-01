"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Copy, ExternalLink, Mail, MapPin, Send } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/portfolio/section-heading";
import {
  contactMessageInputSchema,
  type ContactMessageInput,
  type Profile,
  type SocialLink,
} from "@/lib/schemas/portfolio";

interface ContactSectionProps {
  profile: Profile;
  socialLinks: SocialLink[];
}

export function ContactSection({ profile, socialLinks }: ContactSectionProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [submitState, setSubmitState] = useState<{
    type: "idle" | "success" | "error";
    message?: string;
  }>({ type: "idle" });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactMessageInput>({
    resolver: zodResolver(contactMessageInputSchema),
    defaultValues: {
      name: "",
      email: "",
      message: "",
      website: "",
    },
  });

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      setCopiedEmail(false);
    }
  };

  const onSubmit = async (values: ContactMessageInput) => {
    setSubmitState({ type: "idle" });

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = (await response.json()) as { ok?: boolean; error?: string };

      if (!response.ok || !data.ok) {
        setSubmitState({
          type: "error",
          message:
            data.error ?? "Unable to send your message right now. Please try again.",
        });
        return;
      }

      setSubmitState({
        type: "success",
        message: "Thank you. Your message has been received.",
      });
      reset();
    } catch {
      setSubmitState({
        type: "error",
        message:
          "Network error while sending your message. Your input has been preserved.",
      });
    }
  };

  const publishedLinks = socialLinks.filter((link) => link.isPublished);

  return (
    <section id="contact" className="border-t border-white/10 py-20 lg:py-24">
      <Reveal>
        <SectionHeading
          eyebrow="06 / Contact"
          title="Get in touch"
          description="Open to Software Development Engineer II, full-stack, and frontend engineering opportunities."
        />

        <div className="mt-10 grid gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-xl border border-white/10 bg-[#0b0d1e]/80 p-5">
              <p className="font-mono text-xs tracking-wider text-slate-400 uppercase">
                Email
              </p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <a
                  href={`mailto:${profile.email}`}
                  className="inline-flex items-center gap-2 font-mono text-sm text-cyan-300 hover:text-cyan-200"
                >
                  <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{profile.email}</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-white/10 bg-[#060611] px-3 py-1 font-mono text-xs text-slate-200 transition-colors hover:border-cyan-400/40 hover:text-cyan-300"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#0b0d1e]/80 p-5">
              <p className="font-mono text-xs tracking-wider text-slate-400 uppercase">
                Location
              </p>
              <p className="mt-2 inline-flex items-center gap-2 text-sm text-slate-200">
                <MapPin className="h-4 w-4 text-violet-400" aria-hidden="true" />
                <span>{profile.location}</span>
              </p>
            </div>

            {publishedLinks.length > 0 ? (
              <div className="rounded-xl border border-white/10 bg-[#0b0d1e]/80 p-5">
                <p className="font-mono text-xs tracking-wider text-slate-400 uppercase">
                  Profiles
                </p>
                <div className="mt-3 flex flex-wrap gap-3">
                  {publishedLinks.map((link) => (
                    <a
                      key={link.slug}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/10 bg-[#060611] px-3.5 py-1.5 text-sm text-slate-200 transition-colors hover:border-cyan-400/40 hover:text-cyan-300"
                    >
                      <span>{link.label}</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="space-y-5 rounded-xl border border-white/10 bg-[#0b0d1e]/85 p-6 lg:col-span-7"
          >
            {/* Honeypot field */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="contact-website">Website</label>
              <input
                id="contact-website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                {...register("website")}
              />
            </div>

            <div>
              <label
                htmlFor="contact-name"
                className="block font-mono text-xs tracking-wider text-slate-300 uppercase"
              >
                Name
              </label>
              <input
                id="contact-name"
                type="text"
                autoComplete="name"
                {...register("name")}
                className="mt-2 w-full rounded-lg border border-white/15 bg-[#060611] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                placeholder="Your name"
              />
              {errors.name ? (
                <p className="mt-1.5 text-xs text-rose-400">{errors.name.message}</p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="contact-email"
                className="block font-mono text-xs tracking-wider text-slate-300 uppercase"
              >
                Email
              </label>
              <input
                id="contact-email"
                type="email"
                autoComplete="email"
                {...register("email")}
                className="mt-2 w-full rounded-lg border border-white/15 bg-[#060611] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                placeholder="you@example.com"
              />
              {errors.email ? (
                <p className="mt-1.5 text-xs text-rose-400">{errors.email.message}</p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="block font-mono text-xs tracking-wider text-slate-300 uppercase"
              >
                Message
              </label>
              <textarea
                id="contact-message"
                rows={5}
                {...register("message")}
                className="mt-2 w-full rounded-lg border border-white/15 bg-[#060611] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                placeholder="Tell me about the role, project, or timeline."
              />
              {errors.message ? (
                <p className="mt-1.5 text-xs text-rose-400">{errors.message.message}</p>
              ) : null}
            </div>

            {submitState.type !== "idle" && submitState.message ? (
              <div
                role="status"
                className={`rounded-lg border px-4 py-3 text-sm ${
                  submitState.type === "success"
                    ? "border-cyan-400/40 bg-cyan-400/10 text-cyan-200"
                    : "border-rose-400/40 bg-rose-400/10 text-rose-200"
                }`}
              >
                {submitState.message}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-[#060611] transition-colors hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>{isSubmitting ? "Sending..." : "Send message"}</span>
            </button>
          </form>
        </div>
      </Reveal>
    </section>
  );
}
