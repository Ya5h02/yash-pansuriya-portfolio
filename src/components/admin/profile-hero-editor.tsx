"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import {
  saveHeroAction,
  saveProfileAction,
  uploadAvatarAction,
  type ActionResult,
} from "@/app/admin/actions";
import { StatusBanner } from "@/components/admin/status-banner";
import type { HeroContent, Profile } from "@/lib/schemas/portfolio";

interface ProfileHeroEditorProps {
  profile: Profile;
  hero: HeroContent;
}

export function ProfileHeroEditor({ profile, hero }: ProfileHeroEditorProps) {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<ActionResult | null>(null);

  const handleProfileSubmit = (formData: FormData, intent: "draft" | "publish") => {
    formData.set("intent", intent);
    startTransition(async () => {
      const res = await saveProfileAction(formData);
      setResult(res);
    });
  };

  const handleHeroSubmit = (formData: FormData, intent: "draft" | "publish") => {
    formData.set("intent", intent);
    startTransition(async () => {
      const res = await saveHeroAction(formData);
      setResult(res);
    });
  };

  const handleAvatarUpload = (formData: FormData) => {
    startTransition(async () => {
      const res = await uploadAvatarAction(formData);
      setResult(res);
    });
  };

  return (
    <div className="space-y-8">
      <StatusBanner result={result} />

      {/* Avatar Upload */}
      <section className="rounded-xl border border-white/10 bg-[#0b0d1e]/85 p-6">
        <h2 className="font-display text-lg font-semibold text-white">Profile Image</h2>
        <div className="mt-4 flex flex-wrap items-center gap-6">
          {profile.avatarUrl ? (
            <div className="relative h-20 w-20 overflow-hidden rounded-full border border-cyan-400/50">
              <Image
                src={profile.avatarUrl}
                alt={profile.name}
                fill
                className="object-cover"
              />
            </div>
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-full border border-white/15 bg-[#060611] font-mono text-xs text-slate-400">
              No image
            </div>
          )}

          <form action={handleAvatarUpload} className="flex flex-wrap gap-3">
            <input
              type="file"
              name="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="block text-xs text-slate-300 file:mr-3 file:rounded-lg file:border file:border-white/15 file:bg-[#060611] file:px-3 file:py-2 file:font-mono file:text-xs file:text-cyan-300"
            />
            <button
              type="submit"
              disabled={isPending}
              className="rounded-lg border border-cyan-400/40 bg-cyan-400/10 px-4 py-2 font-mono text-xs text-cyan-200 hover:bg-cyan-400/20 disabled:opacity-50"
            >
              {isPending ? "Uploading..." : "Upload Image"}
            </button>
          </form>
        </div>
      </section>

      {/* Profile Form */}
      <form
        action={(fd) => handleProfileSubmit(fd, "draft")}
        className="space-y-5 rounded-xl border border-white/10 bg-[#0b0d1e]/85 p-6"
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h2 className="font-display text-lg font-semibold text-white">
            Profile Details
          </h2>
          <span className="font-mono text-xs text-slate-400">
            Status: {profile.status}
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block font-mono text-xs text-slate-300 uppercase">
              Name
            </label>
            <input
              name="name"
              defaultValue={profile.name}
              required
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="block font-mono text-xs text-slate-300 uppercase">
              Title
            </label>
            <input
              name="title"
              defaultValue={profile.title}
              required
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="block font-mono text-xs text-slate-300 uppercase">
              Subtitle
            </label>
            <input
              name="subtitle"
              defaultValue={profile.subtitle}
              required
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="block font-mono text-xs text-slate-300 uppercase">
              Location
            </label>
            <input
              name="location"
              defaultValue={profile.location}
              required
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="block font-mono text-xs text-slate-300 uppercase">
              Experience
            </label>
            <input
              name="yearsExperience"
              defaultValue={profile.yearsExperience}
              required
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="block font-mono text-xs text-slate-300 uppercase">
              Email
            </label>
            <input
              name="email"
              type="email"
              defaultValue={profile.email}
              required
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="block font-mono text-xs text-slate-300 uppercase">
              Availability Status
            </label>
            <input
              name="availabilityStatus"
              defaultValue={profile.availabilityStatus}
              required
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="block font-mono text-xs text-slate-300 uppercase">
              Languages (comma-separated)
            </label>
            <input
              name="languages"
              defaultValue={profile.languages.join(", ")}
              required
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
            />
          </div>
        </div>

        <div>
          <label className="block font-mono text-xs text-slate-300 uppercase">
            LinkedIn Headline
          </label>
          <textarea
            name="headline"
            rows={2}
            defaultValue={profile.headline}
            required
            className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
          />
        </div>

        <input type="hidden" name="avatarUrl" defaultValue={profile.avatarUrl ?? ""} />
        <input type="hidden" name="pronouns" defaultValue={profile.pronouns ?? ""} />
        <input type="hidden" name="phone" defaultValue={profile.phone ?? ""} />

        <label className="inline-flex items-center gap-2 text-sm text-slate-200">
          <input
            type="checkbox"
            name="openToOpportunities"
            defaultChecked={profile.openToOpportunities}
            className="h-4 w-4 accent-cyan-400"
          />
          <span>Open to opportunities</span>
        </label>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="submit"
            disabled={isPending}
            className="rounded-lg border border-white/15 bg-[#060611] px-4 py-2 font-mono text-xs text-slate-200 hover:border-white/30 disabled:opacity-50"
          >
            Save Draft
          </button>
          <button
            type="submit"
            disabled={isPending}
            formAction={(fd) => handleProfileSubmit(fd, "publish")}
            className="rounded-lg bg-cyan-400 px-4 py-2 font-mono text-xs font-semibold text-[#060611] hover:bg-cyan-300 disabled:opacity-50"
          >
            Publish Profile
          </button>
        </div>
      </form>

      {/* Hero Form */}
      <form
        action={(fd) => handleHeroSubmit(fd, "draft")}
        className="space-y-4 rounded-xl border border-white/10 bg-[#0b0d1e]/85 p-6"
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h2 className="font-display text-lg font-semibold text-white">
            Hero Copy &amp; Labels
          </h2>
          <span className="font-mono text-xs text-slate-400">Status: {hero.status}</span>
        </div>

        <div>
          <label className="block font-mono text-xs text-slate-300 uppercase">
            Hero Headline
          </label>
          <input
            name="headline"
            defaultValue={hero.headline}
            required
            className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
          />
        </div>

        <div>
          <label className="block font-mono text-xs text-slate-300 uppercase">
            Supporting Line
          </label>
          <textarea
            name="supportingLine"
            rows={2}
            defaultValue={hero.supportingLine}
            required
            className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block font-mono text-xs text-slate-300 uppercase">
              Primary CTA
            </label>
            <input
              name="primaryCtaLabel"
              defaultValue={hero.primaryCtaLabel}
              required
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="block font-mono text-xs text-slate-300 uppercase">
              Secondary CTA
            </label>
            <input
              name="secondaryCtaLabel"
              defaultValue={hero.secondaryCtaLabel}
              required
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="block font-mono text-xs text-slate-300 uppercase">
              Résumé CTA
            </label>
            <input
              name="resumeCtaLabel"
              defaultValue={hero.resumeCtaLabel}
              required
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#060611] px-3 py-2 text-sm text-white"
            />
          </div>
        </div>

        <input type="hidden" name="demoLabel" defaultValue={hero.demoLabel} />
        <input
          type="hidden"
          name="demoSampleQuestion"
          defaultValue={hero.demoSampleQuestion}
        />
        <input type="hidden" name="demoProjectSlug" defaultValue={hero.demoProjectSlug} />

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="submit"
            disabled={isPending}
            className="rounded-lg border border-white/15 bg-[#060611] px-4 py-2 font-mono text-xs text-slate-200 hover:border-white/30 disabled:opacity-50"
          >
            Save Draft
          </button>
          <button
            type="submit"
            disabled={isPending}
            formAction={(fd) => handleHeroSubmit(fd, "publish")}
            className="rounded-lg bg-cyan-400 px-4 py-2 font-mono text-xs font-semibold text-[#060611] hover:bg-cyan-300 disabled:opacity-50"
          >
            Publish Hero
          </button>
        </div>
      </form>
    </div>
  );
}
