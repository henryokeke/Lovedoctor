import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Database,
  LogOut,
  Mail,
  Plus,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { User } from 'firebase/auth';
import {
  AudienceType,
  EducationCategory,
  EducationItem,
  Enquiry,
  EnquiryStatus,
  ExperienceItem,
  FounderProfile,
  MC_EVENT_TYPES,
  McMediaType,
  McPortfolioItem,
  PageRoute,
  QualificationItem,
  RELATIONSHIP_TOPICS,
  RadioProgramme,
  RadioSettings,
} from '../types';
import {
  AUTHORIZED_FOUNDER_EMAIL,
  BOOTSTRAPPED_ADMIN_EMAIL,
  FIREBASE_PROJECT_ID,
  formatAuthError,
  signInWithGoogle,
  signOutUser,
} from '../firebase';
import {
  createEducationItemInCloud,
  createMcPortfolioItemInCloud,
  deleteEducationItemInCloud,
  deleteEnquiryInCloud,
  deleteMcPortfolioItemInCloud,
  fetchEnquiriesFromCloud,
  fetchRadioProgrammes,
  initializeStarterContentInCloud,
  saveFounderProfileToCloud,
  updateEducationItemInCloud,
  updateEnquiryInCloud,
  updateMcPortfolioItemInCloud,
} from '../services/firestoreService';
import { compressImageFile, formatShortDate } from '../utils/storage';
import { BRAND_IMAGES } from '../data/defaultData';
import { FounderPortrait, SafeImage } from './SafeImage';
import { RadioAdminPanel } from './RadioAdminPanel';
import { AuthorizedAccessPanel } from './AuthorizedAccessPanel';

type AdminTab =
  | 'overview'
  | 'profile'
  | 'education'
  | 'portfolio'
  | 'radio'
  | 'enquiries'
  | 'access';

interface AdminDashboardProps {
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  cloudSeeded: boolean;
  profile: FounderProfile;
  radioSettings: RadioSettings;
  radioProgrammes: RadioProgramme[];
  educationItems: EducationItem[];
  portfolioItems: McPortfolioItem[];
  onProfileUpdated: (profile: FounderProfile) => void;
  onRadioSettingsUpdated: (settings: RadioSettings) => void;
  onRadioProgrammesUpdated: (items: RadioProgramme[]) => void;
  onEducationUpdated: (items: EducationItem[]) => void;
  onPortfolioUpdated: (items: McPortfolioItem[]) => void;
  onCloudSeeded: () => Promise<void>;
  onRefreshAuthState: () => Promise<void>;
  onNavigate: (route: PageRoute) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  authReady,
  user,
  isAdmin,
  isSuperAdmin,
  cloudSeeded,
  profile,
  radioSettings,
  radioProgrammes,
  educationItems,
  portfolioItems,
  onProfileUpdated,
  onRadioSettingsUpdated,
  onRadioProgrammesUpdated,
  onEducationUpdated,
  onPortfolioUpdated,
  onCloudSeeded,
  onRefreshAuthState,
  onNavigate,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('profile');
  const [authError, setAuthError] = useState('');
  const [authErrorCode, setAuthErrorCode] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [checkingVerification, setCheckingVerification] = useState(false);
  const [adminRadioProgrammes, setAdminRadioProgrammes] =
    useState<RadioProgramme[]>(radioProgrammes);

  // Toast / feedback banner
  const [notice, setNotice] = useState<{ kind: 'success' | 'error'; text: string } | null>(
    null
  );

