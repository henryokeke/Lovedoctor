import React, { useEffect, useState } from 'react';
import { Check, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import {
  AUTHORIZED_FOUNDER_EMAIL,
  BOOTSTRAPPED_ADMIN_EMAIL,
  FIREBASE_PROJECT_ID,
} from '../firebase';
import {
  fetchAccessControlEmails,
  saveAccessControlEmails,
} from '../services/firestoreService';

interface AuthorizedAccessPanelProps {
  currentUserUid: string;
  onNotice: (kind: 'success' | 'error', text: string) => void;
}

export const AuthorizedAccessPanel: React.FC<AuthorizedAccessPanelProps> = ({
  currentUserUid,
  onNotice,
}) => {
  const [allowedEmails, setAllowedEmails] = useState<string[]>([
    BOOTSTRAPPED_ADMIN_EMAIL,
    AUTHORIZED_FOUNDER_EMAIL,
  ]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newEmail, setNewEmail] = useState('');

  const currentHost =
    typeof window !== 'undefined' ? window.location.hostname : '';

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchAccessControlEmails()
      .then((res) => {
        if (active) setAllowedEmails(res.allowedEmails);
      })
      .catch((err) => {
        console.error('Could not load authorized emails:', err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const persistEmails = async (nextList: string[], successMessage: string) => {
    setSaving(true);
    try {
      const saved = await saveAccessControlEmails(nextList, currentUserUid);
      setAllowedEmails(saved);
      onNotice('success', successMessage);
    } catch (err) {
      onNotice(
        'error',
        err instanceof Error ? err.message : 'Unable to save authorized emails.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleAddEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newEmail.trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(cleaned)) {
      onNotice('error', 'Please enter a valid email address.');
      return;
    }
    if (allowedEmails.includes(cleaned)) {
      onNotice('error', 'That email is already authorized.');
      return;
    }
    await persistEmails(
      [...allowedEmails, cleaned],
      `${cleaned} can now sign in with Google.`
    );
    setNewEmail('');
  };

  const handleRevoke = async (email: string) => {
    if (email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()) return;
    const next = allowedEmails.filter((e) => e !== email);
    await persistEmails(next, `Access revoked for ${email}.`);
  };

  const handleRestoreFounder = async () => {
    await persistEmails(
      [...allowedEmails, AUTHORIZED_FOUNDER_EMAIL],
      `${AUTHORIZED_FOUNDER_EMAIL} is now authorized again.`
    );
  };

  const founderAuthorized = allowedEmails.includes(
    AUTHORIZED_FOUNDER_EMAIL.toLowerCase()
  );

  return (
    <div className="space-y-8">
      <div className="pb-5 border-b border-[#EDE4E5]">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-[#C81E2B] mb-1.5">
          <ShieldCheck className="w-4 h-4" />
          <span>Owner Security Controls</span>
        </div>
        <h2 className="font-serif text-3xl text-[#171414]">Authorized Admin Access</h2>
        <p className="text-sm text-[#5C5454] mt-1.5 max-w-2xl leading-relaxed">
          Only verified Google accounts whose email is listed below can unlock the Admin
          Dashboard, edit content, manage radio programmes, and read private enquiries.
          This allowlist is enforced directly by Firebase Firestore security rules.
        </p>
      </div>

      {/* Authorized List */}
      <div className="bg-white border border-[#EDE4E5] divide-y divide-[#EDE4E5]">
        {loading ? (
          <p className="p-5 text-sm text-[#5C5454]">Loading authorized emails...</p>
        ) : (
          allowedEmails.map((email) => {
            const isOwner =
              email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();
            const isFounder =
              email.toLowerCase() === AUTHORIZED_FOUNDER_EMAIL.toLowerCase();
            return (
              <div
                key={email}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#171414] break-all sm:break-normal">
                    {email}
                  </p>
                  <p className="text-xs text-[#8A8080] mt-0.5">
                    {isOwner
                      ? 'Site Owner · Signs in with Google · Permanent access'
                      : isFounder
                        ? 'Founder (Prince Onyeka Oraeki) · Signs in with Google'
                        : 'Authorized Admin · Signs in with Google'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  {!isOwner && (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleRevoke(email)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#9F1239] border border-[#FECACA] bg-[#FEF2F2] hover:bg-[#FEE2E2] transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Revoke</span>
                    </button>
                  )}

                  {isOwner && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#C81E2B]">
                      <Check className="w-3.5 h-3.5" />
                      <span>Owner</span>
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}

        {!loading && !founderAuthorized && (
          <div className="p-5 bg-[#FDF5F6] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-[#5C5454]">
              Founder email ({AUTHORIZED_FOUNDER_EMAIL}) is currently revoked.
            </p>
            <button
              type="button"
              disabled={saving}
              onClick={handleRestoreFounder}
              className="px-4 py-1.5 text-xs font-medium bg-[#C81E2B] text-white hover:bg-[#A61621] cursor-pointer"
            >
              Re-authorize Founder
            </button>
          </div>
        )}
      </div>

      {/* Authorize Another Google Email */}
      <form
        onSubmit={handleAddEmail}
        className="bg-white border border-[#EDE4E5] p-6 space-y-4"
      >
        <h3 className="font-serif text-2xl text-[#171414]">
          Authorize a Google Email
        </h3>
        <p className="text-xs text-[#5C5454]">
          Once added here, the person only needs to click <strong>Continue with Google</strong>{' '}
          using that exact email address — no password needed.
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="email"
            required
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            placeholder="name@gmail.com"
            className="flex-1 px-3.5 py-2.5 text-sm bg-white border border-[#EDE4E5] text-[#171414]"
          />
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#C81E2B] text-white hover:bg-[#A61621] disabled:opacity-60 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Authorize Email'}</span>
          </button>
        </div>
      </form>

      {/* Google Sign-In Checklist */}
      <div className="bg-[#FDF5F6] border border-[#EDE4E5] p-6 space-y-3">
        <h3 className="font-serif text-2xl text-[#171414]">
          Google Sign-In Setup Checklist
        </h3>
        <ol className="text-sm text-[#5C5454] leading-relaxed list-decimal pl-5 space-y-1.5">
          <li>
            Open{' '}
            <a
              href={`https://console.firebase.google.com/project/${FIREBASE_PROJECT_ID}/authentication/providers`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#C81E2B] underline underline-offset-4 font-medium"
            >
              Firebase Console → Sign-in method
            </a>{' '}
            and ensure <strong className="text-[#171414]">Google</strong> is enabled.
          </li>
          <li>
            Open{' '}
            <a
              href={`https://console.firebase.google.com/project/${FIREBASE_PROJECT_ID}/authentication/settings`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#C81E2B] underline underline-offset-4 font-medium"
            >
              Firebase Console → Authentication → Settings → Authorized domains
            </a>{' '}
            and make sure{' '}
            <strong className="text-[#171414]">
              {currentHost || 'your live app domain'}
            </strong>{' '}
            is listed.
          </li>
          <li>
            Once enabled, both <strong className="text-[#171414]">{BOOTSTRAPPED_ADMIN_EMAIL}</strong>{' '}
            and <strong className="text-[#171414]">{AUTHORIZED_FOUNDER_EMAIL}</strong> simply click{' '}
            <strong className="text-[#171414]">Continue with Google</strong> to enter.
          </li>
        </ol>
      </div>
    </div>
  );
};
