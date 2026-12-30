import React from 'react';
import { FounderProfile, PageRoute } from '../types';
import { BrandWordmark } from './BrandWordmark';
import { safeExternalUrl } from '../utils/storage';

interface FooterProps {
  profile: FounderProfile;
  onNavigate: (route: PageRoute) => void;
  onOpenEnquiry: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  profile,
  onNavigate,
  onOpenEnquiry,
}) => {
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
    <footer className="border-t border-[#EDE4E5] bg-[#FDF5F6] mt-20">
      <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-14 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#EDE4E5]">
          <div className="md:col-span-5">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="text-[#171414] hover:text-[#C81E2B] transition-colors mb-3 block cursor-pointer"
            >
              <BrandWordmark className="text-2xl" heartClassName="w-[18px] h-[18px]" />
            </button>
            <p className="font-serif italic text-lg text-[#C81E2B] mb-3">
              {profile.brandTagline || 'Building Healthier Relationships, One Heart at a Time.'}
            </p>
            <p className="text-sm text-[#5C5454] leading-relaxed max-w-md">
              {profile.professionalTitles}
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#171414] mb-4">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm text-[#5C5454]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="hover:text-[#C81E2B] transition-colors cursor-pointer"
                >
                  About the Founder
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('education')}
                  className="hover:text-[#C81E2B] transition-colors cursor-pointer"
                >
                  Relationship Education
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('radio')}
                  className="hover:text-[#C81E2B] transition-colors cursor-pointer"
                >
                  Radio Programmes
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('marriage-connect')}
                  className="hover:text-[#C81E2B] transition-colors cursor-pointer"
                >
                  Marriage Connect
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('mc-portfolio')}
                  className="hover:text-[#C81E2B] transition-colors cursor-pointer"
                >
                  MC Portfolio
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#171414] mb-4">
              Connect &amp; Enquiries
            </h3>
            <div className="space-y-2 text-sm text-[#5C5454]">
              {profile.location && <p>{profile.location}</p>}
              {profile.contactEmail && (
                <p>
                  <a
                    href={`mailto:${profile.contactEmail}`}
                    className="hover:text-[#C81E2B] transition-colors"
                  >
                    {profile.contactEmail}
                  </a>
                </p>
              )}
              {profile.contactPhone && (
                <div className="space-y-1">
                  {profile.contactPhone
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
                </div>
              )}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={onOpenEnquiry}
                  className="text-sm font-medium text-[#C81E2B] hover:text-[#A61621] underline underline-offset-4 transition-colors cursor-pointer"
                >
                  Send an Enquiry
                </button>
              </div>
              {socialEntries.length > 0 && (
                <div className="pt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#5C5454]">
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
              )}
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#8A8080]">
          <p className="inline-flex items-center gap-1.5 flex-wrap">
            <span>© {new Date().getFullYear()}</span>
            <BrandWordmark className="text-xs tracking-[0.12em]" heartClassName="w-3 h-3" />
            <span>· All rights reserved.</span>
          </p>
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="hover:text-[#C81E2B] transition-colors cursor-pointer"
          >
            Founder Admin Portal
          </button>
        </div>
      </div>
    </footer>
  );
};
