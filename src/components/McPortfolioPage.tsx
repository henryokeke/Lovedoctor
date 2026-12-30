import React, { useMemo, useState } from 'react';
import { Check, Play, X } from 'lucide-react';
import {
  EnquiryType,
  MC_EVENT_TYPES,
  McMediaType,
  McPortfolioItem,
} from '../types';
import { SafeImage } from './SafeImage';
import { McPhotoSlider } from './McPhotoSlider';
import {
  formatShortDate,
  isDirectVideoUrl,
  parseEmbedVideoUrl,
  safeExternalUrl,
} from '../utils/storage';
import { submitEnquiryToCloud } from '../services/firestoreService';

interface McPortfolioPageProps {
  items: McPortfolioItem[];
}

export const McPortfolioPage: React.FC<McPortfolioPageProps> = ({ items }) => {
  const [mediaFilter, setMediaFilter] = useState<'All' | McMediaType>('All');
  const [eventFilter, setEventFilter] = useState<string>('All');
  const [selectedItem, setSelectedItem] = useState<McPortfolioItem | null>(null);

  // Booking form state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [eventType, setEventType] = useState<string>(MC_EVENT_TYPES[0]);
  const [eventDate, setEventDate] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (mediaFilter !== 'All' && item.mediaType !== mediaFilter) return false;
      if (eventFilter !== 'All' && item.eventType !== eventFilter) return false;
      return true;
    });
  }, [items, mediaFilter, eventFilter]);

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 5) {
      setError('Please tell us a little about your event.');
      return;
    }

    setSubmitting(true);
    try {
      await submitEnquiryToCloud({
        type: EnquiryType.MC_BOOKING,
        fullName,
        email,
        phone,
        location,
        eventType,
        eventDate,
        message,
      });
      setSubmitted(true);
      setFullName('');
      setEmail('');
      setPhone('');
      setLocation('');
      setEventDate('');
      setMessage('');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to send booking enquiry right now.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const embedUrl = selectedItem ? parseEmbedVideoUrl(selectedItem.videoUrl) : null;
  const safeVideoUrl = selectedItem ? safeExternalUrl(selectedItem.videoUrl) : null;
  const isUploadedVideo = selectedItem ? isDirectVideoUrl(selectedItem.videoUrl) : false;

  return (
    <main>
      {/* Hero Banner */}
      <section className="max-w-[1200px] mx-auto px-5 md:px-8 pt-12 md:pt-16 pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-center">
            <p className="text-xs uppercase tracking-[0.16em] text-[#C81E2B] mb-4">
              Pillar 03 · Event Hosting
            </p>
            <h1 className="font-serif text-[clamp(2.4rem,4.2vw,3.75rem)] font-medium leading-[1.08] text-[#171414] mb-5">
              Master of Ceremonies (MC)
            </h1>
            <p className="text-base text-[#5C5454] leading-[1.75] mb-6">
              Guiding weddings, traditional marriages, and memorable occasions with professionalism,
              confidence, warmth, and cultural grace — so hosts and families can simply enjoy the
              moment.
            </p>
            <a
              href="#mc-booking"
              className="self-start px-6 py-3 text-sm font-medium bg-[#C81E2B] text-white hover:bg-[#A61621] transition-colors"
            >
              Check Date &amp; Enquire
            </a>
          </div>
          <div className="lg:col-span-7">
            <McPhotoSlider
              aspectClassName="aspect-[4/3]"
              showCaption={true}
              extraSlides={items
                .filter((i) => i.imageUrl)
                .map((i) => ({
                  src: i.imageUrl,
                  alt: i.title,
                  caption: `${i.title}${i.location ? ` · ${i.location}` : ''}`,
                }))}
            />
          </div>
        </div>
      </section>

      {/* Events Hosted Strip */}
      <section className="border-t border-b border-[#EDE4E5] bg-white">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-10">
          <p className="text-xs uppercase tracking-[0.14em] text-[#8A8080] mb-4">
            Events &amp; Celebrations Hosted
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[#171414]">
            {MC_EVENT_TYPES.map((evt, idx) => (
              <React.Fragment key={evt}>
                <button
                  type="button"
                  onClick={() => setEventFilter(eventFilter === evt ? 'All' : evt)}
                  className={`transition-colors cursor-pointer ${
                    eventFilter === evt
                      ? 'text-[#C81E2B] font-semibold underline underline-offset-4'
                      : 'hover:text-[#C81E2B]'
                  }`}
                >
                  {evt}
                </button>
                {idx < MC_EVENT_TYPES.length - 1 && (
                  <span aria-hidden="true" className="text-[#DECFCF]">
                    ·
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* Portfolio Gallery */}
      <section className="max-w-[1200px] mx-auto px-5 md:px-8 py-16">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[#EDE4E5] mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[#8A8080] mb-2">
              Highlights Gallery
            </p>
            <h2 className="font-serif text-3xl md:text-4xl font-medium text-[#171414]">
              Photographs, Videos &amp; Event Moments
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 p-1 bg-[#FDF5F6]">
              {(['All', McMediaType.PHOTO, McMediaType.VIDEO] as const).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setMediaFilter(opt)}
                  className={`px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    mediaFilter === opt
                      ? 'bg-white text-[#171414] shadow-xs'
                      : 'text-[#5C5454] hover:text-[#171414]'
                  }`}
                >
                  {opt === 'All' ? 'All Media' : `${opt}s`}
                </button>
              ))}
            </div>
            {eventFilter !== 'All' && (
              <button
                type="button"
                onClick={() => setEventFilter('All')}
                className="text-xs font-medium text-[#C81E2B] underline underline-offset-4 cursor-pointer"
              >
                Clear ({eventFilter})
              </button>
            )}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="py-16 text-center border border-[#EDE4E5] bg-white">
            <p className="font-serif text-2xl text-[#171414] mb-2">
              No highlights match that filter yet
            </p>
            <button
              type="button"
              onClick={() => {
                setMediaFilter('All');
                setEventFilter('All');
              }}
              className="mt-3 px-5 py-2.5 text-sm font-medium bg-[#C81E2B] text-white hover:bg-[#A61621] cursor-pointer"
            >
              Show All Highlights
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            {filtered.map((item) => (
              <article key={item.id} className="group">
                <button
                  type="button"
                  onClick={() => setSelectedItem(item)}
                  className="text-left w-full flex flex-col cursor-pointer"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#FDF5F6] mb-4 relative">
                    <SafeImage
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                      fallbackTitle={item.eventType}
                      fallbackVariant="event"
                    />
                    {item.mediaType === McMediaType.VIDEO && (
                      <div className="absolute inset-0 bg-[#171414]/30 flex items-center justify-center">
                        <div className="w-12 h-12 rounded-full bg-white/90 text-[#C81E2B] flex items-center justify-center">
                          <Play className="w-5 h-5 fill-[#C81E2B] ml-0.5" />
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="text-xs text-[#5C5454] mb-1.5 flex flex-wrap items-center gap-x-2">
                    <span className="text-[#C81E2B] font-medium">{item.eventType}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.mediaType}</span>
                    {item.date && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{formatShortDate(item.date)}</span>
                      </>
                    )}
                  </div>
                  <h3 className="font-serif text-2xl font-medium text-[#171414] group-hover:text-[#C81E2B] transition-colors mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#5C5454] leading-relaxed">{item.highlight}</p>
                </button>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* MC Booking Enquiry Form */}
      <section
        id="mc-booking"
        className="border-t border-[#EDE4E5] bg-[#FDF5F6]/55 scroll-mt-20"
      >
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-16 md:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <div className="lg:col-span-5 space-y-5">
              <p className="text-xs uppercase tracking-[0.16em] text-[#C81E2B]">
                Booking Enquiries
              </p>
              <h2 className="font-serif text-3xl md:text-4xl font-medium text-[#171414]">
                Book a Master of Ceremonies for your upcoming celebration
              </h2>
              <p className="text-[15px] text-[#5C5454] leading-relaxed">
                Share your event date, celebration type, and venue details to enquire about
                availability and programme planning.
              </p>
            </div>

            <div className="lg:col-span-7 bg-white border border-[#EDE4E5] p-6 md:p-10">
              {submitted ? (
                <div className="py-10 text-center">
                  <div className="w-12 h-12 rounded-full bg-[#FDF1F2] text-[#C81E2B] flex items-center justify-center mx-auto mb-4">
                    <Check className="w-6 h-6" />
                  </div>
                  <h3 className="font-serif text-2xl text-[#171414] mb-2">
                    Booking Enquiry Sent
                  </h3>
                  <p className="text-sm text-[#5C5454] max-w-md mx-auto leading-relaxed mb-6">
                    Thank you for considering LOVE CLINIC for your event. Your booking enquiry has
                    been received in the founder’s private inbox.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="text-sm font-medium text-[#C81E2B] underline underline-offset-4 cursor-pointer"
                  >
                    Submit another booking enquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleBookingSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#171414] mb-1.5">
                        Full name *
                      </label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        maxLength={120}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-[#EDE4E5] text-[#171414]"
                        placeholder="Your name"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#171414] mb-1.5">
                        Email address *
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        maxLength={180}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-[#EDE4E5] text-[#171414]"
                        placeholder="you@example.com"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#171414] mb-1.5">
                        Phone / WhatsApp
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        maxLength={60}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-[#EDE4E5] text-[#171414]"
                        placeholder="Optional"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#171414] mb-1.5">
                        Event date
                      </label>
                      <input
                        type="date"
                        value={eventDate}
                        onChange={(e) => setEventDate(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-[#EDE4E5] text-[#171414]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#171414] mb-1.5">
                        Event type
                      </label>
                      <select
                        value={eventType}
                        onChange={(e) => setEventType(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-[#EDE4E5] text-[#171414]"
                      >
                        {MC_EVENT_TYPES.map((evt) => (
                          <option key={evt} value={evt}>
                            {evt}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#171414] mb-1.5">
                        Venue / City
                      </label>
                      <input
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        maxLength={160}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-[#EDE4E5] text-[#171414]"
                        placeholder="Venue or city"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#171414] mb-1.5">
                      Event details *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      maxLength={3000}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-[#EDE4E5] text-[#171414]"
                      placeholder="Estimated guest count, schedule, cultural or formal programme highlights..."
                    />
                  </div>

                  {error && (
                    <p className="text-xs text-[#9F1239] bg-[#FEF2F2] border border-[#FECACA] px-3.5 py-2.5">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-7 py-3 text-sm font-medium bg-[#C81E2B] text-white hover:bg-[#A61621] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {submitting ? 'Sending...' : 'Send MC Booking Enquiry'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Lightbox Detail Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#171414]/75 backdrop-blur-[2px]"
          onClick={() => setSelectedItem(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-[#FFFFFF] border border-[#EDE4E5] p-5 md:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#EDE4E5] mb-5">
              <div>
                <p className="text-xs text-[#C81E2B] mb-1">
                  {selectedItem.eventType} · {selectedItem.mediaType}
                  {selectedItem.location ? ` · ${selectedItem.location}` : ''}
                </p>
                <h3 className="font-serif text-2xl md:text-3xl text-[#171414]">
                  {selectedItem.title}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close highlight viewer"
                onClick={() => setSelectedItem(null)}
                className="w-8 h-8 inline-flex items-center justify-center text-[#5C5454] hover:text-[#171414] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {embedUrl ? (
              <div className="aspect-video w-full bg-[#171414] mb-5">
                <iframe
                  src={embedUrl}
                  title={selectedItem.title}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : isUploadedVideo && safeVideoUrl ? (
              <div className="aspect-video w-full bg-black mb-5 overflow-hidden">
                <video
                  src={safeVideoUrl}
                  controls
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-contain bg-black"
                />
              </div>
            ) : (
              <div className="aspect-[16/10] w-full bg-[#FDF5F6] mb-5 overflow-hidden">
                <SafeImage
                  src={selectedItem.imageUrl}
                  alt={selectedItem.title}
                  className="w-full h-full object-cover object-top"
                  fallbackTitle={selectedItem.eventType}
                  fallbackVariant="event"
                />
              </div>
            )}

            <p className="text-sm md:text-[15px] text-[#5C5454] leading-relaxed mb-4">
              {selectedItem.highlight}
            </p>
            {safeVideoUrl && !embedUrl && !isUploadedVideo && (
              <a
                href={safeVideoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-medium text-[#C81E2B] underline underline-offset-4"
              >
                <Play className="w-4 h-4" />
                <span>Watch Video Highlight</span>
              </a>
            )}
          </div>
        </div>
      )}
    </main>
  );
};
