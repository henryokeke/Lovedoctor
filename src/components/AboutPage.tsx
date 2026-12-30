import React from 'react';
import { ArrowRight, Radio } from 'lucide-react';
import { EnquiryType, FounderProfile, PageRoute } from '../types';
import { FOUNDER_FOCUS_AREAS } from '../data/defaultData';
import { FounderPortrait } from './SafeImage';
import { BrandWordmark } from './BrandWordmark';
import { safeExternalUrl } from '../utils/storage';

interface AboutPageProps {
  profile: FounderProfile;
  isAdmin?: boolean;
  onNavigate: (route: PageRoute) => void;
  onOpenEnquiry: (type: EnquiryType) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({
  profile,
  isAdmin = false,
  onNavigate,
  onOpenEnquiry,
}) => {
  const introParagraphs = (profile.introduction || '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const socialEntries = [
    { label: 'Instagram', url: safeExternalUrl(profile.socialLinks.instagram) },
    { label: 'YouTube', url: safeExternalUrl(profile.socialLinks.youtube) },
    { label: 'Facebook', url: safeExternalUrl(profile.socialLinks.facebook) },
    { label: 'LinkedIn', url: safeExternalUrl(profile.socialLinks.linkedin) },
    { label: 'X', url: safeExternalUrl(profile.socialLinks.x) },
    { label: 'TikTok', url: safeExternalUrl(profile.socialLinks.tiktok) },
    { label: 'Website', url: safeExternalUrl(profile.socialLinks.website) },
  ].filter((entry): entry is { label: string; url: string } => Boolean(entry.url));

  return (
    <main className="max-w-[1200px] mx-auto px-5 md:px-8 pt-12 md:pt-16 pb-10">
      {/* Masthead */}
      <header className="pb-10 border-b border-[#EDE4E5] mb-12">
        <p className="text-xs uppercase tracking-[0.16em] text-[#C81E2B] mb-3">
          About the Founder
        </p>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8">
            <h1 className="font-serif text-[clamp(2rem,4.5vw,4rem)] font-medium leading-[1.08] text-[#171414] mb-4 break-words">
              {profile.fullName}
            </h1>
            <p className="text-base md:text-lg text-[#5C5454] leading-relaxed max-w-2xl">
              {profile.professionalTitles}
            </p>
          </div>
          <div className="lg:col-span-4 lg:text-right text-xs text-[#8A8080] space-y-1">
            {profile.location && <p>{profile.location}</p>}
            {profile.contactEmail && <p>{profile.contactEmail}</p>}
            {profile.contactPhone &&
              profile.contactPhone
                .split(/[·,/\n]+/)
                .map((num) => num.trim())
                .filter(Boolean)
                .map((num) => {
                  const digits = num.replace(/[^\d+]/g, '');
                  const href = digits.startsWith('+') ? `tel:${digits}` : `tel:+${digits}`;
                  return (
                    <p key={num}>
                      <a
                        href={href}
                        className="hover:text-[#C81E2B] transition-colors tabular-nums"
                      >
                        {num}
                      </a>
                    </p>
                  );
                })}
            {isAdmin && (
              <p className="pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="text-[#C81E2B] hover:text-[#A61621] underline underline-offset-4 cursor-pointer"
                >
                  Edit profile in Admin
                </button>
              </p>
            )}
          </div>
        </div>
      </header>

      {/* Main Asymmetric Editorial Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        {/* Left/Center: Welcome Introduction & Narrative */}
        <article className="lg:col-span-8 space-y-14">
          <section>
            <h2 className="font-serif text-2xl md:text-3xl font-medium text-[#171414] mb-6">
              Professional Introduction
            </h2>
            <div className="space-y-5 max-w-[66ch] text-[16px] leading-[1.82] text-[#171414]/90">
              {introParagraphs.map((paragraph, idx) => (
                <p
                  key={idx}
                  className={
                    idx === 1
                      ? 'editorial-drop-cap'
                      : idx === introParagraphs.length - 1
                        ? 'font-serif italic text-xl md:text-2xl text-[#C81E2B] pt-4'
                        : ''
                  }
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </section>

          {/* Pull Quote */}
          <blockquote className="py-10 border-t border-b border-[#EDE4E5] max-w-[66ch]">
            <p className="font-serif italic text-2xl md:text-3xl text-[#171414] leading-snug mb-3 flex flex-wrap items-center gap-x-2">
              <BrandWordmark className="text-2xl md:text-3xl not-italic" heartClassName="w-5 h-5" />
              <span>— &ldquo;{profile.brandTagline}&rdquo;</span>
            </p>
            <footer className="text-xs uppercase tracking-[0.14em] text-[#8A8080]">
              {profile.fullName} · Founder
            </footer>
          </blockquote>

          {/* Biography & Background */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-10 max-w-3xl">
            <div>
              <h2 className="font-serif text-2xl font-medium text-[#171414] mb-4">
                Biography
              </h2>
              <p className="text-[15px] leading-[1.78] text-[#5C5454] whitespace-pre-line">
                {profile.biography}
              </p>
            </div>
            <div>
              <h2 className="font-serif text-2xl font-medium text-[#171414] mb-4">
                Professional Background
              </h2>
              <p className="text-[15px] leading-[1.78] text-[#5C5454] whitespace-pre-line">
                {profile.professionalBackground}
              </p>
            </div>
          </section>

          {/* Areas of Focus */}
          <section className="pt-8 border-t border-[#EDE4E5] max-w-3xl">
            <p className="text-xs uppercase tracking-[0.16em] text-[#C81E2B] mb-2">
              Core Disciplines
            </p>
            <h2 className="font-serif text-2xl md:text-3xl font-medium text-[#171414] mb-6">
              Areas of Focus
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 divide-y divide-[#EDE4E5] sm:divide-y-0">
              {FOUNDER_FOCUS_AREAS.map((area, idx) => (
                <li
                  key={area}
                  className="py-3.5 sm:border-b sm:border-[#EDE4E5] flex items-baseline gap-3 text-sm text-[#171414]"
                >
                  <span className="text-xs text-[#C81E2B] tabular-nums shrink-0">
                    0{idx + 1}
                  </span>
                  <span>{area}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Experience Timeline */}
          {profile.experience.length > 0 && (
            <section className="pt-8 border-t border-[#EDE4E5]">
              <h2 className="font-serif text-2xl md:text-3xl font-medium text-[#171414] mb-8">
                What I Do
              </h2>
              <div className="divide-y divide-[#EDE4E5]">
                {profile.experience.map((item) => {
                  const isRadioRole =
                    item.role.toLowerCase().includes('broadcast') ||
                    item.organization.toLowerCase().includes('fm');
                  return (
                    <div
                      key={item.id}
                      className="py-6 first:pt-0 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6"
                    >
                      <div className="sm:col-span-3 text-xs uppercase tracking-[0.12em] text-[#8A8080] pt-1 tabular-nums">
                        {item.period}
                      </div>
                      <div className="sm:col-span-9">
                        <h3 className="font-serif text-2xl font-medium text-[#171414] mb-1">
                          {item.role}
                        </h3>
                        <p className="text-xs font-medium text-[#C81E2B] mb-2.5">
                          {item.organization}
                        </p>
                        <p className="text-sm text-[#5C5454] leading-relaxed">
                          {item.description}
                        </p>
                        {isRadioRole && (
                          <button
                            type="button"
                            onClick={() => onNavigate('radio')}
                            className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#C81E2B] hover:text-[#A61621] underline underline-offset-4 cursor-pointer"
                          >
                            <Radio className="w-3.5 h-3.5" />
                            <span>Visit Radio Programmes</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </article>

        {/* Right Margin Column: Founder Photo, Mission, Vision, Optional Qualifications, Socials */}
        <aside className="lg:col-span-4 space-y-10 lg:sticky lg:top-24">
          <FounderPortrait
            photoUrl={profile.profilePhotoUrl}
            fullName={profile.fullName}
            onEditHintClick={
              isAdmin || !profile.profilePhotoUrl ? () => onNavigate('admin') : undefined
            }
          />

          <div className="border-t border-[#EDE4E5] pt-7 space-y-6">
            <div>
              <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#C81E2B] mb-2">
                Mission
              </h3>
              <p className="text-sm text-[#5C5454] leading-relaxed">{profile.mission}</p>
            </div>
            <div>
              <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#C81E2B] mb-2">
                Vision
              </h3>
              <p className="text-sm text-[#5C5454] leading-relaxed">{profile.vision}</p>
            </div>
          </div>

          {profile.qualifications.length > 0 && (
            <div className="border-t border-[#EDE4E5] pt-7">
              <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#171414] mb-4">
                Qualifications
              </h3>
              <ul className="divide-y divide-[#EDE4E5]">
                {profile.qualifications.map((qual) => (
                  <li key={qual.id} className="py-3 first:pt-0">
                    <p className="text-sm font-medium text-[#171414]">{qual.title}</p>
                    <p className="text-xs text-[#5C5454] mt-0.5 tabular-nums">
                      {qual.institution}
                      {qual.year ? ` · ${qual.year}` : ''}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {socialEntries.length > 0 && (
            <div className="border-t border-[#EDE4E5] pt-7">
              <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#171414] mb-3">
                Follow &amp; Connect
              </h3>
              <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-[#5C5454]">
                {socialEntries.map((entry) => (
                  <a
                    key={entry.label}
                    href={entry.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#C81E2B] underline underline-offset-4 transition-colors"
                  >
                    {entry.label}
                  </a>
                ))}
              </div>
            </div>
          )}

          <div className="border-t border-[#EDE4E5] pt-7 space-y-3">
            <button
              type="button"
              onClick={() => onOpenEnquiry(EnquiryType.SPEAKING)}
              className="w-full py-3 px-5 text-sm font-medium bg-[#C81E2B] text-white hover:bg-[#A61621] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Invite for Speaking or Enquiry</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('radio')}
              className="w-full py-2.5 px-5 text-sm font-medium border border-[#EDE4E5] text-[#171414] hover:border-[#C81E2B] hover:text-[#C81E2B] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Radio className="w-4 h-4" />
              <span>Radio Programmes</span>
            </button>
          </div>
        </aside>
      </div>
    </main>
  );
};
