import React, { useState } from 'react';
import { ArrowRight, Headphones, Mic, Play, Radio } from 'lucide-react';
import {
  EnquiryType,
  FounderProfile,
  RadioProgramme,
  RadioSettings,
} from '../types';
import { BRAND_IMAGES } from '../data/defaultData';
import { SafeImage } from './SafeImage';
import {
  formatShortDate,
  isDirectVideoUrl,
  parseEmbedVideoUrl,
  safeExternalUrl,
} from '../utils/storage';

interface RadioProgrammesPageProps {
  profile: FounderProfile;
  radioSettings: RadioSettings;
  programmes: RadioProgramme[];
  onOpenEnquiry: (type: EnquiryType) => void;
}

export const RadioProgrammesPage: React.FC<RadioProgrammesPageProps> = ({
  profile,
  radioSettings,
  programmes,
  onOpenEnquiry,
}) => {
  const [streamHintVisible, setStreamHintVisible] = useState(false);

  const published = programmes.filter((item) => item.published);
  const currentHighlights = published.filter((item) => !item.isArchive);
  const archivedProgrammes = published.filter((item) => item.isArchive);
  const safeStreamUrl = safeExternalUrl(radioSettings.liveStreamUrl);
  const hasStreamUrl = Boolean(safeStreamUrl);

  const handleListenClick = () => {
    setStreamHintVisible(true);
  };

  const renderProgrammeCard = (item: RadioProgramme) => {
    const videoEmbed = parseEmbedVideoUrl(item.videoUrl);
    const safeAudioUrl = safeExternalUrl(item.audioUrl);
    const safeVideoUrl = safeExternalUrl(item.videoUrl);
    const isUploadedVideo = isDirectVideoUrl(item.videoUrl);
    const isDirectAudio = Boolean(
      safeAudioUrl &&
        (/\.(mp3|wav|ogg|m4a)(\?|#|$)/i.test(safeAudioUrl) ||
          (safeAudioUrl.includes('firebasestorage.googleapis.com') &&
            (safeAudioUrl.includes('/audio/') || safeAudioUrl.includes('%2Faudio%2F'))))
    );
    return (
      <article
        key={item.id}
        className="bg-white border border-[#EDE4E5] flex flex-col overflow-hidden"
      >
        {videoEmbed ? (
          <div className="aspect-video w-full bg-[#171414]">
            <iframe
              src={videoEmbed}
              title={item.title}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : isUploadedVideo && safeVideoUrl ? (
          <div className="aspect-video w-full bg-black overflow-hidden">
            <video
              src={safeVideoUrl}
              controls
              playsInline
              preload="metadata"
              className="w-full h-full object-contain bg-black"
            />
          </div>
        ) : item.imageUrl ? (
          <div className="aspect-[16/10] w-full bg-[#FDF5F6] overflow-hidden">
            <SafeImage
              src={item.imageUrl}
              alt={item.title}
              className="w-full h-full object-cover object-top"
              fallbackTitle={item.title}
              fallbackVariant="event"
            />
          </div>
        ) : null}

        <div className="p-6 flex flex-col flex-1">
          <div className="text-xs text-[#5C5454] mb-2 flex flex-wrap items-center gap-x-2">
            {item.topic && <span className="text-[#C81E2B] font-medium">{item.topic}</span>}
            {item.topic && item.broadcastDate && <span aria-hidden="true">·</span>}
            {item.broadcastDate && (
              <span className="tabular-nums">{formatShortDate(item.broadcastDate)}</span>
            )}
          </div>
          <h3 className="font-serif text-2xl font-medium text-[#171414] mb-2.5">
            {item.title}
          </h3>
          <p className="text-sm text-[#5C5454] leading-relaxed mb-5 flex-1 whitespace-pre-line">
            {item.description}
          </p>

          {(safeAudioUrl || (safeVideoUrl && !videoEmbed && !isUploadedVideo)) && (
            <div className="pt-4 border-t border-[#EDE4E5] space-y-3">
              {safeAudioUrl && (
                <div>
                  {isDirectAudio ? (
                    <audio controls className="w-full h-10" src={safeAudioUrl}>
                      Your browser does not support embedded audio playback.
                    </audio>
                  ) : (
                    <a
                      href={safeAudioUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-xs font-medium text-[#C81E2B] hover:text-[#A61621] underline underline-offset-4"
                    >
                      <Headphones className="w-4 h-4" />
                      <span>Listen to Audio Recording</span>
                    </a>
                  )}
                </div>
              )}

              {safeVideoUrl && !videoEmbed && !isUploadedVideo && (
                <a
                  href={safeVideoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-xs font-medium text-[#C81E2B] hover:text-[#A61621] underline underline-offset-4"
                >
                  <Play className="w-4 h-4" />
                  <span>Watch Programme Video</span>
                </a>
              )}
            </div>
          )}
        </div>
      </article>
    );
  };

  return (
    <main>
      {/* Hero Banner */}
      <section className="max-w-[1200px] mx-auto px-5 md:px-8 pt-12 md:pt-16 pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#C81E2B] mb-4">
              <Radio className="w-3.5 h-3.5" />
              <span>Radio &amp; Broadcasting</span>
            </p>
            <h1 className="font-serif text-[clamp(1.95rem,4.4vw,3.85rem)] font-medium leading-[1.08] text-[#171414] mb-4 uppercase break-words">
              On Air With {profile.fullName}
            </h1>
            <p className="font-serif italic text-xl text-[#C81E2B] mb-5">
              {radioSettings.subtitle}
            </p>
            <p className="text-base text-[#5C5454] leading-[1.78] max-w-xl mb-8">
              {radioSettings.broadcasterBio}
            </p>

            <div className="flex flex-wrap items-center gap-4">
              {safeStreamUrl ? (
                <a
                  href={safeStreamUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-7 py-3 text-sm font-medium bg-[#C81E2B] text-white hover:bg-[#A61621] transition-colors"
                >
                  <Headphones className="w-4 h-4" />
                  <span>Listen to the Programme</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={handleListenClick}
                  className="inline-flex items-center gap-2 px-7 py-3 text-sm font-medium bg-[#C81E2B] text-white hover:bg-[#A61621] transition-colors cursor-pointer"
                >
                  <Headphones className="w-4 h-4" />
                  <span>Listen to the Programme</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onOpenEnquiry(EnquiryType.SPEAKING)}
                className="inline-flex items-center gap-2 text-sm font-medium text-[#171414] hover:text-[#C81E2B] underline underline-offset-8 decoration-[#EDE4E5] hover:decoration-[#C81E2B] transition-colors cursor-pointer"
              >
                <span>Invite for Appearances &amp; Interviews</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {streamHintVisible && !hasStreamUrl && (
              <p className="mt-4 text-xs text-[#5C5454] bg-[#FDF5F6] border border-[#EDE4E5] px-4 py-2.5 max-w-md">
                A live-stream link has not been added yet. Tune in on{' '}
                <strong className="text-[#171414]">
                  {radioSettings.stationName}
                  {radioSettings.location ? `, ${radioSettings.location}` : ''}
                </strong>{' '}
                or add the streaming link anytime in the Admin Dashboard.
              </p>
            )}
          </div>

          <div className="lg:col-span-6">
            <div className="w-full h-[320px] sm:h-[400px] lg:h-full overflow-hidden bg-[#171414] border border-[#EDE4E5]">
              <SafeImage
                src={BRAND_IMAGES.radioStudio}
                alt={`${profile.fullName} live on air in the broadcast studio`}
                className="w-full h-full object-cover object-top"
                fallbackVariant="radio"
                theme="dark"
                fallbackTitle={radioSettings.stationName}
                fallbackSubtitle="Upload your real on-air or studio photo in the Admin Dashboard."
              />
            </div>
          </div>
        </div>
      </section>

      {/* Station Schedule & Topics Strip */}
      <section className="border-t border-b border-[#EDE4E5] bg-[#FDF5F6]">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <p className="text-xs uppercase tracking-[0.16em] text-[#C81E2B] mb-2">
              Broadcast Station
            </p>
            <h2 className="font-serif text-3xl md:text-4xl font-medium text-[#171414] mb-1">
              {radioSettings.stationName}
              {radioSettings.location ? `, ${radioSettings.location.toUpperCase()}` : ''}
            </h2>
            {radioSettings.frequency && (
              <p className="text-xs text-[#5C5454] mb-6">
                Frequency: {radioSettings.frequency}
              </p>
            )}

            <p className="text-xs uppercase tracking-[0.14em] text-[#8A8080] mb-3">
              Regular Programme Days
            </p>
            <ul className="divide-y divide-[#EDE4E5] border-t border-b border-[#EDE4E5] bg-white">
              {radioSettings.schedule.map((slot) => (
                <li
                  key={slot.id}
                  className="px-5 py-3.5 flex items-center justify-between gap-4 text-sm"
                >
                  <span className="font-medium text-[#171414]">{slot.day}</span>
                  <span className="text-[#C81E2B] font-medium tabular-nums">{slot.time}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-7 lg:pl-8 lg:border-l border-[#EDE4E5]">
            <p className="text-xs uppercase tracking-[0.16em] text-[#C81E2B] mb-2">
              Programme Themes
            </p>
            <h2 className="font-serif text-3xl font-medium text-[#171414] mb-6">
              Topics Discussed On Air
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
              {radioSettings.topics.map((topic, idx) => (
                <div
                  key={`${topic}-${idx}`}
                  className="py-3 border-b border-[#EDE4E5] flex items-baseline gap-3"
                >
                  <span className="text-xs text-[#C81E2B] tabular-nums shrink-0">
                    0{idx + 1}.
                  </span>
                  <span className="text-[15px] text-[#171414]">{topic}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Programme Highlights */}
      <section className="max-w-[1200px] mx-auto px-5 md:px-8 py-16">
        <div className="pb-6 border-b border-[#EDE4E5] mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[#8A8080] mb-2">
              Broadcast Media
            </p>
            <h2 className="font-serif text-3xl md:text-4xl font-medium text-[#171414]">
              Programme Highlights, Photos &amp; Recordings
            </h2>
          </div>
        </div>

        {currentHighlights.length === 0 ? (
          <div className="py-16 px-6 text-center border border-[#EDE4E5] bg-white">
            <Mic className="w-8 h-8 text-[#C81E2B]/45 mx-auto mb-3" strokeWidth={1.35} />
            <h3 className="font-serif text-2xl text-[#171414] mb-2">
              No programme highlights uploaded yet
            </h3>
            <p className="text-sm text-[#5C5454] max-w-md mx-auto leading-relaxed">
              Studio photographs, audio recordings, video clips, and episode highlights will
              appear here as soon as the owner publishes them from the Admin Dashboard.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {currentHighlights.map(renderProgrammeCard)}
          </div>
        )}
      </section>

      {/* Past Programmes Archive */}
      <section className="border-t border-[#EDE4E5] bg-[#FDF5F6]/50">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-16">
          <div className="pb-6 border-b border-[#EDE4E5] mb-10">
            <p className="text-xs uppercase tracking-[0.16em] text-[#8A8080] mb-2">
              Archive
            </p>
            <h2 className="font-serif text-3xl md:text-4xl font-medium text-[#171414]">
              Past Programmes Archive
            </h2>
          </div>

          {archivedProgrammes.length === 0 ? (
            <div className="py-12 px-6 text-center border border-[#EDE4E5] bg-white">
              <p className="font-serif text-xl text-[#171414] mb-1.5">
                Archive is currently empty
              </p>
              <p className="text-sm text-[#5C5454] max-w-md mx-auto">
                Past broadcasts marked for the archive will be listed here once added and
                published through the Admin Dashboard.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {archivedProgrammes.map(renderProgrammeCard)}
            </div>
          )}
        </div>
      </section>

      {/* Appearances & Speaking CTA */}
      <section className="max-w-[1200px] mx-auto px-5 md:px-8 pt-16">
        <div className="border border-[#EDE4E5] bg-white p-8 md:p-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <p className="text-xs uppercase tracking-[0.16em] text-[#C81E2B] mb-2">
              Media &amp; Speaking
            </p>
            <h2 className="font-serif text-3xl font-medium text-[#171414] mb-2">
              Invite {profile.fullName} for radio appearances, interviews or speaking engagements
            </h2>
            <p className="text-sm text-[#5C5454] leading-relaxed">
              Reach out for live interviews, panel conversations, relationship coaching talks,
              Igbo cultural commentary, or media collaborations.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenEnquiry(EnquiryType.SPEAKING)}
            className="w-full sm:w-auto px-7 py-3.5 text-sm font-medium bg-[#C81E2B] text-white hover:bg-[#A61621] transition-colors sm:whitespace-nowrap shrink-0 cursor-pointer"
          >
            Send Appearance Enquiry
          </button>
        </div>
      </section>
    </main>
  );
};
