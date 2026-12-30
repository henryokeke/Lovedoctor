import React, { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import { EnquiryType, MC_EVENT_TYPES } from '../types';
import { submitEnquiryToCloud } from '../services/firestoreService';
import { BrandWordmark } from './BrandWordmark';

interface EnquiryModalProps {
  open: boolean;
  initialType?: EnquiryType;
  onClose: () => void;
}

export const EnquiryModal: React.FC<EnquiryModalProps> = ({
  open,
  initialType = EnquiryType.MARRIAGE_CONNECT,
  onClose,
}) => {
  const [type, setType] = useState<EnquiryType>(initialType);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [eventType, setEventType] = useState<string>(MC_EVENT_TYPES[0]);
  const [eventDate, setEventDate] = useState('');
  const [enquiryFocus, setEnquiryFocus] = useState('Individual Introduction');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (open) {
      setType(initialType);
      setError('');
      setSubmitted(false);
    }
  }, [open, initialType]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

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
      setError('Please share a brief message so we can respond thoughtfully.');
      return;
    }

    setSubmitting(true);
    try {
      await submitEnquiryToCloud({
        type,
        fullName,
        email,
        phone,
        location,
        eventType: type === EnquiryType.MC_BOOKING ? eventType : '',
        eventDate: type === EnquiryType.MC_BOOKING ? eventDate : '',
        enquiryFocus: type === EnquiryType.MARRIAGE_CONNECT ? enquiryFocus : '',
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
        err instanceof Error
          ? err.message
          : 'Unable to send your enquiry right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#171414]/55 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="enquiry-modal-title"
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-[#FFFFFF] border border-[#EDE4E5] p-5 sm:p-6 md:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#EDE4E5]">
          <div>
            <div className="mb-1.5 text-[#171414]">
              <BrandWordmark className="text-xs tracking-[0.14em]" heartClassName="w-3 h-3" />
            </div>
            <h2 id="enquiry-modal-title" className="font-serif text-3xl text-[#171414]">
              Send an Enquiry
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close enquiry dialog"
            onClick={onClose}
            className="w-9 h-9 inline-flex items-center justify-center text-[#5C5454] hover:text-[#171414] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="py-10 text-center">
            <div className="w-12 h-12 rounded-full bg-[#FDF1F2] text-[#C81E2B] flex items-center justify-center mx-auto mb-4">
              <Check className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-2xl text-[#171414] mb-2">
              Thank you for reaching out
            </h3>
            <p className="text-sm text-[#5C5454] max-w-sm mx-auto leading-relaxed mb-6">
              Your {type.toLowerCase()} enquiry has been received privately and sent directly to the LOVE CLINIC inbox.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 text-sm font-medium bg-[#C81E2B] text-white hover:bg-[#A61621] transition-colors cursor-pointer"
            >
              Return to Website
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="pt-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 p-1 bg-[#FDF5F6]">
              {[
                EnquiryType.MARRIAGE_CONNECT,
                EnquiryType.MC_BOOKING,
                EnquiryType.SPEAKING,
              ].map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setType(option)}
                  className={`px-3 py-2 text-xs font-medium transition-colors sm:whitespace-nowrap text-center cursor-pointer ${
                    type === option
                      ? 'bg-white text-[#171414] shadow-xs'
                      : 'text-[#5C5454] hover:text-[#171414]'
                  }`}
                >
                  {option === EnquiryType.SPEAKING ? 'Speaking' : option}
                </button>
              ))}
            </div>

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
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#EDE4E5] text-[#171414] placeholder:text-[#8A8080]"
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
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#EDE4E5] text-[#171414] placeholder:text-[#8A8080]"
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
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#EDE4E5] text-[#171414] placeholder:text-[#8A8080]"
                  placeholder="Optional"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#171414] mb-1.5">
                  City / Location
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  maxLength={160}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#EDE4E5] text-[#171414] placeholder:text-[#8A8080]"
                  placeholder="City or venue"
                />
              </div>
            </div>

            {type === EnquiryType.MARRIAGE_CONNECT && (
              <div>
                <label className="block text-xs font-medium text-[#171414] mb-1.5">
                  How can we assist you?
                </label>
                <select
                  value={enquiryFocus}
                  onChange={(e) => setEnquiryFocus(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#EDE4E5] text-[#171414]"
                >
                  <option>Individual Introduction</option>
                  <option>Personal Matchmaking</option>
                  <option>Marriage Connect Events</option>
                  <option>General Service Enquiry</option>
                </select>
              </div>
            )}

            {type === EnquiryType.MC_BOOKING && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#171414] mb-1.5">
                    Event type
                  </label>
                  <select
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#EDE4E5] text-[#171414]"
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
                    Event date
                  </label>
                  <input
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#EDE4E5] text-[#171414]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[#171414] mb-1.5">
                Message *
              </label>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={3000}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#EDE4E5] text-[#171414] placeholder:text-[#8A8080]"
                placeholder={
                  type === EnquiryType.MC_BOOKING
                    ? 'Tell us about your ceremony, schedule, and vision for the day.'
                    : type === EnquiryType.MARRIAGE_CONNECT
                      ? 'Share a brief note about what you would like to enquire about. Submissions remain private.'
                      : 'Tell us about your speaking event, group, or educational enquiry.'
                }
              />
            </div>

            {error && (
              <p className="text-xs text-[#9F1239] bg-[#FEF2F2] border border-[#FECACA] px-3.5 py-2.5">
                {error}
              </p>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-sm font-medium text-[#5C5454] hover:text-[#171414] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 text-sm font-medium text-white bg-[#C81E2B] hover:bg-[#A61621] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting ? 'Sending...' : 'Send Enquiry'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
