import React, { useMemo, useState } from 'react';
import { Play, Search, Trash2, X } from 'lucide-react';
import {
  AudienceType,
  EducationCategory,
  EducationItem,
  RELATIONSHIP_TOPICS,
} from '../types';
import { BRAND_IMAGES } from '../data/defaultData';
import { SafeImage } from './SafeImage';
import { PostEngagement } from './PostEngagement';
import {
  formatShortDate,
  isDirectVideoUrl,
  parseEmbedVideoUrl,
  safeExternalUrl,
} from '../utils/storage';

interface EducationPageProps {
  items: EducationItem[];
  selectedItem: EducationItem | null;
  isAdmin?: boolean;
  adminName?: string;
  onSelectItem: (item: EducationItem | null) => void;
  onDeletePost?: (id: string) => Promise<void>;
}

const CATEGORY_OPTIONS = ['All', ...Object.values(EducationCategory)] as const;
const AUDIENCE_OPTIONS = ['All', ...Object.values(AudienceType)] as const;

export const EducationPage: React.FC<EducationPageProps> = ({
  items,
  selectedItem,
  isAdmin = false,
  adminName,
  onSelectItem,
  onDeletePost,
}) => {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [category, setCategory] = useState<string>('All');
  const [topic, setTopic] = useState<string>('All');
  const [audience, setAudience] = useState<string>('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (topic !== 'All' && item.topic !== topic) return false;
      if (audience !== 'All' && item.audience !== audience) return false;
      if (
        q &&
        !`${item.title} ${item.summary} ${item.topic} ${item.category}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [items, category, topic, audience, query]);

  const hasFilters =
    category !== 'All' || topic !== 'All' || audience !== 'All' || query.trim().length > 0;

  const resetFilters = () => {
    setCategory('All');
    setTopic('All');
    setAudience('All');
    setQuery('');
  };

  const embedUrl = selectedItem ? parseEmbedVideoUrl(selectedItem.videoUrl) : null;
  const safeVideoUrl = selectedItem ? safeExternalUrl(selectedItem.videoUrl) : null;
  const isUploadedVideo = selectedItem ? isDirectVideoUrl(selectedItem.videoUrl) : false;

  const handleConfirmDelete = async (id: string) => {
    if (!onDeletePost || deleting) return;
    setDeleting(true);
    try {
      await onDeletePost(id);
      setConfirmDeleteId(null);
      onSelectItem(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <main className="max-w-[1200px] mx-auto px-5 md:px-8 pt-12 md:pt-16 pb-10">
      {/* Header */}
      <header className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-10 border-b border-[#EDE4E5] mb-10 items-end">
        <div className="lg:col-span-8">
          <p className="text-xs uppercase tracking-[0.16em] text-[#C81E2B] mb-3">
            Pillar 01 · Educational Platform
          </p>
          <h1 className="font-serif text-[clamp(2.4rem,4.2vw,3.75rem)] font-medium leading-[1.08] text-[#171414] mb-4">
            Love, Relationships &amp; Marriage Education
          </h1>
          <p className="text-base text-[#5C5454] leading-relaxed max-w-2xl">
            The educational heart of LOVE CLINIC. Written and curated primarily for couples —
            while warmly welcoming singles and people preparing for marriage.
          </p>
        </div>
        <div className="lg:col-span-4 aspect-[4/3] overflow-hidden bg-[#FDF5F6] border border-[#EDE4E5] hidden lg:block">
          <SafeImage
            src={BRAND_IMAGES.educationJournals}
            alt="Education Library editorial frame"
            className="w-full h-full object-cover"
            fallbackTitle="Education Library"
            fallbackSubtitle="Upload your chosen relationship photographs in Admin."
          />
        </div>
      </header>

      {/* Filter Toolbar */}
      <section className="space-y-4 pb-8 border-b border-[#EDE4E5] mb-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="w-full sm:w-auto flex items-center gap-1 p-1 bg-[#FDF5F6] overflow-x-auto max-w-full">
            {CATEGORY_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setCategory(opt)}
                className={`px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  category === opt
                    ? 'bg-white text-[#171414] shadow-xs'
                    : 'text-[#5C5454] hover:text-[#171414]'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#8A8080] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search articles & lessons..."
              aria-label="Search educational library"
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#EDE4E5] text-[#171414] placeholder:text-[#8A8080]"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 sm:gap-4">
          <div className="flex items-center gap-2 min-w-0 w-full sm:w-auto">
            <label htmlFor="topic-filter" className="text-xs text-[#5C5454] shrink-0">
              Topic
            </label>
            <select
              id="topic-filter"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="flex-1 sm:flex-initial min-w-0 max-w-full px-3 py-2 text-xs bg-white border border-[#EDE4E5] text-[#171414]"
            >
              <option value="All">All 10 Core Topics</option>
              {RELATIONSHIP_TOPICS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 min-w-0 w-full sm:w-auto">
            <label htmlFor="audience-filter" className="text-xs text-[#5C5454] shrink-0">
              Audience
            </label>
            <select
              id="audience-filter"
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              className="flex-1 sm:flex-initial min-w-0 max-w-full px-3 py-2 text-xs bg-white border border-[#EDE4E5] text-[#171414]"
            >
              {AUDIENCE_OPTIONS.map((a) => (
                <option key={a} value={a}>
                  {a === 'All' ? 'All Audiences' : a}
                </option>
              ))}
            </select>
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-medium text-[#C81E2B] hover:text-[#A61621] underline underline-offset-4 cursor-pointer"
            >
              Reset filters
            </button>
          )}

          <span className="ml-auto text-xs text-[#8A8080] tabular-nums">
            {filtered.length} {filtered.length === 1 ? 'entry' : 'entries'}
          </span>
        </div>
      </section>

      {/* Core Topics Quick Directory */}
      <section className="mb-12">
        <p className="text-xs uppercase tracking-[0.14em] text-[#8A8080] mb-3">
          Core Educational Themes
        </p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-[#5C5454]">
          {RELATIONSHIP_TOPICS.map((t, index) => {
            const active = topic === t;
            return (
              <React.Fragment key={t}>
                <button
                  type="button"
                  onClick={() => setTopic(active ? 'All' : t)}
                  className={`transition-colors cursor-pointer ${
                    active
                      ? 'text-[#C81E2B] font-semibold underline underline-offset-4'
                      : 'hover:text-[#171414]'
                  }`}
                >
                  {t}
                </button>
                {index < RELATIONSHIP_TOPICS.length - 1 && (
                  <span aria-hidden="true" className="text-[#DECFCF]">
                    ·
                  </span>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </section>

      {/* Results Grid */}
      {items.length === 0 ? (
        <div className="py-20 px-6 text-center border border-[#EDE4E5] bg-white">
          <p className="text-xs uppercase tracking-[0.16em] text-[#C81E2B] mb-2">
            Education Library
          </p>
          <p className="font-serif text-2xl md:text-3xl text-[#171414] mb-3">
            No write-ups published yet
          </p>
          <p className="text-sm text-[#5C5454] max-w-md mx-auto leading-relaxed">
            New articles, video lessons, discussions, and relationship resources authored by the
            founder will appear here as soon as they are published.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center border border-[#EDE4E5] bg-white">
          <p className="font-serif text-2xl text-[#171414] mb-2">
            No matching lessons found
          </p>
          <p className="text-sm text-[#5C5454] mb-5">
            Try clearing your filters or searching a different relationship topic.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-5 py-2.5 text-sm font-medium bg-[#C81E2B] text-white hover:bg-[#A61621] cursor-pointer"
          >
            Show All Content
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
          {filtered.map((item) => (
            <article key={item.id} className="flex flex-col border-b border-[#EDE4E5] pb-7">
              <button
                type="button"
                onClick={() => onSelectItem(item)}
                className="group text-left flex flex-col h-full cursor-pointer"
              >
                {item.imageUrl ? (
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#FDF5F6] mb-4 relative">
                    <SafeImage
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      fallbackTitle={item.topic}
                    />
                    {item.category === EducationCategory.VIDEO_LESSONS && (
                      <div className="absolute inset-0 bg-[#171414]/30 flex items-center justify-center">
                        <div className="w-11 h-11 rounded-full bg-white/90 text-[#C81E2B] flex items-center justify-center">
                          <Play className="w-4 h-4 fill-[#C81E2B] ml-0.5" />
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="h-[1px] bg-[#171414]/15 mb-4" />
                )}

                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#5C5454] mb-2">
                  <span className="text-[#C81E2B] font-medium">{item.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.audience}</span>
                </div>

                <h2 className="font-serif text-2xl font-medium leading-snug text-[#171414] group-hover:text-[#C81E2B] transition-colors mb-2.5">
                  {item.title}
                </h2>
                <p className="text-sm text-[#5C5454] leading-relaxed mb-4 flex-1">
                  {item.summary}
                </p>

                <div className="text-xs text-[#8A8080] flex items-center justify-between pt-1 tabular-nums">
                  <span>{item.topic}</span>
                  <span className="shrink-0 ml-2">{item.durationOrReadTime}</span>
                </div>
              </button>
            </article>
          ))}
        </div>
      )}

      {/* Editorial Reader / Video Lesson Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#171414]/60 backdrop-blur-[2px]"
          onClick={() => onSelectItem(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reader-title"
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#FFFFFF] border border-[#EDE4E5] p-6 md:p-10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#EDE4E5] mb-6">
              <div className="text-xs text-[#5C5454] flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="text-[#C81E2B] font-medium">{selectedItem.category}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedItem.topic}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedItem.audience}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {isAdmin && onDeletePost && (
                  confirmDeleteId === selectedItem.id ? (
                    <button
                      type="button"
                      disabled={deleting}
                      onClick={() => handleConfirmDelete(selectedItem.id)}
                      className="px-2.5 py-1 text-xs font-medium bg-[#9F1239] text-white hover:bg-[#881337] cursor-pointer disabled:opacity-60"
                    >
                      {deleting ? 'Deleting...' : 'Confirm delete'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(selectedItem.id)}
                      aria-label="Delete post"
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#9F1239] border border-[#FECACA] bg-[#FEF2F2] hover:bg-[#FEE2E2] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete post</span>
                    </button>
                  )
                )}
                <button
                  type="button"
                  aria-label="Close reader"
                  onClick={() => {
                    setConfirmDeleteId(null);
                    onSelectItem(null);
                  }}
                  className="w-8 h-8 inline-flex items-center justify-center text-[#5C5454] hover:text-[#171414] shrink-0 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <h2
              id="reader-title"
              className="font-serif text-3xl md:text-4xl font-medium leading-[1.12] text-[#171414] mb-3"
            >
              {selectedItem.title}
            </h2>
            <p className="text-xs text-[#8A8080] mb-7 tabular-nums">
              {formatShortDate(selectedItem.publishedDate)}
              {selectedItem.durationOrReadTime
                ? ` · ${selectedItem.durationOrReadTime}`
                : ''}
            </p>

            {embedUrl ? (
              <div className="aspect-video w-full bg-[#171414] mb-8 overflow-hidden">
                <iframe
                  src={embedUrl}
                  title={selectedItem.title}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : isUploadedVideo && safeVideoUrl ? (
              <div className="aspect-video w-full bg-black mb-8 overflow-hidden">
                <video
                  src={safeVideoUrl}
                  controls
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-contain bg-black"
                />
              </div>
            ) : selectedItem.imageUrl ? (
              <div className="aspect-[16/10] w-full bg-[#FDF5F6] mb-8 overflow-hidden">
                <SafeImage
                  src={selectedItem.imageUrl}
                  alt={selectedItem.title}
                  className="w-full h-full object-cover"
                  fallbackTitle={selectedItem.topic}
                />
              </div>
            ) : null}

            {safeVideoUrl && !embedUrl && !isUploadedVideo && (
              <div className="mb-6 pb-4 border-b border-[#EDE4E5]">
                <a
                  href={safeVideoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#C81E2B] hover:text-[#A61621] underline underline-offset-4"
                >
                  <Play className="w-4 h-4" />
                  <span>Open Video Lesson</span>
                </a>
              </div>
            )}

            <div className="space-y-5 text-[16px] leading-[1.82] text-[#171414]/90 max-w-prose">
              {selectedItem.content.split(/\n\s*\n/).map((para, i) => (
                <p key={i} className="whitespace-pre-line">
                  {para}
                </p>
              ))}
            </div>

            {selectedItem.reflectionPrompts && selectedItem.reflectionPrompts.length > 0 && (
              <section className="mt-10 pt-7 border-t border-[#EDE4E5]">
                <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#C81E2B] mb-4">
                  Reflection &amp; Discussion Prompts
                </h3>
                <ul className="space-y-2.5 text-sm text-[#5C5454] leading-relaxed">
                  {selectedItem.reflectionPrompts.map((prompt, idx) => (
                    <li key={idx} className="flex gap-3">
                      <span className="text-[#8A8080] tabular-nums shrink-0">
                        0{idx + 1}.
                      </span>
                      <span>{prompt}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <PostEngagement
              postId={selectedItem.id}
              isAdmin={isAdmin}
              adminName={adminName}
            />
          </div>
        </div>
      )}
    </main>
  );
};
