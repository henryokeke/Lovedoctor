import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { EnquiryType, FounderProfile } from '../types';
import { MARRIAGE_CONNECT_SLIDER_PHOTOS } from '../data/defaultData';
import { McPhotoSlider } from './McPhotoSlider';
import { submitEnquiryToCloud } from '../services/firestoreService';

interface MarriageConnectPageProps {
  profile: FounderProfile;
}

export const MarriageConnectPage: React.FC<MarriageConnectPageProps> = ({ profile }) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [enquiryFocus, setEnquiryFocus] = useState('Individual Introduction');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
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
      setError('Please include a brief note about your enquiry.');
      return;
    }

    setSubmitting(true);
    try {
      await submitEnquiryToCloud({
        type: EnquiryType.MARRIAGE_CONNECT,
        fullName,
        email,
        phone,
        location,
        enquiryFocus,
        message,
      });
      setSubmitted(true);
      setFullName('');
      setEmail('');
      setPhone('');
      setLocation('');
      setMessage('');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not send enquiry. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main>
      {/* Hero Banner */}
      <section className="max-w-[1200px] mx-auto px-5 md:px-8 pt-12 md:pt-16 pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs uppercase tracking-[0.16em] text-[#C81E2B] mb-4">
              Pillar 02 · Personal Facilitation Service
            </p>
            <h1 className="font-serif text-[clamp(2.4rem,4.2vw,3.75rem)] font-medium leading-[1.08] text-[#171414] mb-5">
              {profile.marriageConnectHeadline ||
                'Thoughtful, Personal Introductions Towards Lasting Marriage'}
            </h1>
            <p className="text-base text-[#5C5454] leading-[1.75] max-w-xl">
              {profile.marriageConnectDescription ||
                'Marriage Connect is a dedicated service under LOVE CLINIC focused on helping people form meaningful connections that can lead to marriage — through personal introductions, attentive matchmaking initiatives, and warmly organised events.'}
            </p>
          </div>
          <div className="lg:col-span-6">
            <McPhotoSlider
              baseSlides={MARRIAGE_CONNECT_SLIDER_PHOTOS}
              aspectClassName="aspect-[4/3]"
              showCaption={true}
              ariaLabel="Marriage Connect photo showcase"
              itemLabel="Marriage Connect photo"
              fallbackTitle="Marriage Connect"
              fallbackVariant="connect"
            />
          </div>
        </div>
      </section>

      {/* What Marriage Connect Offers */}
      <section className="border-t border-b border-[#EDE4E5] bg-white">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-14 md:py-16">
          <div className="mb-10">
            <p className="text-xs uppercase tracking-[0.16em] text-[#8A8080] mb-2">
              Service Focus
            </p>
            <h2 className="font-serif text-3xl md:text-4xl font-medium text-[#171414]">
              Bringing marriage-minded individuals together with care
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                index: '01',
                title: 'Individual Introductions',
                body: 'Private, thoughtful introductions facilitated personally for individuals seeking intentional relationships.',
              },
              {
                index: '02',
                title: 'Personal Matchmaking',
                body: 'Human-led guidance attentive to shared values, character, readiness, and life direction.',
              },
              {
                index: '03',
                title: 'Compatible Connections',
                body: 'Encouraging genuine, respectful conversations built around long-term partnership rather than hurried browsing.',
              },
              {
                index: '04',
                title: 'Connection Events',
                body: 'Curated, welcoming in-person and community gatherings designed for natural, dignified meeting.',
              },
            ].map((item) => (
              <div key={item.index} className="pt-5 border-t border-[#171414]/20">
                <p className="text-xs text-[#C81E2B] mb-2.5 tabular-nums">{item.index}.</p>
                <h3 className="font-serif text-2xl font-medium text-[#171414] mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-[#5C5454] leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Enquiry Form Section */}
      <section className="max-w-[1200px] mx-auto px-5 md:px-8 py-16 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-5 space-y-6">
            <p className="text-xs uppercase tracking-[0.16em] text-[#C81E2B]">
              Private Enquiry
            </p>
            <h2 className="font-serif text-3xl md:text-4xl font-medium text-[#171414]">
              Interested in Marriage Connect?
            </h2>
            <p className="text-[15px] text-[#5C5454] leading-[1.75]">
              Marriage Connect does not operate as an open public directory or self-service dating
              app. Every conversation begins directly and privately through an enquiry.
            </p>
            <div className="pt-4 border-t border-[#EDE4E5] space-y-3 text-sm text-[#5C5454]">
              <p>
                <span className="font-medium text-[#171414]">Privacy first:</span> Enquiries go
                directly to the founder’s private inbox and are never displayed publicly.
              </p>
              <p>
                <span className="font-medium text-[#171414]">Personal response:</span> Share
                whether you are asking about personal introductions, matchmaking initiatives, or
                upcoming connection events.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#EDE4E5] p-6 md:p-10">
            {submitted ? (
              <div className="py-10 text-center">
                <div className="w-12 h-12 rounded-full bg-[#FDF1F2] text-[#C81E2B] flex items-center justify-center mx-auto mb-4">
                  <Check className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-2xl text-[#171414] mb-2">
                  Enquiry Received
                </h3>
                <p className="text-sm text-[#5C5454] max-w-md mx-auto leading-relaxed mb-6">
                  Thank you for contacting Marriage Connect. Your message has been stored privately
                  for the founder to review and follow up.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="text-sm font-medium text-[#C81E2B] underline underline-offset-4 cursor-pointer"
                >
                  Send another enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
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
                      placeholder="Your full name"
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
                      City / Country
                    </label>
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      maxLength={160}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-[#EDE4E5] text-[#171414]"
                      placeholder="Where you are based"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#171414] mb-1.5">
                    Nature of enquiry
                  </label>
                  <select
                    value={enquiryFocus}
                    onChange={(e) => setEnquiryFocus(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-[#EDE4E5] text-[#171414]"
                  >
                    <option>Individual Introduction</option>
                    <option>Personal Matchmaking</option>
                    <option>Organised Marriage Connect Events</option>
                    <option>General Question</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#171414] mb-1.5">
                    Your message *
                  </label>
                  <textarea
                    required
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    maxLength={3000}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-[#EDE4E5] text-[#171414]"
                    placeholder="Share a brief note about your enquiry..."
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
                  {submitting ? 'Submitting...' : 'Submit Marriage Connect Enquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </main>
  );
};