  // Founder Profile Draft
  const [draft, setDraft] = useState<FounderProfile>(profile);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileDirty, setProfileDirty] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);

  // Education Editor State
  const [eduEditingId, setEduEditingId] = useState<string | null>(null);
  const [eduForm, setEduForm] = useState<Omit<EducationItem, 'id'>>({
    title: '',
    category: EducationCategory.ARTICLES,
    topic: RELATIONSHIP_TOPICS[0],
    audience: AudienceType.COUPLES,
    summary: '',
    content: '',
    durationOrReadTime: '5 min read',
    publishedDate: new Date().toISOString().slice(0, 10),
    imageUrl: '',
    videoUrl: '',
    reflectionPrompts: [],
    featured: false,
  });
  const [promptsText, setPromptsText] = useState('');
  const [savingEdu, setSavingEdu] = useState(false);
  const eduPhotoRef = useRef<HTMLInputElement>(null);

  // MC Portfolio Editor State
  const [mcEditingId, setMcEditingId] = useState<string | null>(null);
  const [mcForm, setMcForm] = useState<Omit<McPortfolioItem, 'id'>>({
    title: '',
    eventType: MC_EVENT_TYPES[0],
    location: '',
    date: new Date().toISOString().slice(0, 10),
    mediaType: McMediaType.PHOTO,
    imageUrl: BRAND_IMAGES.mcReception,
    videoUrl: '',
    highlight: '',
    featured: false,
  });
  const [savingMc, setSavingMc] = useState(false);
  const mcPhotoRef = useRef<HTMLInputElement>(null);

  // Enquiries State
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loadingEnquiries, setLoadingEnquiries] = useState(false);
  const [enquiryFilter, setEnquiryFilter] = useState<string>('All');
  const [selectedEnquiry, setSelectedEnquiry] = useState<Enquiry | null>(null);
  const [enquiryStatusDraft, setEnquiryStatusDraft] = useState<EnquiryStatus>(
    EnquiryStatus.NEW
  );
  const [enquiryNotesDraft, setEnquiryNotesDraft] = useState('');
  const [savingEnquiry, setSavingEnquiry] = useState(false);
  const [seedingCloud, setSeedingCloud] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    setDraft(profile);
    setProfileDirty(false);
  }, [profile]);

  useEffect(() => {
    setAdminRadioProgrammes(radioProgrammes);
  }, [radioProgrammes]);

  useEffect(() => {
    if (!authReady || !isAdmin) return;
    let active = true;
    setLoadingEnquiries(true);
    fetchEnquiriesFromCloud()
      .then((rows) => {
        if (active) setEnquiries(rows);
      })
      .catch((err) => {
        console.error('Could not load enquiries:', err);
      })
      .finally(() => {
        if (active) setLoadingEnquiries(false);
      });
    fetchRadioProgrammes(true)
      .then((rows) => {
        if (active) setAdminRadioProgrammes(rows);
      })
      .catch((err) => {
        console.error('Could not load radio programmes:', err);
      });
    return () => {
      active = false;
    };
  }, [authReady, isAdmin]);

  const showNotice = (kind: 'success' | 'error', text: string) => {
    setNotice({ kind, text });
    window.setTimeout(() => {
      setNotice((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  };

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setAuthErrorCode('');
    setAuthBusy(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      const code = (err as { code?: string })?.code ?? '';
      setAuthErrorCode(code);
      setAuthError(formatAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleCheckVerified = async () => {
    setCheckingVerification(true);
    setAuthError('');
    setAuthErrorCode('');
    try {
      await onRefreshAuthState();
    } catch (err) {
      setAuthError(formatAuthError(err));
    } finally {
      setCheckingVerification(false);
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
    setEnquiries([]);
    setSelectedEnquiry(null);
    setAuthError('');
    setAuthErrorCode('');
  };

  const handleRadioProgrammesChange = (items: RadioProgramme[]) => {
    setAdminRadioProgrammes(items);
    onRadioProgrammesUpdated(items.filter((item) => item.published));
  };

  const handleSeedCloud = async () => {
    if (!user) return;
    setSeedingCloud(true);
    try {
      await initializeStarterContentInCloud(user.uid);
      await onCloudSeeded();
      showNotice('success', 'Starter content saved to your Firestore database.');
    } catch (err) {
      showNotice(
        'error',
        err instanceof Error ? err.message : 'Failed to initialize cloud content.'
      );
    } finally {
      setSeedingCloud(false);
    }
  };

  // Profile field updater
  const updateDraft = <K extends keyof FounderProfile>(key: K, value: FounderProfile[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    setProfileDirty(true);
  };

  const handlePortraitUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      // Compress tightly so the data URL always stays safely inside Firestore 200k limit
      const dataUrl = await compressImageFile(file, 640, 0.72);
      if (dataUrl.length > 195000) {
        const smaller = await compressImageFile(file, 480, 0.62);
        updateDraft('profilePhotoUrl', smaller);
      } else {
        updateDraft('profilePhotoUrl', dataUrl);
      }
      showNotice('success', 'Portrait ready. Click "Save Profile Changes" to publish.');
    } catch (err) {
      showNotice(
        'error',
        err instanceof Error ? err.message : 'Could not process image file.'
      );
    } finally {
      e.target.value = '';
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSavingProfile(true);
    try {
      const updated = await saveFounderProfileToCloud(draft, user.uid);
      onProfileUpdated(updated);
      setProfileDirty(false);
      showNotice('success', 'Founder profile saved and published live across LOVE CLINIC.');
    } catch (err) {
      showNotice(
        'error',
        err instanceof Error ? err.message : 'Unable to save founder profile.'
      );
    } finally {
      setSavingProfile(false);
    }
  };

  // Experience list helpers
  const addExperience = () => {
    const next: ExperienceItem = {
      id: `exp-${Date.now()}`,
      role: '',
      organization: '',
      period: '',
      description: '',
    };
    updateDraft('experience', [...draft.experience, next]);
  };

  const updateExperience = (id: string, patch: Partial<ExperienceItem>) => {
    updateDraft(
      'experience',
      draft.experience.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const removeExperience = (id: string) => {
    updateDraft(
      'experience',
      draft.experience.filter((item) => item.id !== id)
    );
  };

  // Qualifications list helpers
  const addQualification = () => {
    const next: QualificationItem = {
      id: `qual-${Date.now()}`,
      title: '',
      institution: '',
      year: '',
    };
    updateDraft('qualifications', [...draft.qualifications, next]);
  };

  const updateQualification = (id: string, patch: Partial<QualificationItem>) => {
    updateDraft(
      'qualifications',
      draft.qualifications.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const removeQualification = (id: string) => {
    updateDraft(
      'qualifications',
      draft.qualifications.filter((item) => item.id !== id)
    );
  };

  // Education CRUD
  const resetEduForm = () => {
    setEduEditingId(null);
    setEduForm({
      title: '',
      category: EducationCategory.ARTICLES,
      topic: RELATIONSHIP_TOPICS[0],
      audience: AudienceType.COUPLES,
      summary: '',
      content: '',
      durationOrReadTime: '5 min read',
      publishedDate: new Date().toISOString().slice(0, 10),
      imageUrl: '',
      videoUrl: '',
      reflectionPrompts: [],
      featured: false,
    });
    setPromptsText('');
  };

  const startEditEdu = (item: EducationItem) => {
    setEduEditingId(item.id);
    setEduForm({
      title: item.title,
      category: item.category,
      topic: item.topic,
      audience: item.audience,
      summary: item.summary,
      content: item.content,
      durationOrReadTime: item.durationOrReadTime,
      publishedDate: item.publishedDate,
      imageUrl: item.imageUrl ?? '',
      videoUrl: item.videoUrl ?? '',
      reflectionPrompts: item.reflectionPrompts ?? [],
      featured: Boolean(item.featured),
    });
    setPromptsText((item.reflectionPrompts ?? []).join('\n'));
  };

  const handleEduImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 720, 0.72);
      setEduForm((prev) => ({ ...prev, imageUrl: dataUrl }));
    } catch (err) {
      showNotice(
        'error',
        err instanceof Error ? err.message : 'Unable to upload cover image.'
      );
    } finally {
      e.target.value = '';
    }
  };

  const handleSaveEdu = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (eduForm.title.trim().length < 2 || eduForm.summary.trim().length < 2 || eduForm.content.trim().length < 2) {
      showNotice('error', 'Please fill in title, summary, and full content.');
      return;
    }
    const prompts = promptsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 10);

    setSavingEdu(true);
    try {
      if (eduEditingId) {
        const updated = await updateEducationItemInCloud({
          id: eduEditingId,
          ...eduForm,
          reflectionPrompts: prompts,
        });
        onEducationUpdated(
          educationItems.map((it) => (it.id === updated.id ? updated : it))
        );
        showNotice('success', 'Educational entry updated.');
      } else {
        const created = await createEducationItemInCloud(
          { ...eduForm, reflectionPrompts: prompts },
          user.uid
        );
        onEducationUpdated([created, ...educationItems]);
        showNotice('success', 'New educational entry published.');
      }
      resetEduForm();
    } catch (err) {
      showNotice(
        'error',
        err instanceof Error ? err.message : 'Could not save educational entry.'
      );
    } finally {
      setSavingEdu(false);
    }
  };

  const handleDeleteEdu = async (id: string) => {
    try {
      await deleteEducationItemInCloud(id);
      onEducationUpdated(educationItems.filter((it) => it.id !== id));
      if (eduEditingId === id) resetEduForm();
      setConfirmDeleteId(null);
      showNotice('success', 'Educational entry removed.');
    } catch (err) {
      showNotice(
        'error',
        err instanceof Error ? err.message : 'Could not delete educational entry.'
      );
    }
  };

  // MC Portfolio CRUD
  const resetMcForm = () => {
    setMcEditingId(null);
    setMcForm({
      title: '',
      eventType: MC_EVENT_TYPES[0],
      location: '',
      date: new Date().toISOString().slice(0, 10),
      mediaType: McMediaType.PHOTO,
      imageUrl: BRAND_IMAGES.mcReception,
      videoUrl: '',
      highlight: '',
      featured: false,
    });
  };

  const startEditMc = (item: McPortfolioItem) => {
    setMcEditingId(item.id);
    setMcForm({
      title: item.title,
      eventType: item.eventType,
      location: item.location,
      date: item.date,
      mediaType: item.mediaType,
      imageUrl: item.imageUrl,
      videoUrl: item.videoUrl ?? '',
      highlight: item.highlight,
      featured: Boolean(item.featured),
    });
  };

  const handleMcImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 720, 0.72);
      setMcForm((prev) => ({ ...prev, imageUrl: dataUrl }));
    } catch (err) {
      showNotice(
        'error',
        err instanceof Error ? err.message : 'Unable to upload event photograph.'
      );
    } finally {
      e.target.value = '';
    }
  };

  const handleSaveMc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (mcForm.title.trim().length < 2 || mcForm.highlight.trim().length < 2) {
      showNotice('error', 'Please fill in the event title and highlight note.');
      return;
    }

    setSavingMc(true);
    try {
      if (mcEditingId) {
        const updated = await updateMcPortfolioItemInCloud({
          id: mcEditingId,
          ...mcForm,
        });
        onPortfolioUpdated(
          portfolioItems.map((it) => (it.id === updated.id ? updated : it))
        );
        showNotice('success', 'MC portfolio highlight updated.');
      } else {
        const created = await createMcPortfolioItemInCloud(mcForm, user.uid);
        onPortfolioUpdated([created, ...portfolioItems]);
        showNotice('success', 'New MC highlight published.');
      }
      resetMcForm();
    } catch (err) {
      showNotice(
        'error',
        err instanceof Error ? err.message : 'Could not save MC highlight.'
      );
    } finally {
      setSavingMc(false);
    }
  };

  const handleDeleteMc = async (id: string) => {
    try {
      await deleteMcPortfolioItemInCloud(id);
      onPortfolioUpdated(portfolioItems.filter((it) => it.id !== id));
      if (mcEditingId === id) resetMcForm();
      setConfirmDeleteId(null);
      showNotice('success', 'MC highlight deleted.');
    } catch (err) {
      showNotice(
        'error',
        err instanceof Error ? err.message : 'Could not delete MC highlight.'
      );
    }
  };

  // Enquiries actions
  const openEnquiry = (enq: Enquiry) => {
    setSelectedEnquiry(enq);
    setEnquiryStatusDraft(enq.status);
    setEnquiryNotesDraft(enq.adminNotes ?? '');
  };

  const handleUpdateEnquiry = async () => {
    if (!selectedEnquiry) return;
    setSavingEnquiry(true);
    try {
      await updateEnquiryInCloud(
        selectedEnquiry.id,
        enquiryStatusDraft,
        enquiryNotesDraft
      );
      setEnquiries((prev) =>
        prev.map((row) =>
          row.id === selectedEnquiry.id
            ? { ...row, status: enquiryStatusDraft, adminNotes: enquiryNotesDraft }
            : row
        )
      );
      setSelectedEnquiry({
        ...selectedEnquiry,
        status: enquiryStatusDraft,
        adminNotes: enquiryNotesDraft,
      });
      showNotice('success', 'Enquiry status and notes saved.');
    } catch (err) {
      showNotice(
        'error',
        err instanceof Error ? err.message : 'Could not update enquiry.'
      );
    } finally {
      setSavingEnquiry(false);
    }
  };

  const handleDeleteEnquiry = async (id: string) => {
    try {
      await deleteEnquiryInCloud(id);
      setEnquiries((prev) => prev.filter((row) => row.id !== id));
      if (selectedEnquiry?.id === id) setSelectedEnquiry(null);
      setConfirmDeleteId(null);
      showNotice('success', 'Enquiry deleted.');
    } catch (err) {
      showNotice(
        'error',
        err instanceof Error ? err.message : 'Could not delete enquiry.'
      );
    }
  };

  // Auth loading state
  if (!authReady) {
    return (
      <main className="max-w-[1200px] mx-auto px-5 md:px-8 py-24 text-center">
        <p className="text-sm text-[#5C5454]">Checking sign-in status...</p>
      </main>
    );
  }

  // Signed-out Gate — Google Sign-In protected by Firebase Authentication
  if (!user) {
    const currentHost =
      typeof window !== 'undefined' ? window.location.hostname : '';
    const isNetworkOrDomainIssue =
      authErrorCode === 'auth/network-request-failed' ||
      authErrorCode === 'auth/unauthorized-domain';

    return (
      <main className="max-w-[1200px] mx-auto px-5 md:px-8 py-16 md:py-24">
        <div className="max-w-lg mx-auto bg-white border border-[#EDE4E5] p-8 md:p-12 text-center">
          <ShieldCheck className="w-8 h-8 text-[#C81E2B] mx-auto mb-3" />
          <p className="text-xs uppercase tracking-[0.16em] text-[#C81E2B] mb-2.5">
            Protected Admin Portal
          </p>
          <h1 className="font-serif text-3xl md:text-4xl font-medium text-[#171414] mb-3">
            Sign in with Google
          </h1>
          <p className="text-sm text-[#5C5454] leading-relaxed mb-8">
            Only authorized Google accounts can access the LOVE CLINIC Admin Dashboard to manage
            the founder profile, write-ups, radio programmes, MC portfolio, and private enquiries.
            No password is needed — simply sign in with your authorized Gmail account.
          </p>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={authBusy}
            className="w-full py-3.5 px-6 text-sm font-medium bg-[#C81E2B] text-white hover:bg-[#A61621] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {authBusy ? 'Connecting to Google...' : 'Continue with Google'}
          </button>

          <p className="mt-5 text-xs text-[#8A8080] leading-relaxed">
            Authorized accounts are managed under <strong className="text-[#5C5454]">Authorized Access</strong> inside the owner dashboard.
          </p>

          {authError && (
            <div className="mt-6 text-xs text-[#9F1239] bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 text-left leading-relaxed space-y-2">
              <p>{authError}</p>
              {isNetworkOrDomainIssue && (
                <ul className="list-disc pl-4 space-y-1 text-[#7F1D1D]">
                  <li>
                    Try opening this app directly in its own browser tab (outside the embedded
                    preview) and temporarily turning off ad blockers or Brave Shields.
                  </li>
                  <li>
                    In{' '}
                    <a
                      href={`https://console.firebase.google.com/project/${FIREBASE_PROJECT_ID}/authentication/settings`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline font-medium"
                    >
                      Firebase Console → Authentication → Settings
                    </a>
                    , confirm <strong>{currentHost || 'this domain'}</strong> is listed under{' '}
                    <strong>Authorized domains</strong>.
                  </li>
                  <li>
                    In{' '}
                    <a
                      href={`https://console.firebase.google.com/project/${FIREBASE_PROJECT_ID}/authentication/providers`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline font-medium"
                    >
                      Authentication → Sign-in method
                    </a>
                    , confirm <strong>Google</strong> is enabled.
                  </li>
                </ul>
              )}
            </div>
          )}
        </div>
      </main>
    );
  }

  // Signed-in but email not verified yet
  if (!user.emailVerified) {
    return (
      <main className="max-w-[1200px] mx-auto px-5 md:px-8 py-16 md:py-24">
        <div className="max-w-lg mx-auto bg-white border border-[#EDE4E5] p-8 md:p-12 text-center">
          <Mail className="w-8 h-8 text-[#C81E2B] mx-auto mb-4" />
          <p className="text-xs uppercase tracking-[0.16em] text-[#C81E2B] mb-2">
            Email Verification Required
          </p>
          <h1 className="font-serif text-3xl text-[#171414] mb-3">
            Verified Google account required
          </h1>
          <p className="text-sm text-[#5C5454] leading-relaxed mb-7">
            The signed-in email (<span className="font-medium text-[#171414]">{user.email}</span>)
            is not marked as verified. Please sign in with your verified Google account.
          </p>

          <div className="space-y-3">
            <button
              type="button"
              disabled={checkingVerification}
              onClick={handleCheckVerified}
              className="w-full py-3 px-6 text-sm font-medium bg-[#C81E2B] text-white hover:bg-[#A61621] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {checkingVerification ? 'Checking status...' : 'Refresh account status'}
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="text-xs text-[#8A8080] hover:text-[#171414] underline underline-offset-4 pt-2 cursor-pointer"
            >
              Sign out &amp; switch account
            </button>
          </div>

          {authError && (
            <p className="mt-4 text-xs text-[#9F1239] bg-[#FEF2F2] border border-[#FECACA] px-3.5 py-2.5 text-left">
              {authError}
            </p>
          )}
        </div>
      </main>
    );
  }

  // Signed-in and verified, but NOT authorized admin
  if (!isAdmin) {
    return (
      <main className="max-w-[1200px] mx-auto px-5 md:px-8 py-16 md:py-24">
        <div className="max-w-lg mx-auto bg-white border border-[#EDE4E5] p-8 md:p-12 text-center">
          <p className="text-xs uppercase tracking-[0.16em] text-[#C81E2B] mb-3">
            Restricted Access
          </p>
          <h1 className="font-serif text-3xl text-[#171414] mb-3">
            Admin access required
          </h1>
          <p className="text-sm text-[#5C5454] leading-relaxed mb-6">
            You are signed in as <span className="font-medium text-[#171414]">{user.email}</span>.
            Only authorized LOVE CLINIC accounts ({BOOTSTRAPPED_ADMIN_EMAIL} or{' '}
            {AUTHORIZED_FOUNDER_EMAIL}) can modify website content and read private enquiries.
          </p>
          <button
            type="button"
            onClick={handleSignOut}
            className="px-6 py-2.5 text-sm font-medium bg-[#171414] text-white hover:bg-[#C81E2B] transition-colors cursor-pointer"
          >
            Sign out &amp; switch account
          </button>
        </div>
      </main>
    );
  }

  const newEnquiryCount = enquiries.filter((e) => e.status === EnquiryStatus.NEW).length;
  const filteredEnquiries =
    enquiryFilter === 'All'
      ? enquiries
      : enquiries.filter((e) => e.type === enquiryFilter);

  return (
    <main className="max-w-[1320px] mx-auto px-5 md:px-8 py-10 md:py-12">
      {/* Top Admin Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#EDE4E5] mb-8">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-[#C81E2B] mb-1.5">
            Private Admin Dashboard
          </p>
          <h1 className="font-serif text-3xl md:text-4xl font-medium text-[#171414]">
            Manage LOVE CLINIC
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#5C5454]">
          <span className="break-all sm:break-normal">{user.email}</span>
          <button
            type="button"
            onClick={() => onNavigate('about')}
            className="text-[#C81E2B] hover:text-[#A61621] font-medium underline underline-offset-4 cursor-pointer"
          >
            View Live About Page
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 text-[#171414] hover:text-[#C81E2B] font-medium cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </header>

      {/* One-time starter cloud seed banner if Firestore is still empty */}
      {!cloudSeeded && (
        <div className="mb-8 p-5 bg-[#FDF1F2] border border-[#F0C5C9] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Database className="w-5 h-5 text-[#C81E2B] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-[#171414]">
                Initialize starter content in Cloud Database
              </p>
              <p className="text-xs text-[#5C5454] mt-0.5">
                Copy the initial founder profile, educational library, and MC portfolio into
                Firestore so everything can be edited and deleted live.
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={seedingCloud}
            onClick={handleSeedCloud}
            className="px-4 py-2 text-xs font-medium bg-[#C81E2B] text-white hover:bg-[#A61621] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {seedingCloud ? 'Initializing...' : 'Initialize Database'}
          </button>
        </div>
      )}

      {notice && (
        <div
          role="status"
          className={`mb-6 px-4 py-3 text-sm border flex items-center gap-2 ${
            notice.kind === 'success'
              ? 'bg-white border-[#C81E2B]/30 text-[#171414]'
              : 'bg-[#FEF2F2] border-[#FECACA] text-[#9F1239]'
          }`}
        >
          {notice.kind === 'success' && <Check className="w-4 h-4 text-[#C81E2B] shrink-0" />}
          <span>{notice.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3 min-w-0">
          <nav
            aria-label="Admin sections"
            className="flex lg:flex-col overflow-x-auto lg:overflow-visible max-w-full gap-1 pb-2 lg:pb-0 border-b lg:border-b-0 lg:border-r border-[#EDE4E5] lg:pr-6"
          >
            {(
              [
                { id: 'overview', label: 'Overview' },
                { id: 'profile', label: 'Founder Profile' },
                { id: 'education', label: 'Education Library' },
                { id: 'portfolio', label: 'MC Portfolio' },
                { id: 'radio', label: 'Radio & Broadcast' },
                {
                  id: 'enquiries',
                  label:
                    newEnquiryCount > 0
                      ? `Enquiries (${newEnquiryCount} new)`
                      : 'Enquiries',
                },
                ...(isSuperAdmin
                  ? [{ id: 'access' as AdminTab, label: 'Authorized Access' }]
                  : []),
              ] as { id: AdminTab; label: string }[]
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2.5 text-left text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#FDF1F2] text-[#C81E2B]'
                      : 'text-[#5C5454] hover:text-[#171414] hover:bg-[#FDF5F6]/70'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Admin Workspace */}
        <section className="lg:col-span-9 min-w-0">
          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-10">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pb-8 border-b border-[#EDE4E5]">
                <div>
                  <p className="text-xs uppercase tracking-[0.12em] text-[#8A8080] mb-1">
                    Education Entries
                  </p>
                  <p className="font-serif text-4xl text-[#171414] tabular-nums">
                    {educationItems.length}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.12em] text-[#8A8080] mb-1">
                    MC Highlights
                  </p>
                  <p className="font-serif text-4xl text-[#171414] tabular-nums">
                    {portfolioItems.length}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.12em] text-[#8A8080] mb-1">
                    New Enquiries
                  </p>
                  <p className="font-serif text-4xl text-[#C81E2B] tabular-nums">
                    {newEnquiryCount}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.12em] text-[#8A8080] mb-1">
                    Total Enquiries
                  </p>
                  <p className="font-serif text-4xl text-[#171414] tabular-nums">
                    {enquiries.length}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <button
                  type="button"
                  onClick={() => setActiveTab('profile')}
                  className="text-left p-6 bg-white border border-[#EDE4E5] hover:border-[#C81E2B] transition-colors cursor-pointer"
                >
                  <h2 className="font-serif text-2xl text-[#171414] mb-2">
                    Edit Founder Profile
                  </h2>
                  <p className="text-xs text-[#5C5454] leading-relaxed">
                    Update full name, portrait photo, titles, biography, mission, vision, and
                    social links.
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('education')}
                  className="text-left p-6 bg-white border border-[#EDE4E5] hover:border-[#C81E2B] transition-colors cursor-pointer"
                >
                  <h2 className="font-serif text-2xl text-[#171414] mb-2">
                    Publish Lessons
                  </h2>
                  <p className="text-xs text-[#5C5454] leading-relaxed">
                    Add articles, video lessons, discussions, news, and guides for couples and
                    singles.
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('enquiries')}
                  className="text-left p-6 bg-white border border-[#EDE4E5] hover:border-[#C81E2B] transition-colors cursor-pointer"
                >
                  <h2 className="font-serif text-2xl text-[#171414] mb-2">
                    Review Enquiries
                  </h2>
                  <p className="text-xs text-[#5C5454] leading-relaxed">
                    Manage private Marriage Connect enquiries, MC bookings, and speaking invites.
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('radio')}
                  className="text-left p-6 bg-white border border-[#EDE4E5] hover:border-[#C81E2B] transition-colors cursor-pointer"
                >
                  <h2 className="font-serif text-2xl text-[#171414] mb-2">
                    Radio &amp; Broadcast
                  </h2>
                  <p className="text-xs text-[#5C5454] leading-relaxed">
                    Update {radioSettings.stationName}, programme schedule, topics, stream link,
                    and broadcast highlights.
                  </p>
                </button>
              </div>
            </div>
          )}

          {/* FOUNDER PROFILE EDITOR */}
          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="space-y-10">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#EDE4E5]">
                <div>
                  <h2 className="font-serif text-3xl text-[#171414]">Founder Profile</h2>
                  <p className="text-xs text-[#5C5454] mt-1">
                    Every change saved here updates automatically across the public About and
                    Home pages.
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="px-6 py-2.5 text-sm font-medium bg-[#C81E2B] text-white hover:bg-[#A61621] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {savingProfile
                    ? 'Saving...'
                    : profileDirty
                      ? 'Save Profile Changes'
                      : 'Save Profile'}
                </button>
              </div>

              {/* Portrait Upload Section */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-[#EDE4E5] items-start">
                <div className="md:col-span-4 w-full max-w-[240px] mx-auto md:mx-0">
                  <FounderPortrait
                    photoUrl={draft.profilePhotoUrl}
                    fullName={draft.fullName}
                  />
                </div>
                <div className="md:col-span-8 space-y-4">
                  <h3 className="font-serif text-2xl text-[#171414]">
                    Founder Photograph
                  </h3>
                  <p className="text-xs text-[#5C5454] leading-relaxed">
                    Upload the founder’s portrait photograph directly from your phone or computer,
                    or paste an image link below. You can replace this image anytime.
                  </p>

                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      ref={photoInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handlePortraitUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => photoInputRef.current?.click()}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#171414] text-white hover:bg-[#C81E2B] transition-colors cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Portrait Photo</span>
                    </button>

                    {draft.profilePhotoUrl && (
                      <button
                        type="button"
                        onClick={() => updateDraft('profilePhotoUrl', '')}
                        className="px-4 py-2.5 text-xs font-medium text-[#9F1239] border border-[#EDE4E5] bg-white hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                      >
                        Remove Photo
                      </button>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#171414] mb-1.5">
                      Or paste an image URL
                    </label>
                    <input
                      type="url"
                      value={
                        draft.profilePhotoUrl.startsWith('data:')
                          ? ''
                          : draft.profilePhotoUrl
                      }
                      onChange={(e) => updateDraft('profilePhotoUrl', e.target.value)}
                      placeholder={
                        draft.profilePhotoUrl.startsWith('data:')
                          ? 'Uploaded photograph stored — paste URL here to replace'
                          : 'https://...'
                      }
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#EDE4E5] text-[#171414]"
                    />
                  </div>
                </div>
              </div>

              {/* Core Identity */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-medium text-[#171414] mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={draft.fullName}
                    onChange={(e) => updateDraft('fullName', e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#EDE4E5] text-[#171414]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#171414] mb-1.5">
                    Brand Tagline
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={200}
                    value={draft.brandTagline}
                    onChange={(e) => updateDraft('brandTagline', e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#EDE4E5] text-[#171414]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#171414] mb-1.5">
                  Professional Titles
                </label>
                <input
                  type="text"
                  required
                  maxLength={240}
                  value={draft.professionalTitles}
                  onChange={(e) => updateDraft('professionalTitles', e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#EDE4E5] text-[#171414]"
                />
                <p className="text-[11px] text-[#8A8080] mt-1">
                  Recommended positioning: Love, Relationship &amp; Marriage Educator | Marriage
                  Connect Facilitator | Master of Ceremonies (MC)
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#171414] mb-1.5">
                  Welcome Introduction (About Page Opening)
                </label>
                <textarea
                  rows={10}
                  required
                  maxLength={6000}
                  value={draft.introduction}
                  onChange={(e) => updateDraft('introduction', e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#EDE4E5] text-[#171414] leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-medium text-[#171414] mb-1.5">
                    Biography
                  </label>
                  <textarea
                    rows={5}
                    maxLength={6000}
                    value={draft.biography}
                    onChange={(e) => updateDraft('biography', e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#EDE4E5] text-[#171414]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#171414] mb-1.5">
                    Professional Background
                  </label>
                  <textarea
                    rows={5}
                    maxLength={6000}
                    value={draft.professionalBackground}
                    onChange={(e) =>
                      updateDraft('professionalBackground', e.target.value)
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#EDE4E5] text-[#171414]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-medium text-[#171414] mb-1.5">
                    Mission Statement
                  </label>
                  <textarea
                    rows={3}
                    maxLength={1500}
                    value={draft.mission}
                    onChange={(e) => updateDraft('mission', e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#EDE4E5] text-[#171414]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#171414] mb-1.5">
                    Vision Statement
                  </label>
                  <textarea
                    rows={3}
                    maxLength={1500}
                    value={draft.vision}
                    onChange={(e) => updateDraft('vision', e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#EDE4E5] text-[#171414]"
                  />
                </div>
              </div>

              {/* Experience Editor */}
              <div className="pt-6 border-t border-[#EDE4E5] space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-2xl text-[#171414]">Experience</h3>
                  <button
                    type="button"
                    onClick={addExperience}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C81E2B] hover:text-[#A61621] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add role</span>
                  </button>
                </div>
                <div className="space-y-4">
                  {draft.experience.map((exp) => (
                    <div
                      key={exp.id}
                      className="p-4 bg-white border border-[#EDE4E5] space-y-3"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <input
                          type="text"
                          value={exp.role}
                          onChange={(e) =>
                            updateExperience(exp.id, { role: e.target.value })
                          }
                          placeholder="Role / Title"
                          className="px-3 py-2 text-sm bg-[#FFFFFF] border border-[#EDE4E5]"
                        />
                        <input
                          type="text"
                          value={exp.organization}
                          onChange={(e) =>
                            updateExperience(exp.id, { organization: e.target.value })
                          }
                          placeholder="Organisation"
                          className="px-3 py-2 text-sm bg-[#FFFFFF] border border-[#EDE4E5]"
                        />
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={exp.period}
                            onChange={(e) =>
                              updateExperience(exp.id, { period: e.target.value })
                            }
                            placeholder="Years (e.g. 2020 – Present)"
                            className="flex-1 px-3 py-2 text-sm bg-[#FFFFFF] border border-[#EDE4E5]"
                          />
                          <button
                            type="button"
                            aria-label="Remove experience entry"
                            onClick={() => removeExperience(exp.id)}
                            className="px-2.5 text-[#9F1239] hover:bg-[#FEF2F2] border border-[#EDE4E5] cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <textarea
                        rows={2}
                        value={exp.description}
                        onChange={(e) =>
                          updateExperience(exp.id, { description: e.target.value })
                        }
                        placeholder="Short description of responsibilities and impact"
                        className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-[#EDE4E5]"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Qualifications Editor */}
              <div className="pt-6 border-t border-[#EDE4E5] space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-2xl text-[#171414]">Qualifications</h3>
                  <button
                    type="button"
                    onClick={addQualification}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C81E2B] hover:text-[#A61621] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add qualification</span>
                  </button>
                </div>
                <div className="space-y-3">
                  {draft.qualifications.length === 0 ? (
                    <p className="text-xs text-[#8A8080] py-2">
                      No qualifications listed. This section remains hidden on the public About
                      page until you add one.
                    </p>
                  ) : (
                    draft.qualifications.map((qual) => (
                      <div
                        key={qual.id}
                        className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center p-3 bg-white border border-[#EDE4E5]"
                      >
                        <input
                          type="text"
                          value={qual.title}
                          onChange={(e) =>
                            updateQualification(qual.id, { title: e.target.value })
                          }
                          placeholder="Qualification / Certificate"
                          className="md:col-span-5 px-3 py-2 text-sm bg-white border border-[#EDE4E5]"
                        />
                        <input
                          type="text"
                          value={qual.institution}
                          onChange={(e) =>
                            updateQualification(qual.id, { institution: e.target.value })
                          }
                          placeholder="Institution"
                          className="md:col-span-4 px-3 py-2 text-sm bg-white border border-[#EDE4E5]"
                        />
                        <div className="md:col-span-3 flex gap-2">
                          <input
                            type="text"
                            value={qual.year}
                            onChange={(e) =>
                              updateQualification(qual.id, { year: e.target.value })
                            }
                            placeholder="Year"
                            className="flex-1 px-3 py-2 text-sm bg-white border border-[#EDE4E5]"
                          />
                          <button
                            type="button"
                            aria-label="Remove qualification"
                            onClick={() => removeQualification(qual.id)}
                            className="px-2.5 text-[#9F1239] hover:bg-[#FEF2F2] border border-[#EDE4E5] cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Contact & Social Media */}
              <div className="pt-6 border-t border-[#EDE4E5] space-y-5">
                <h3 className="font-serif text-2xl text-[#171414]">
                  Contact &amp; Social Media Links
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <input
                    type="email"
                    maxLength={180}
                    value={draft.contactEmail}
                    onChange={(e) => updateDraft('contactEmail', e.target.value)}
                    placeholder="Public email address"
                    className="px-3.5 py-2.5 text-sm bg-white border border-[#EDE4E5]"
                  />
                  <input
                    type="tel"
                    maxLength={60}
                    value={draft.contactPhone}
                    onChange={(e) => updateDraft('contactPhone', e.target.value)}
                    placeholder="Public phone / WhatsApp"
                    className="px-3.5 py-2.5 text-sm bg-white border border-[#EDE4E5]"
                  />
                  <input
                    type="text"
                    maxLength={160}
                    value={draft.location}
                    onChange={(e) => updateDraft('location', e.target.value)}
                    placeholder="City / Country"
                    className="px-3.5 py-2.5 text-sm bg-white border border-[#EDE4E5]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {(
                    [
                      'instagram',
                      'youtube',
                      'facebook',
                      'linkedin',
                      'x',
                      'tiktok',
                      'website',
                    ] as const
                  ).map((network) => (
                    <div key={network}>
                      <label className="block text-xs text-[#5C5454] capitalize mb-1">
                        {network}
                      </label>
                      <input
                        type="url"
                        maxLength={500}
                        value={draft.socialLinks[network]}
                        onChange={(e) =>
                          updateDraft('socialLinks', {
                            ...draft.socialLinks,
                            [network]: e.target.value,
                          })
                        }
                        placeholder="https://..."
                        className="w-full px-3 py-2 text-sm bg-white border border-[#EDE4E5]"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Marriage Connect Summary Copy */}
              <div className="pt-6 border-t border-[#EDE4E5] space-y-4">
                <h3 className="font-serif text-2xl text-[#171414]">
                  Marriage Connect Page Copy
                </h3>
                <input
                  type="text"
                  maxLength={200}
                  value={draft.marriageConnectHeadline}
                  onChange={(e) =>
                    updateDraft('marriageConnectHeadline', e.target.value)
                  }
                  placeholder="Headline"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#EDE4E5]"
                />
                <textarea
                  rows={3}
                  maxLength={3000}
                  value={draft.marriageConnectDescription}
                  onChange={(e) =>
                    updateDraft('marriageConnectDescription', e.target.value)
                  }
                  placeholder="Short service description"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#EDE4E5]"
                />
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="px-7 py-3 text-sm font-medium bg-[#C81E2B] text-white hover:bg-[#A61621] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {savingProfile ? 'Saving...' : 'Save Profile Changes'}
                </button>
              </div>
            </form>
          )}

          {/* EDUCATION MANAGER */}
          {activeTab === 'education' && (
            <div className="space-y-10">
              <form
                onSubmit={handleSaveEdu}
                className="bg-white border border-[#EDE4E5] p-6 space-y-5"
              >
                <div className="flex items-center justify-between pb-3 border-b border-[#EDE4E5]">
                  <h2 className="font-serif text-2xl text-[#171414]">
                    {eduEditingId ? 'Edit Educational Entry' : 'Add Educational Entry'}
                  </h2>
                  {eduEditingId && (
                    <button
                      type="button"
                      onClick={resetEduForm}
                      className="text-xs text-[#5C5454] underline cursor-pointer"
                    >
                      Cancel edit
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    maxLength={180}
                    value={eduForm.title}
                    onChange={(e) =>
                      setEduForm((prev) => ({ ...prev, title: e.target.value }))
                    }
                    placeholder="Title *"
                    className="px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-[#EDE4E5]"
                  />
                  <select
                    value={eduForm.category}
                    onChange={(e) =>
                      setEduForm((prev) => ({
                        ...prev,
                        category: e.target.value as EducationCategory,
                      }))
                    }
                    className="px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-[#EDE4E5]"
                  >
                    {Object.values(EducationCategory).map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <select
                    value={eduForm.topic}
                    onChange={(e) =>
                      setEduForm((prev) => ({ ...prev, topic: e.target.value }))
                    }
                    className="px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-[#EDE4E5]"
                  >
                    {RELATIONSHIP_TOPICS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  <select
                    value={eduForm.audience}
                    onChange={(e) =>
                      setEduForm((prev) => ({
                        ...prev,
                        audience: e.target.value as AudienceType,
                      }))
                    }
                    className="px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-[#EDE4E5]"
                  >
                    {Object.values(AudienceType).map((aud) => (
                      <option key={aud} value={aud}>
                        {aud}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    maxLength={60}
                    value={eduForm.durationOrReadTime}
                    onChange={(e) =>
                      setEduForm((prev) => ({
                        ...prev,
                        durationOrReadTime: e.target.value,
                      }))
                    }
                    placeholder="e.g. 5 min read"
                    className="px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-[#EDE4E5]"
                  />
                </div>

                <input
                  type="text"
                  required
                  maxLength={600}
                  value={eduForm.summary}
                  onChange={(e) =>
                    setEduForm((prev) => ({ ...prev, summary: e.target.value }))
                  }
                  placeholder="Short summary *"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-[#EDE4E5]"
                />

                <textarea
                  rows={5}
                  required
                  maxLength={12000}
                  value={eduForm.content}
                  onChange={(e) =>
                    setEduForm((prev) => ({ ...prev, content: e.target.value }))
                  }
                  placeholder="Full article or lesson notes *"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-[#EDE4E5]"
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[#5C5454] mb-1">
                      Video URL (YouTube / Vimeo, optional)
                    </label>
                    <input
                      type="url"
                      maxLength={1000}
                      value={eduForm.videoUrl}
                      onChange={(e) =>
                        setEduForm((prev) => ({ ...prev, videoUrl: e.target.value }))
                      }
                      placeholder="https://youtube.com/watch?v=..."
                      className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-[#EDE4E5]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#5C5454] mb-1">
                      Cover image (upload or URL)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="url"
                        value={
                          (eduForm.imageUrl ?? '').startsWith('data:')
                            ? ''
                            : eduForm.imageUrl
                        }
                        onChange={(e) =>
                          setEduForm((prev) => ({ ...prev, imageUrl: e.target.value }))
                        }
                        placeholder="https://..."
                        className="flex-1 px-3 py-2 text-sm bg-[#FFFFFF] border border-[#EDE4E5]"
                      />
                      <input
                        ref={eduPhotoRef}
                        type="file"
                        accept="image/*"
                        onChange={handleEduImageUpload}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => eduPhotoRef.current?.click()}
                        className="px-3 py-2 text-xs font-medium border border-[#EDE4E5] bg-[#FFFFFF] hover:bg-[#FDF5F6] whitespace-nowrap cursor-pointer"
                      >
                        Upload
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-[#5C5454] mb-1">
                    Reflection prompts (one per line, optional)
                  </label>
                  <textarea
                    rows={2}
                    value={promptsText}
                    onChange={(e) => setPromptsText(e.target.value)}
                    placeholder="Question 1..."
                    className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-[#EDE4E5]"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <label className="inline-flex items-center gap-2 text-xs text-[#171414] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(eduForm.featured)}
                      onChange={(e) =>
                        setEduForm((prev) => ({ ...prev, featured: e.target.checked }))
                      }
                      className="accent-[#C81E2B]"
                    />
                    <span>Feature as lead story on Home page</span>
                  </label>
                  <button
                    type="submit"
                    disabled={savingEdu}
                    className="px-6 py-2.5 text-sm font-medium bg-[#C81E2B] text-white hover:bg-[#A61621] disabled:opacity-60 cursor-pointer"
                  >
                    {savingEdu
                      ? 'Saving...'
                      : eduEditingId
                        ? 'Update Entry'
                        : 'Publish Entry'}
                  </button>
                </div>
              </form>

              <div className="divide-y divide-[#EDE4E5] border-t border-b border-[#EDE4E5] bg-white">
                {educationItems.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-xs text-[#C81E2B] mb-0.5">
                        {item.category} · {item.topic} · {item.audience}
                        {item.featured ? ' · Featured' : ''}
                      </p>
                      <h3 className="font-serif text-xl text-[#171414]">{item.title}</h3>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEditEdu(item)}
                        className="text-xs font-medium text-[#171414] hover:text-[#C81E2B] underline underline-offset-4 cursor-pointer"
                      >
                        Edit
                      </button>
                      {confirmDeleteId === item.id ? (
                        <button
                          type="button"
                          onClick={() => handleDeleteEdu(item.id)}
                          className="text-xs font-medium text-[#9F1239] underline underline-offset-4 cursor-pointer"
                        >
                          Confirm delete
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.id)}
                          className="text-xs text-[#8A8080] hover:text-[#9F1239] cursor-pointer"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MC PORTFOLIO MANAGER */}
          {activeTab === 'portfolio' && (
            <div className="space-y-10">
              <form
                onSubmit={handleSaveMc}
                className="bg-white border border-[#EDE4E5] p-6 space-y-5"
              >
                <div className="flex items-center justify-between pb-3 border-b border-[#EDE4E5]">
                  <h2 className="font-serif text-2xl text-[#171414]">
                    {mcEditingId ? 'Edit MC Highlight' : 'Add MC Highlight'}
                  </h2>
                  {mcEditingId && (
                    <button
                      type="button"
                      onClick={resetMcForm}
                      className="text-xs text-[#5C5454] underline cursor-pointer"
                    >
                      Cancel edit
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    maxLength={180}
                    value={mcForm.title}
                    onChange={(e) =>
                      setMcForm((prev) => ({ ...prev, title: e.target.value }))
                    }
                    placeholder="Event title *"
                    className="px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-[#EDE4E5]"
                  />
                  <select
                    value={mcForm.eventType}
                    onChange={(e) =>
                      setMcForm((prev) => ({ ...prev, eventType: e.target.value }))
                    }
                    className="px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-[#EDE4E5]"
                  >
                    {MC_EVENT_TYPES.map((evt) => (
                      <option key={evt} value={evt}>
                        {evt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <select
                    value={mcForm.mediaType}
                    onChange={(e) =>
                      setMcForm((prev) => ({
                        ...prev,
                        mediaType: e.target.value as McMediaType,
                      }))
                    }
                    className="px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-[#EDE4E5]"
                  >
                    <option value={McMediaType.PHOTO}>Photo</option>
                    <option value={McMediaType.VIDEO}>Video</option>
                  </select>
                  <input
                    type="text"
                    maxLength={160}
                    value={mcForm.location}
                    onChange={(e) =>
                      setMcForm((prev) => ({ ...prev, location: e.target.value }))
                    }
                    placeholder="Venue / City"
                    className="px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-[#EDE4E5]"
                  />
                  <input
                    type="date"
                    value={mcForm.date}
                    onChange={(e) =>
                      setMcForm((prev) => ({ ...prev, date: e.target.value }))
                    }
                    className="px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-[#EDE4E5]"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[#5C5454] mb-1">
                      Photograph / Thumbnail (upload or URL)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="url"
                        value={
                          mcForm.imageUrl.startsWith('data:') ? '' : mcForm.imageUrl
                        }
                        onChange={(e) =>
                          setMcForm((prev) => ({ ...prev, imageUrl: e.target.value }))
                        }
                        placeholder="https://..."
                        className="flex-1 px-3 py-2 text-sm bg-[#FFFFFF] border border-[#EDE4E5]"
                      />
                      <input
                        ref={mcPhotoRef}
                        type="file"
                        accept="image/*"
                        onChange={handleMcImageUpload}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => mcPhotoRef.current?.click()}
                        className="px-3 py-2 text-xs font-medium border border-[#EDE4E5] bg-[#FFFFFF] hover:bg-[#FDF5F6] whitespace-nowrap cursor-pointer"
                      >
                        Upload
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-[#5C5454] mb-1">
                      Video URL (YouTube / Vimeo, optional)
                    </label>
                    <input
                      type="url"
                      maxLength={1000}
                      value={mcForm.videoUrl}
                      onChange={(e) =>
                        setMcForm((prev) => ({ ...prev, videoUrl: e.target.value }))
                      }
                      placeholder="https://youtube.com/..."
                      className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-[#EDE4E5]"
                    />
                  </div>
                </div>

                <textarea
                  rows={3}
                  required
                  maxLength={2000}
                  value={mcForm.highlight}
                  onChange={(e) =>
                    setMcForm((prev) => ({ ...prev, highlight: e.target.value }))
                  }
                  placeholder="Event highlight description *"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-[#EDE4E5]"
                />

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={savingMc}
                    className="px-6 py-2.5 text-sm font-medium bg-[#C81E2B] text-white hover:bg-[#A61621] disabled:opacity-60 cursor-pointer"
                  >
                    {savingMc
                      ? 'Saving...'
                      : mcEditingId
                        ? 'Update Highlight'
                        : 'Add Highlight'}
                  </button>
                </div>
              </form>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {portfolioItems.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white border border-[#EDE4E5] overflow-hidden flex flex-col"
                  >
                    <div className="aspect-[16/9] bg-[#FDF5F6]">
                      <SafeImage
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-full h-full object-cover"
                        fallbackVariant="event"
                      />
                    </div>
                    <div className="p-4 flex flex-col flex-1">
                      <p className="text-xs text-[#C81E2B] mb-1">
                        {item.eventType} · {item.mediaType}
                      </p>
                      <h3 className="font-serif text-xl text-[#171414] mb-2">
                        {item.title}
                      </h3>
                      <div className="mt-auto pt-3 border-t border-[#EDE4E5] flex items-center gap-4">
                        <button
                          type="button"
                          onClick={() => startEditMc(item)}
                          className="text-xs font-medium text-[#171414] hover:text-[#C81E2B] underline underline-offset-4 cursor-pointer"
                        >
                          Edit
                        </button>
                        {confirmDeleteId === item.id ? (
                          <button
                            type="button"
                            onClick={() => handleDeleteMc(item.id)}
                            className="text-xs font-medium text-[#9F1239] underline underline-offset-4 cursor-pointer"
                          >
                            Confirm delete
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            className="text-xs text-[#8A8080] hover:text-[#9F1239] cursor-pointer"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ENQUIRIES INBOX */}
          {activeTab === 'enquiries' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-serif text-3xl text-[#171414]">Private Enquiries</h2>
                <div className="flex flex-wrap gap-1 p-1 bg-[#FDF5F6]">
                  {['All', 'Marriage Connect', 'MC Booking', 'Speaking & Education'].map(
                    (filter) => (
                      <button
                        key={filter}
                        type="button"
                        onClick={() => setEnquiryFilter(filter)}
                        className={`px-3 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer ${
                          enquiryFilter === filter
                            ? 'bg-white text-[#171414] shadow-xs'
                            : 'text-[#5C5454] hover:text-[#171414]'
                        }`}
                      >
                        {filter === 'Speaking & Education' ? 'Speaking' : filter}
                      </button>
                    )
                  )}
                </div>
              </div>

              {loadingEnquiries ? (
                <p className="text-sm text-[#5C5454]">Loading enquiries...</p>
              ) : filteredEnquiries.length === 0 ? (
                <div className="p-10 text-center bg-white border border-[#EDE4E5]">
                  <p className="font-serif text-2xl text-[#171414] mb-1">
                    No enquiries yet
                  </p>
                  <p className="text-xs text-[#5C5454]">
                    Submitted Marriage Connect enquiries, MC bookings, and speaking requests
                    will appear here privately.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-5 divide-y divide-[#EDE4E5] border border-[#EDE4E5] bg-white">
                    {filteredEnquiries.map((enq) => (
                      <button
                        key={enq.id}
                        type="button"
                        onClick={() => openEnquiry(enq)}
                        className={`w-full text-left p-4 transition-colors cursor-pointer ${
                          selectedEnquiry?.id === enq.id
                            ? 'bg-[#FDF1F2]'
                            : 'hover:bg-[#FFFFFF]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-xs text-[#5C5454] mb-1">
                          <span className="text-[#C81E2B] font-medium">{enq.type}</span>
                          <span>{enq.status}</span>
                        </div>
                        <p className="font-serif text-xl text-[#171414]">{enq.fullName}</p>
                        <p className="text-xs text-[#8A8080] mt-0.5 truncate tabular-nums">
                          {formatShortDate(enq.createdAt)} · {enq.email}
                        </p>
                      </button>
                    ))}
                  </div>

                  <div className="lg:col-span-7 bg-white border border-[#EDE4E5] p-6">
                    {!selectedEnquiry ? (
                      <p className="text-sm text-[#5C5454]">
                        Select an enquiry to view details, update status, or add private notes.
                      </p>
                    ) : (
                      <div className="space-y-5">
                        <div className="pb-4 border-b border-[#EDE4E5]">
                          <p className="text-xs text-[#C81E2B] mb-1">
                            {selectedEnquiry.type} · {formatShortDate(selectedEnquiry.createdAt)}
                          </p>
                          <h3 className="font-serif text-3xl text-[#171414]">
                            {selectedEnquiry.fullName}
                          </h3>
                          <p className="text-sm text-[#5C5454] mt-1">
                            {selectedEnquiry.email}
                            {selectedEnquiry.phone ? ` · ${selectedEnquiry.phone}` : ''}
                            {selectedEnquiry.location ? ` · ${selectedEnquiry.location}` : ''}
                          </p>
                        </div>

                        {(selectedEnquiry.enquiryFocus ||
                          selectedEnquiry.eventType ||
                          selectedEnquiry.eventDate) && (
                          <div className="text-xs text-[#5C5454] flex flex-wrap gap-x-4 gap-y-1">
                            {selectedEnquiry.enquiryFocus && (
                              <span>Focus: {selectedEnquiry.enquiryFocus}</span>
                            )}
                            {selectedEnquiry.eventType && (
                              <span>Event: {selectedEnquiry.eventType}</span>
                            )}
                            {selectedEnquiry.eventDate && (
                              <span>Date: {selectedEnquiry.eventDate}</span>
                            )}
                          </div>
                        )}

                        <p className="text-sm leading-relaxed text-[#171414] whitespace-pre-line">
                          {selectedEnquiry.message}
                        </p>

                        <div className="pt-4 border-t border-[#EDE4E5] space-y-4">
                          <div>
                            <label className="block text-xs font-medium text-[#171414] mb-1.5">
                              Status
                            </label>
                            <select
                              value={enquiryStatusDraft}
                              onChange={(e) =>
                                setEnquiryStatusDraft(e.target.value as EnquiryStatus)
                              }
                              className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-[#EDE4E5]"
                            >
                              {Object.values(EnquiryStatus).map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-[#171414] mb-1.5">
                              Private Founder Notes
                            </label>
                            <textarea
                              rows={3}
                              maxLength={2000}
                              value={enquiryNotesDraft}
                              onChange={(e) => setEnquiryNotesDraft(e.target.value)}
                              className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-[#EDE4E5]"
                              placeholder="Follow-up reminders..."
                            />
                          </div>
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            {confirmDeleteId === selectedEnquiry.id ? (
                              <button
                                type="button"
                                onClick={() => handleDeleteEnquiry(selectedEnquiry.id)}
                                className="text-xs font-medium text-[#9F1239] underline cursor-pointer"
                              >
                                Confirm permanent delete
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(selectedEnquiry.id)}
                                className="text-xs text-[#8A8080] hover:text-[#9F1239] cursor-pointer"
                              >
                                Delete enquiry
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={savingEnquiry}
                              onClick={handleUpdateEnquiry}
                              className="px-5 py-2 text-sm font-medium bg-[#C81E2B] text-white hover:bg-[#A61621] disabled:opacity-60 cursor-pointer"
                            >
                              {savingEnquiry ? 'Saving...' : 'Save Updates'}
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* RADIO & BROADCAST */}
          {activeTab === 'radio' && (
            <RadioAdminPanel
              currentUserUid={user.uid}
              radioSettings={radioSettings}
              programmes={adminRadioProgrammes}
              onSettingsUpdated={onRadioSettingsUpdated}
              onProgrammesUpdated={handleRadioProgrammesChange}
              onNotice={showNotice}
            />
          )}

          {/* OWNER-ONLY AUTHORIZED ACCESS */}
          {activeTab === 'access' && isSuperAdmin && (
            <AuthorizedAccessPanel
              currentUserUid={user.uid}
              onNotice={showNotice}
            />
          )}
        </section>
      </div>
    </main>
  );
};
