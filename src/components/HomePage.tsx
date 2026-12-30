import React, { useState } from 'react';
import { ArrowRight, Headphones, Mic, Play, Radio } from 'lucide-react';
import {
  EducationCategory,
  EducationItem,
  EnquiryType,
  FounderProfile,
  McPortfolioItem,
  PageRoute,
  RadioSettings,
} from '../types';
import {
  BRAND_IMAGES,
  FOUNDER_HERO_PHOTO,
  MARRIAGE_CONNECT_SLIDER_PHOTOS,
} from '../data/defaultData';
import { FounderPortrait, SafeImage } from './SafeImage';
import { McPhotoSlider } from './McPhotoSlider';
import { formatShortDate, safeExternalUrl } from '../utils/storage';

interface HomePageProps {
  profile: FounderProfile;
  radioSettings: RadioSettings;
  educationItems: EducationItem[];
  portfolioItems: McPortfolioItem[];
  isAdmin?: boolean;
  onNavigate: (route: PageRoute) => void;
  onSelectEducation: (item: EducationItem) => void;
  onOpenEnquiry: (type: EnquiryType) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  profile,
  radioSettings,
  educationItems,
  portfolioItems,
  isAdmin = false,
  onNavigate,
  onSelectEducation,
  onOpenEnquiry,
}) => {
  const [streamHintVisible, setStreamHintVisible] = useState(false);
  const safeStreamUrl = safeExternalUrl(radioSettings.liveStreamUrl);
  const hasStreamUrl = Boolean(safeStreamUrl);
  const stationLabel = [radioSettings.stationName, radioSettings.location]
    .filter(Boolean)
    .join(', ');

  const handleListenClick = () => {
    setStreamHintVisible(true);
  };
  const leadArticle =
    educationItems.find((item) => item.featured) ?? educationItems[0] ?? null;
  const secondaryArticles = educationItems
    .filter((item) => item.id !== leadArticle?.id)
    .slice(0, 2);
  const compactTopics = educationItems
    .filter(
      (item) =>
        item.id !== leadArticle?.id &&
        !secondaryArticles.some((sec) => sec.id === item.id)
    )
    .slice(0, 3);

  return (
    <main>
      {/* Editorial Hero Split */}
      <section className="max-w-[1200px] mx-auto px-5 md:px-8 pt-10 md:pt-16 pb-14 md:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-[#C81E2B] mb-5">
                Relationship Education · Marriage Connect · Master of Ceremonies
              </p>
              <h1 className="font-serif text-[clamp(2.15rem,4.6vw,4.1rem)] font-medium leading-[1.08] tracking-[-0.01em] text-[#171414] mb-6">
                {profile.brandTagline ||
                  'Building Healthier Relationships, One Heart at a Time.'}
              </h1>
              <p className="text-base md:text-[17px] text-[#5C5454] leading-[1.7] max-w-xl mb-8">
                A dedicated destination for practical love, relationship and marriage education,
                thoughtful introductions through Marriage Connect, and dignified event hosting.
              </p>
            </div>

            <div className="space-y-8">
              <div className="flex flex-wrap items-center gap-4 sm:gap-5">
                <button
                  type="button"
                  onClick={() => onNavigate('education')}
                  className="inline-flex items-center gap-2.5 px-6 sm:px-7 py-3 text-sm font-medium bg-[#C81E2B] text-white hover:bg-[#A61621] transition-colors cursor-pointer"
                >
                  <span>Explore Education</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="text-sm font-medium text-[#171414] hover:text-[#C81E2B] underline underline-offset-8 decoration-[#EDE4E5] hover:decoration-[#C81E2B] transition-colors cursor-pointer"
                >
                  About the Founder
                </button>
              </div>

              <div className="border-t border-[#EDE4E5] pt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5C5454]">
                <span>{profile.professionalTitles}</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <figure className="h-full flex flex-col">
              <div className="w-full h-[320px] sm:h-[440px] lg:h-full lg:min-h-[480px] overflow-hidden bg-[#FDF5F6] border border-[#EDE4E5]">
                <SafeImage
                  src={FOUNDER_HERO_PHOTO}
                  alt={`${profile.fullName} — Founder, LOVE CLINIC`}
                  className="w-full h-full object-cover object-top"
                  fallbackTitle={profile.fullName}
                  fallbackVariant="portrait"
                />
              </div>
              <figcaption className="mt-2.5 text-xs font-serif italic text-[#8A8080]">
                {profile.fullName} · Founder, LOVE CLINIC.
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Three Business Pillars — Clean Hairline Index */}
      <section className="border-t border-b border-[#EDE4E5] bg-white">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-14 md:py-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-[#8A8080] mb-2">
                Three Core Pillars
              </p>
              <h2 className="font-serif text-3xl md:text-4xl font-medium text-[#171414]">
                How LOVE CLINIC serves people
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12">
            <article className="flex flex-col justify-between pt-6 border-t border-[#171414]/20">
              <div>
                <p className="text-xs font-sans uppercase tracking-[0.14em] text-[#C81E2B] mb-3 tabular-nums">
                  01. Education
                </p>
                <h3 className="font-serif text-2xl font-medium text-[#171414] mb-3">
                  Love, Relationships &amp; Marriage Education
                </h3>
                <p className="text-sm text-[#5C5454] leading-relaxed mb-6">
                  Practical articles, video lessons, discussions, and guides designed primarily for
                  couples — while warmly welcoming singles and those preparing for marriage.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('education')}
                className="inline-flex items-center gap-2 text-sm font-medium text-[#171414] hover:text-[#C81E2B] transition-colors self-start cursor-pointer"
              >
                <span>Visit Education Library</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </article>

            <article className="flex flex-col justify-between pt-6 border-t border-[#171414]/20">
              <div>
                <p className="text-xs font-sans uppercase tracking-[0.14em] text-[#C81E2B] mb-3 tabular-nums">
                  02. Connection
                </p>
                <h3 className="font-serif text-2xl font-medium text-[#171414] mb-3">
                  Marriage Connect
                </h3>
                <p className="text-sm text-[#5C5454] leading-relaxed mb-6">
                  Personal introductions, thoughtful matchmaking initiatives, and organised
                  gatherings helping marriage-minded individuals form genuine connections.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('marriage-connect')}
                className="inline-flex items-center gap-2 text-sm font-medium text-[#171414] hover:text-[#C81E2B] transition-colors self-start cursor-pointer"
              >
                <span>Learn About Marriage Connect</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </article>

            <article className="flex flex-col justify-between pt-6 border-t border-[#171414]/20">
              <div>
                <p className="text-xs font-sans uppercase tracking-[0.14em] text-[#C81E2B] mb-3 tabular-nums">
                  03. Celebrations
                </p>
                <h3 className="font-serif text-2xl font-medium text-[#171414] mb-3">
                  Master of Ceremonies (MC)
                </h3>
                <p className="text-sm text-[#5C5454] leading-relaxed mb-6">
                  Dignified, warm, and poised hosting for wedding ceremonies, traditional marriages,
                  engagements, receptions, anniversaries, corporate events, and birthdays.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('mc-portfolio')}
                className="inline-flex items-center gap-2 text-sm font-medium text-[#171414] hover:text-[#C81E2B] transition-colors self-start cursor-pointer"
              >
                <span>View MC Portfolio</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </article>
          </div>
        </div>
      </section>

      {/* Featured Education — 3-Tier Editorial Salience */}
      <section className="max-w-[1200px] mx-auto px-5 md:px-8 py-16 md:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#EDE4E5] mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[#8A8080] mb-2">
              Latest Readings &amp; Lessons
            </p>
            <h2 className="font-serif text-3xl md:text-4xl font-medium text-[#171414]">
              From the Education Journal
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('education')}
            className="text-sm font-medium text-[#C81E2B] hover:text-[#A61621] underline underline-offset-4 self-start sm:self-auto whitespace-nowrap cursor-pointer"
          >
            View all resources
          </button>
        </div>

        {educationItems.length === 0 ? (
          <div className="py-14 px-6 text-center border border-[#EDE4E5] bg-[#FDF5F6]/50">
            <p className="font-serif text-2xl md:text-3xl text-[#171414] mb-2">
              Articles &amp; lessons coming soon
            </p>
            <p className="text-sm text-[#5C5454] max-w-lg mx-auto leading-relaxed">
              No write-ups have been published yet. New relationship education articles, video
              lessons, and discussions from {profile.fullName} will appear here once published.
            </p>
            {isAdmin && (
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className="mt-5 px-5 py-2.5 text-sm font-medium bg-[#C81E2B] text-white hover:bg-[#A61621] transition-colors cursor-pointer"
              >
                Publish Your First Write-Up
              </button>
            )}
          </div>
        ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Tier 1: Lead Story */}
          {leadArticle && (
            <article className="lg:col-span-7 flex flex-col">
              <button
                type="button"
                onClick={() => onSelectEducation(leadArticle)}
                className="group text-left flex flex-col cursor-pointer"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#FDF5F6] mb-5">
                  <SafeImage
                    src={leadArticle.imageUrl || BRAND_IMAGES.educationDialogue}
                    alt={leadArticle.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                    fallbackTitle={leadArticle.topic}
                  />
                </div>
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#5C5454] mb-2.5">
                  <span className="text-[#C81E2B] font-medium">{leadArticle.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{leadArticle.topic}</span>
                  <span aria-hidden="true">·</span>
                  <span>{leadArticle.audience}</span>
                </div>
                <h3 className="font-serif text-3xl md:text-[34px] font-medium leading-[1.15] text-[#171414] group-hover:text-[#C81E2B] transition-colors mb-3">
                  {leadArticle.title}
                </h3>
                <p className="text-sm md:text-[15px] text-[#5C5454] leading-relaxed max-w-xl mb-3">
                  {leadArticle.summary}
                </p>
                <p className="text-xs text-[#8A8080] tabular-nums">
                  {formatShortDate(leadArticle.publishedDate)} · {leadArticle.durationOrReadTime}
                </p>
              </button>
            </article>
          )}

          {/* Tier 2 & 3: Secondary Features + Archive Rows */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-8">
            <div className="space-y-8">
              {secondaryArticles.map((item) => (
                <article
                  key={item.id}
                  className="pb-8 border-b border-[#EDE4E5] last:border-b-0 last:pb-0"
                >
                  <button
                    type="button"
                    onClick={() => onSelectEducation(item)}
                    className="group text-left w-full grid grid-cols-12 gap-4 items-start cursor-pointer"
                  >
                    <div className="col-span-8">
                      <p className="text-xs text-[#5C5454] mb-1.5">
                        <span className="text-[#C81E2B] font-medium">{item.category}</span>
                        <span aria-hidden="true" className="mx-1.5">
                          ·
                        </span>
                        <span>{item.audience}</span>
                      </p>
                      <h3 className="font-serif text-xl font-medium leading-snug text-[#171414] group-hover:text-[#C81E2B] transition-colors mb-1.5">
                        {item.title}
                      </h3>
                      <p className="text-xs text-[#8A8080] tabular-nums">
                        {item.durationOrReadTime}
                      </p>
                    </div>
                    <div className="col-span-4 aspect-[4/3] bg-[#FDF5F6] overflow-hidden relative">
                      <SafeImage
                        src={item.imageUrl || BRAND_IMAGES.educationJournals}
                        alt={item.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        fallbackTitle={item.category}
                      />
                      {item.category === EducationCategory.VIDEO_LESSONS && (
                        <div className="absolute inset-0 bg-[#171414]/30 flex items-center justify-center">
                          <Play className="w-5 h-5 text-white fill-white" />
                        </div>
                      )}
                    </div>
                  </button>
                </article>
              ))}
            </div>

            {compactTopics.length > 0 && (
              <div className="border-t border-[#EDE4E5] pt-6">
                <p className="text-xs uppercase tracking-[0.14em] text-[#8A8080] mb-4">
                  More Discussions &amp; Notes
                </p>
                <div className="divide-y divide-[#EDE4E5]">
                  {compactTopics.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectEducation(item)}
                      className="w-full py-3.5 text-left group flex items-baseline justify-between gap-4 cursor-pointer"
                    >
                      <span className="font-serif text-lg text-[#171414] group-hover:text-[#C81E2B] transition-colors">
                        {item.title}
                      </span>
                      <span className="text-xs text-[#8A8080] shrink-0">{item.category}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
        )}
      </section>

      {/* Live Founder Spotlight */}
      <section className="border-t border-b border-[#EDE4E5] bg-[#FDF5F6]/55">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-16 md:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-4 w-full max-w-[360px] mx-auto lg:mx-0">
              <FounderPortrait
                photoUrl={profile.profilePhotoUrl}
                fullName={profile.fullName}
                onEditHintClick={
                  isAdmin || !profile.profilePhotoUrl ? () => onNavigate('admin') : undefined
                }
              />
            </div>

            <div className="lg:col-span-8">
              <p className="text-xs uppercase tracking-[0.16em] text-[#C81E2B] mb-3">
                Meet the Founder
              </p>
              <h2 className="font-serif text-3xl md:text-5xl font-medium text-[#171414] mb-3">
                {profile.fullName}
              </h2>
              <p className="text-sm font-medium text-[#5C5454] mb-6">
                {profile.professionalTitles}
              </p>
              <p className="text-[15px] md:text-base text-[#171414]/90 leading-[1.8] max-w-2xl mb-4">
                {profile.biography}
              </p>
              <p className="text-[15px] md:text-base text-[#5C5454] leading-[1.8] max-w-2xl mb-8">
                {profile.professionalBackground}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="inline-flex items-center gap-2 text-sm font-medium text-[#C81E2B] hover:text-[#A61621] underline underline-offset-8 transition-colors cursor-pointer"
              >
                <span>Read Full Introduction &amp; Profile</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Radio & Broadcasting — ON AIR Section */}
      <section className="border-b border-[#EDE4E5] bg-[#171414] text-white">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-16 md:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="flex items-center gap-2.5 text-xs uppercase tracking-[0.18em] text-[#F2A6AC]">
                <Radio className="w-4 h-4 text-[#C81E2B]" />
                <span>Radio &amp; Broadcasting</span>
              </div>

              <div>
                <h2 className="font-serif text-[clamp(1.75rem,3.6vw,2.65rem)] font-medium leading-[1.12] tracking-[0.01em] text-white uppercase mb-3 break-words">
                  ON AIR WITH {profile.fullName}
                </h2>
                <p className="font-serif italic text-lg md:text-xl text-white/80">
                  {radioSettings.subtitle ||
                    'Engaging conversations, meaningful discussions and inspiring perspectives.'}
                </p>
              </div>

              <p className="text-sm md:text-[15px] text-white/75 leading-[1.8] max-w-xl">
                Hosting regular radio broadcasts covering news and current affairs, politics and
                public affairs, Igbo culture and heritage, as well as love, relationships and
                marriage — bringing candid insight and practical perspective straight to listeners.
              </p>

              {/* Station & Regular Schedule */}
              <div className="border-t border-white/15 pt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[#F2A6AC] mb-1.5 flex items-center gap-1.5">
                    <Mic className="w-3.5 h-3.5" />
                    <span>Broadcasting Station</span>
                  </p>
                  <p className="font-serif text-xl md:text-2xl font-medium text-white uppercase tracking-[0.02em]">
                    {stationLabel || radioSettings.stationName}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[#F2A6AC] mb-1.5">
                    Regular Programme Days
                  </p>
                  <ul className="space-y-1 text-sm md:text-[15px] text-white">
                    {radioSettings.schedule.map((slot) => (
                      <li key={slot.id} className="tabular-nums">
                        <span className="font-medium">{slot.day}</span>
                        <span className="text-white/60 mx-2">—</span>
                        <span>{slot.time}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-5">
                {safeStreamUrl ? (
                  <a
                    href={safeStreamUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 px-7 py-3 text-sm font-medium bg-[#C81E2B] text-white hover:bg-[#A61621] transition-colors"
                  >
                    <Headphones className="w-4 h-4" />
                    <span>Listen to the Programme</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={handleListenClick}
                    className="inline-flex items-center gap-2.5 px-7 py-3 text-sm font-medium bg-[#C81E2B] text-white hover:bg-[#A61621] transition-colors cursor-pointer"
                  >
                    <Headphones className="w-4 h-4" />
                    <span>Listen to the Programme</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onNavigate('radio')}
                  className="inline-flex items-center gap-2 text-sm font-medium text-white hover:text-[#F2A6AC] underline underline-offset-8 decoration-white/30 hover:decoration-[#F2A6AC] transition-colors cursor-pointer"
                >
                  <span>Radio Programmes</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {streamHintVisible && !hasStreamUrl && (
                <p
                  role="status"
                  className="text-xs text-white/85 border border-white/20 bg-white/5 px-4 py-3 max-w-xl leading-relaxed"
                >
                  No live online streaming link has been added yet. Tune in live on{' '}
                  <span className="font-medium text-white">{stationLabel}</span> during regular
                  programme hours. The owner can connect an official streaming URL anytime in the
                  Admin Dashboard.
                </p>
              )}
            </div>

            <div className="lg:col-span-5">
              <figure className="space-y-2.5">
                <div className="aspect-[4/3] w-full overflow-hidden bg-white/5 border border-white/10">
                  <SafeImage
                    src={BRAND_IMAGES.radioStudio}
                    alt={`${profile.fullName} live on air in the radio studio`}
                    className="w-full h-full object-cover object-top"
                    fallbackVariant="radio"
                    theme="dark"
                    fallbackTitle={stationLabel || radioSettings.stationName}
                    fallbackSubtitle="Upload your radio studio or on-air photograph in the Admin Dashboard."
                  />
                </div>
                <figcaption className="text-xs font-serif italic text-white/60">
                  Live on {stationLabel} · Conversations that inform, encourage, and connect.
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* Marriage Connect & MC Highlights Dual Showcase */}
      <section className="max-w-[1200px] mx-auto px-5 md:px-8 py-16 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-14">
          {/* Marriage Connect Feature */}
          <div className="flex flex-col">
            <div className="mb-6">
              <McPhotoSlider
                baseSlides={MARRIAGE_CONNECT_SLIDER_PHOTOS}
                aspectClassName="aspect-[4/3] sm:aspect-[16/10]"
                showCaption={false}
                ariaLabel="Marriage Connect photo showcase"
                itemLabel="Marriage Connect photo"
                fallbackTitle="Marriage Connect"
                fallbackVariant="connect"
              />
            </div>
            <p className="text-xs uppercase tracking-[0.16em] text-[#C81E2B] mb-2">
              Marriage Connect
            </p>
            <h2 className="font-serif text-3xl font-medium text-[#171414] mb-3">
              {profile.marriageConnectHeadline}
            </h2>
            <p className="text-sm md:text-[15px] text-[#5C5454] leading-relaxed mb-6">
              {profile.marriageConnectDescription}
            </p>
            <div className="flex flex-wrap items-center gap-5 mt-auto">
              <button
                type="button"
                onClick={() => onNavigate('marriage-connect')}
                className="px-6 py-2.5 text-sm font-medium bg-[#171414] text-white hover:bg-[#C81E2B] transition-colors cursor-pointer"
              >
                Explore Marriage Connect
              </button>
              <button
                type="button"
                onClick={() => onOpenEnquiry(EnquiryType.MARRIAGE_CONNECT)}
                className="text-sm font-medium text-[#C81E2B] hover:text-[#A61621] underline underline-offset-4 cursor-pointer"
              >
                Make an enquiry
              </button>
            </div>
          </div>

          {/* MC Portfolio Feature */}
          <div className="flex flex-col">
            <div className="mb-6">
              <McPhotoSlider
                aspectClassName="aspect-[4/3] sm:aspect-[16/10]"
                showCaption={false}
                extraSlides={portfolioItems
                  .filter((item) => item.imageUrl)
                  .map((item) => ({
                    src: item.imageUrl,
                    alt: item.title,
                    caption: `${item.title}${item.location ? ` · ${item.location}` : ''}`,
                  }))}
              />
            </div>
            <p className="text-xs uppercase tracking-[0.16em] text-[#C81E2B] mb-2">
              Master of Ceremonies (MC)
            </p>
            <h2 className="font-serif text-3xl font-medium text-[#171414] mb-3">
              Hosting weddings and milestone celebrations with poise
            </h2>
            <p className="text-sm md:text-[15px] text-[#5C5454] leading-relaxed mb-6">
              From traditional marriages and church weddings to anniversaries, corporate events,
              and birthdays — every gathering is guided with warmth, confidence, and excellence.
            </p>
            <div className="flex flex-wrap items-center gap-5 mt-auto">
              <button
                type="button"
                onClick={() => onNavigate('mc-portfolio')}
                className="px-6 py-2.5 text-sm font-medium bg-[#171414] text-white hover:bg-[#C81E2B] transition-colors cursor-pointer"
              >
                View MC Portfolio
              </button>
              <button
                type="button"
                onClick={() => onOpenEnquiry(EnquiryType.MC_BOOKING)}
                className="text-sm font-medium text-[#C81E2B] hover:text-[#A61621] underline underline-offset-4 cursor-pointer"
              >
                Booking enquiry
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};
