import {
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { User } from 'firebase/auth';
import {
  AUTHORIZED_FOUNDER_EMAIL,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  DEFAULT_AUTHORIZED_EMAILS,
  handleFirestoreError,
  isOfflineError,
  OperationType,
} from '../firebase';
import {
  EducationItem,
  Enquiry,
  EnquiryStatus,
  EnquiryType,
  FounderProfile,
  McPortfolioItem,
  PostComment,
  RadioProgramme,
  RadioSettings,
} from '../types';
import {
  DEFAULT_FOUNDER_PROFILE,
  DEFAULT_MC_PORTFOLIO,
  DEFAULT_RADIO_SETTINGS,
} from '../data/defaultData';

const FOUNDER_DOC_PATH = 'siteContent';
const FOUNDER_DOC_ID = 'founderProfile';
const ACCESS_DOC_ID = 'accessControl';
const RADIO_DOC_ID = 'radioSettings';
const RADIO_COL = 'radioProgrammes';
const EDUCATION_COL = 'education';
const PORTFOLIO_COL = 'mcPortfolio';
const ENQUIRIES_COL = 'enquiries';
const ADMINS_COL = 'admins';

function clampStr(value: string | undefined | null, maxLen: number): string {
  return (value ?? '').toString().trim().slice(0, maxLen);
}

function sanitizeId(prefix: string): string {
  const raw = `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 100);
}

function timestampToIso(value: unknown): string {
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (typeof value === 'string') return value;
  return new Date().toISOString();
}

export function isSuperAdminUser(user: User | null): boolean {
  if (!user || !user.email) return false;
  return (
    user.emailVerified &&
    user.email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()
  );
}

export async function checkIsAdminUser(user: User | null): Promise<boolean> {
  if (!user || !user.email || !user.emailVerified) return false;
  const normalizedEmail = user.email.toLowerCase();

  if (normalizedEmail === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()) {
    return true;
  }

  // Check owner-managed accessControl allowlist first
  try {
    const accessSnap = await getDoc(doc(db, FOUNDER_DOC_PATH, ACCESS_DOC_ID));
    if (accessSnap.exists()) {
      const allowed = accessSnap.data()?.allowedEmails;
      if (Array.isArray(allowed)) {
        return allowed.map((e) => String(e).toLowerCase()).includes(normalizedEmail);
      }
      return false;
    }
    // Before owner saves custom accessControl doc, deprinceman0110@gmail.com is pre-authorized
    if (normalizedEmail === AUTHORIZED_FOUNDER_EMAIL.toLowerCase()) {
      return true;
    }
  } catch (error) {
    // If accessControl doc cannot be reached transiently (offline), keep pre-authorized founder working.
    // Explicit permission-denied (e.g. revoked by owner) falls through to deny.
    if (isOfflineError(error) && normalizedEmail === AUTHORIZED_FOUNDER_EMAIL.toLowerCase()) {
      console.warn('Firestore offline during access check; allowing pre-authorized founder email.');
      return true;
    }
    console.warn('Access control check denied for user:', normalizedEmail, error);
  }

  try {
    const snap = await getDoc(doc(db, ADMINS_COL, user.uid));
    return snap.exists();
  } catch (error) {
    console.warn('Admin check returned false:', `${ADMINS_COL}/${user.uid}`, error);
    return false;
  }
}

export async function fetchAccessControlEmails(): Promise<{
  allowedEmails: string[];
  existsInCloud: boolean;
}> {
  const path = `${FOUNDER_DOC_PATH}/${ACCESS_DOC_ID}`;
  try {
    const snap = await getDoc(doc(db, FOUNDER_DOC_PATH, ACCESS_DOC_ID));
    if (!snap.exists()) {
      return {
        allowedEmails: [...DEFAULT_AUTHORIZED_EMAILS],
        existsInCloud: false,
      };
    }
    const list = Array.isArray(snap.data()?.allowedEmails)
      ? snap.data().allowedEmails.map((e: unknown) => String(e).trim().toLowerCase())
      : [...DEFAULT_AUTHORIZED_EMAILS];
    if (!list.includes(BOOTSTRAPPED_ADMIN_EMAIL)) {
      list.unshift(BOOTSTRAPPED_ADMIN_EMAIL);
    }
    return { allowedEmails: list, existsInCloud: true };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveAccessControlEmails(
  emails: string[],
  uid: string
): Promise<string[]> {
  const path = `${FOUNDER_DOC_PATH}/${ACCESS_DOC_ID}`;
  const normalizedSet = new Set<string>([BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()]);
  for (const email of emails) {
    const clean = email.trim().toLowerCase();
    if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(clean)) {
      normalizedSet.add(clean);
    }
  }
  const allowedEmails = Array.from(normalizedSet).slice(0, 20);
  try {
    await setDoc(doc(db, FOUNDER_DOC_PATH, ACCESS_DOC_ID), {
      ownerEmail: BOOTSTRAPPED_ADMIN_EMAIL,
      allowedEmails,
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
    return allowedEmails;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchFounderProfile(): Promise<{
  profile: FounderProfile;
  existsInCloud: boolean;
}> {
  const path = `${FOUNDER_DOC_PATH}/${FOUNDER_DOC_ID}`;
  try {
    const snap = await getDoc(doc(db, FOUNDER_DOC_PATH, FOUNDER_DOC_ID));
    if (!snap.exists()) {
      return { profile: DEFAULT_FOUNDER_PROFILE, existsInCloud: false };
    }
    const data = snap.data();
    const rawName = String(data.fullName ?? '');
    const isLegacyPlaceholderName =
      !rawName.trim() || rawName.toLowerCase().includes('founder name placeholder');
    const rawPhoto = String(data.profilePhotoUrl ?? '');
    const rawQualifications = Array.isArray(data.qualifications)
      ? data.qualifications
      : [];
    const cleanedQualifications = rawQualifications.filter((q: { title?: string; institution?: string }) => {
      const title = (q?.title ?? '').toLowerCase();
      const inst = (q?.institution ?? '').toLowerCase();
      return (
        !title.includes('add academic qualification') &&
        !title.includes('add public speaking') &&
        !inst.includes('institution name placeholder') &&
        !inst.includes('organisation name placeholder')
      );
    });
    const rawLocation = String(data.location ?? '');
    const cleanedLocation = rawLocation.toLowerCase().includes('update location')
      ? ''
      : rawLocation;

    return {
      existsInCloud: true,
      profile: {
        ...DEFAULT_FOUNDER_PROFILE,
        fullName: isLegacyPlaceholderName ? DEFAULT_FOUNDER_PROFILE.fullName : rawName,
        professionalTitles:
          data.professionalTitles ?? DEFAULT_FOUNDER_PROFILE.professionalTitles,
        brandTagline: data.brandTagline ?? DEFAULT_FOUNDER_PROFILE.brandTagline,
        profilePhotoUrl: rawPhoto.trim() ? rawPhoto : DEFAULT_FOUNDER_PROFILE.profilePhotoUrl,
        introduction: data.introduction ?? DEFAULT_FOUNDER_PROFILE.introduction,
        biography:
          String(data.biography ?? '').toLowerCase().includes('add the founder')
            ? DEFAULT_FOUNDER_PROFILE.biography
            : data.biography ?? '',
        professionalBackground:
          String(data.professionalBackground ?? '').toLowerCase().includes('share details about speaking')
            ? DEFAULT_FOUNDER_PROFILE.professionalBackground
            : data.professionalBackground ?? '',
        experience: Array.isArray(data.experience)
          ? data.experience
          : DEFAULT_FOUNDER_PROFILE.experience,
        qualifications: cleanedQualifications,
        mission: data.mission ?? '',
        vision: data.vision ?? '',
        contactEmail: data.contactEmail ?? '',
        contactPhone:
          typeof data.contactPhone === 'string' && data.contactPhone.trim()
            ? data.contactPhone
            : DEFAULT_FOUNDER_PROFILE.contactPhone,
        location: cleanedLocation,
        socialLinks: {
          ...DEFAULT_FOUNDER_PROFILE.socialLinks,
          ...(data.socialLinks ?? {}),
        },
        marriageConnectHeadline:
          data.marriageConnectHeadline ?? DEFAULT_FOUNDER_PROFILE.marriageConnectHeadline,
        marriageConnectDescription:
          data.marriageConnectDescription ?? DEFAULT_FOUNDER_PROFILE.marriageConnectDescription,
        updatedAt: timestampToIso(data.updatedAt),
      },
    };
  } catch (error) {
    if (isOfflineError(error)) {
      console.warn('Firestore offline: using default founder profile until connection returns.');
      return { profile: DEFAULT_FOUNDER_PROFILE, existsInCloud: false };
    }
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveFounderProfileToCloud(
  profile: FounderProfile,
  uid: string
): Promise<FounderProfile> {
  const path = `${FOUNDER_DOC_PATH}/${FOUNDER_DOC_ID}`;
  const payload = {
    fullName: clampStr(profile.fullName || DEFAULT_FOUNDER_PROFILE.fullName, 120),
    professionalTitles: clampStr(
      profile.professionalTitles || DEFAULT_FOUNDER_PROFILE.professionalTitles,
      240
    ),
    brandTagline: clampStr(
      profile.brandTagline || DEFAULT_FOUNDER_PROFILE.brandTagline,
      200
    ),
    profilePhotoUrl: clampStr(profile.profilePhotoUrl, 200000),
    introduction: clampStr(profile.introduction || DEFAULT_FOUNDER_PROFILE.introduction, 6000),
    biography: clampStr(profile.biography, 6000),
    professionalBackground: clampStr(profile.professionalBackground, 6000),
    experience: (profile.experience ?? []).slice(0, 20).map((item) => ({
      id: clampStr(item.id || sanitizeId('exp'), 64),
      role: clampStr(item.role, 120),
      organization: clampStr(item.organization, 160),
      period: clampStr(item.period, 60),
      description: clampStr(item.description, 800),
    })),
    qualifications: (profile.qualifications ?? []).slice(0, 20).map((item) => ({
      id: clampStr(item.id || sanitizeId('qual'), 64),
      title: clampStr(item.title, 160),
      institution: clampStr(item.institution, 160),
      year: clampStr(item.year, 40),
    })),
    mission: clampStr(profile.mission, 1500),
    vision: clampStr(profile.vision, 1500),
    contactEmail: clampStr(profile.contactEmail, 180),
    contactPhone: clampStr(profile.contactPhone, 60),
    location: clampStr(profile.location, 160),
    socialLinks: {
      instagram: clampStr(profile.socialLinks.instagram, 500),
      youtube: clampStr(profile.socialLinks.youtube, 500),
      facebook: clampStr(profile.socialLinks.facebook, 500),
      linkedin: clampStr(profile.socialLinks.linkedin, 500),
      x: clampStr(profile.socialLinks.x, 500),
      tiktok: clampStr(profile.socialLinks.tiktok, 500),
      website: clampStr(profile.socialLinks.website, 500),
    },
    marriageConnectHeadline: clampStr(profile.marriageConnectHeadline, 200),
    marriageConnectDescription: clampStr(profile.marriageConnectDescription, 3000),
    updatedBy: uid,
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, FOUNDER_DOC_PATH, FOUNDER_DOC_ID), payload);
    return { ...profile, ...payload, updatedAt: new Date().toISOString() };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

const LEGACY_STARTER_ARTICLE_IDS = new Set([
  'edu-communication',
  'edu-understanding-love',
  'edu-preparing-marriage',
  'edu-trust-commitment',
  'edu-conflict-resolution',
  'edu-emotional-intimacy',
  'edu-growing-together',
]);

export async function fetchEducationItems(): Promise<{
  items: EducationItem[];
  existsInCloud: boolean;
}> {
  try {
    const snap = await getDocs(
      queryEducation()
    );
    if (snap.empty) {
      return { items: [], existsInCloud: true };
    }
    const items: EducationItem[] = snap.docs
      .filter((d) => !LEGACY_STARTER_ARTICLE_IDS.has(d.id))
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          title: data.title,
          category: data.category,
          topic: data.topic,
          audience: data.audience,
          summary: data.summary,
          content: data.content,
          durationOrReadTime: data.durationOrReadTime ?? '',
          publishedDate: data.publishedDate ?? '',
          imageUrl: data.imageUrl ?? '',
          videoUrl: data.videoUrl ?? '',
          reflectionPrompts: Array.isArray(data.reflectionPrompts) ? data.reflectionPrompts : [],
          featured: Boolean(data.featured),
        };
      });
    return { items, existsInCloud: true };
  } catch (error) {
    if (isOfflineError(error)) {
      console.warn('Firestore offline: education library will refresh when online.');
      return { items: [], existsInCloud: false };
    }
    handleFirestoreError(error, OperationType.LIST, EDUCATION_COL);
  }
}

function queryEducation() {
  return query(collection(db, EDUCATION_COL), orderBy('publishedDate', 'desc'), limit(50));
}

function queryPortfolio() {
  return query(collection(db, PORTFOLIO_COL), orderBy('date', 'desc'), limit(50));
}

export async function createEducationItemInCloud(
  item: Omit<EducationItem, 'id'>,
  uid: string
): Promise<EducationItem> {
  const id = sanitizeId('edu');
  const path = `${EDUCATION_COL}/${id}`;
  const payload = {
    title: clampStr(item.title, 180),
    category: item.category,
    topic: clampStr(item.topic, 120),
    audience: item.audience,
    summary: clampStr(item.summary, 600),
    content: clampStr(item.content, 12000),
    durationOrReadTime: clampStr(item.durationOrReadTime, 60),
    publishedDate: clampStr(item.publishedDate || new Date().toISOString().slice(0, 10), 40),
    imageUrl: clampStr(item.imageUrl, 200000),
    videoUrl: clampStr(item.videoUrl, 1000),
    reflectionPrompts: (item.reflectionPrompts ?? [])
      .map((p) => clampStr(p, 300))
      .filter(Boolean)
      .slice(0, 10),
    featured: Boolean(item.featured),
    authorId: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, EDUCATION_COL, id), payload);
    return { ...item, id };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateEducationItemInCloud(
  item: EducationItem
): Promise<EducationItem> {
  const path = `${EDUCATION_COL}/${item.id}`;
  const payload = {
    title: clampStr(item.title, 180),
    category: item.category,
    topic: clampStr(item.topic, 120),
    audience: item.audience,
    summary: clampStr(item.summary, 600),
    content: clampStr(item.content, 12000),
    durationOrReadTime: clampStr(item.durationOrReadTime, 60),
    publishedDate: clampStr(item.publishedDate, 40),
    imageUrl: clampStr(item.imageUrl, 200000),
    videoUrl: clampStr(item.videoUrl, 1000),
    reflectionPrompts: (item.reflectionPrompts ?? [])
      .map((p) => clampStr(p, 300))
      .filter(Boolean)
      .slice(0, 10),
    featured: Boolean(item.featured),
    updatedAt: serverTimestamp(),
  };

  try {
    await updateDoc(doc(db, EDUCATION_COL, item.id), payload);
    return item;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteEducationItemInCloud(id: string): Promise<void> {
  const path = `${EDUCATION_COL}/${id}`;
  try {
    await deleteDoc(doc(db, EDUCATION_COL, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchMcPortfolioItems(): Promise<{
  items: McPortfolioItem[];
  existsInCloud: boolean;
}> {
  try {
    const snap = await getDocs(queryPortfolio());
    if (snap.empty) {
      return { items: DEFAULT_MC_PORTFOLIO, existsInCloud: false };
    }
    const items: McPortfolioItem[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: data.title,
        eventType: data.eventType,
        location: data.location ?? '',
        date: data.date ?? '',
        mediaType: data.mediaType,
        imageUrl: data.imageUrl ?? '',
        videoUrl: data.videoUrl ?? '',
        highlight: data.highlight,
        featured: Boolean(data.featured),
      };
    });
    return { items, existsInCloud: true };
  } catch (error) {
    if (isOfflineError(error)) {
      console.warn('Firestore offline: using default MC portfolio until connection returns.');
      return { items: DEFAULT_MC_PORTFOLIO, existsInCloud: false };
    }
    handleFirestoreError(error, OperationType.LIST, PORTFOLIO_COL);
  }
}

export async function createMcPortfolioItemInCloud(
  item: Omit<McPortfolioItem, 'id'>,
  uid: string
): Promise<McPortfolioItem> {
  const id = sanitizeId('mc');
  const path = `${PORTFOLIO_COL}/${id}`;
  const payload = {
    title: clampStr(item.title, 180),
    eventType: item.eventType,
    location: clampStr(item.location, 160),
    date: clampStr(item.date || new Date().toISOString().slice(0, 10), 40),
    mediaType: item.mediaType,
    imageUrl: clampStr(item.imageUrl, 200000),
    videoUrl: clampStr(item.videoUrl, 1000),
    highlight: clampStr(item.highlight, 2000),
    featured: Boolean(item.featured),
    authorId: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, PORTFOLIO_COL, id), payload);
    return { ...item, id };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateMcPortfolioItemInCloud(
  item: McPortfolioItem
): Promise<McPortfolioItem> {
  const path = `${PORTFOLIO_COL}/${item.id}`;
  const payload = {
    title: clampStr(item.title, 180),
    eventType: item.eventType,
    location: clampStr(item.location, 160),
    date: clampStr(item.date, 40),
    mediaType: item.mediaType,
    imageUrl: clampStr(item.imageUrl, 200000),
    videoUrl: clampStr(item.videoUrl, 1000),
    highlight: clampStr(item.highlight, 2000),
    featured: Boolean(item.featured),
    updatedAt: serverTimestamp(),
  };

  try {
    await updateDoc(doc(db, PORTFOLIO_COL, item.id), payload);
    return item;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteMcPortfolioItemInCloud(id: string): Promise<void> {
  const path = `${PORTFOLIO_COL}/${id}`;
  try {
    await deleteDoc(doc(db, PORTFOLIO_COL, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export interface NewEnquiryInput {
  type: EnquiryType;
  fullName: string;
  email: string;
  phone?: string;
  location?: string;
  eventType?: string;
  eventDate?: string;
  enquiryFocus?: string;
  message: string;
}

export async function submitEnquiryToCloud(input: NewEnquiryInput): Promise<void> {
  const id = sanitizeId('enq');
  const path = `${ENQUIRIES_COL}/${id}`;
  const emailTrimmed = clampStr(input.email, 180);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(emailTrimmed)) {
    throw new Error('Please enter a valid email address.');
  }
  const payload = {
    type: input.type,
    fullName: clampStr(input.fullName, 120),
    email: emailTrimmed,
    phone: clampStr(input.phone, 60),
    location: clampStr(input.location, 160),
    eventType: clampStr(input.eventType, 120),
    eventDate: clampStr(input.eventDate, 40),
    enquiryFocus: clampStr(input.enquiryFocus, 160),
    message: clampStr(input.message, 3000),
    status: EnquiryStatus.NEW,
    adminNotes: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, ENQUIRIES_COL, id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchEnquiriesFromCloud(): Promise<Enquiry[]> {
  try {
    const q = query(collection(db, ENQUIRIES_COL), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        type: data.type,
        fullName: data.fullName,
        email: data.email,
        phone: data.phone ?? '',
        location: data.location ?? '',
        eventType: data.eventType ?? '',
        eventDate: data.eventDate ?? '',
        enquiryFocus: data.enquiryFocus ?? '',
        message: data.message,
        status: data.status,
        adminNotes: data.adminNotes ?? '',
        createdAt: timestampToIso(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, ENQUIRIES_COL);
  }
}

export async function updateEnquiryInCloud(
  id: string,
  status: EnquiryStatus,
  adminNotes: string
): Promise<void> {
  const path = `${ENQUIRIES_COL}/${id}`;
  try {
    await updateDoc(doc(db, ENQUIRIES_COL, id), {
      status,
      adminNotes: clampStr(adminNotes, 2000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteEnquiryInCloud(id: string): Promise<void> {
  const path = `${ENQUIRIES_COL}/${id}`;
  try {
    await deleteDoc(doc(db, ENQUIRIES_COL, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * One-time admin-triggered starter seed (never called automatically on mount).
 */
export async function initializeStarterContentInCloud(uid: string): Promise<void> {
  const path = 'batch:seed';
  try {
    const batch = writeBatch(db);
    const profileRef = doc(db, FOUNDER_DOC_PATH, FOUNDER_DOC_ID);
    const existingProfile = await getDoc(profileRef);
    if (!existingProfile.exists()) {
      batch.set(profileRef, {
        ...DEFAULT_FOUNDER_PROFILE,
        updatedBy: uid,
        updatedAt: serverTimestamp(),
      });
    }

    // Do not pre-seed sample articles — the founder creates original write-ups directly.

    const existingMc = await getDocs(query(collection(db, PORTFOLIO_COL), limit(1)));
    if (existingMc.empty) {
      DEFAULT_MC_PORTFOLIO.slice(0, 4).forEach((item) => {
        batch.set(doc(db, PORTFOLIO_COL, item.id), {
          title: item.title,
          eventType: item.eventType,
          location: item.location,
          date: item.date,
          mediaType: item.mediaType,
          imageUrl: item.imageUrl,
          videoUrl: item.videoUrl ?? '',
          highlight: item.highlight,
          featured: Boolean(item.featured),
          authorId: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
    }

    const radioRef = doc(db, FOUNDER_DOC_PATH, RADIO_DOC_ID);
    const existingRadio = await getDoc(radioRef);
    if (!existingRadio.exists()) {
      batch.set(radioRef, {
        stationName: DEFAULT_RADIO_SETTINGS.stationName,
        frequency: DEFAULT_RADIO_SETTINGS.frequency,
        location: DEFAULT_RADIO_SETTINGS.location,
        subtitle: DEFAULT_RADIO_SETTINGS.subtitle,
        broadcasterBio: DEFAULT_RADIO_SETTINGS.broadcasterBio,
        schedule: DEFAULT_RADIO_SETTINGS.schedule,
        topics: DEFAULT_RADIO_SETTINGS.topics,
        liveStreamUrl: '',
        updatedBy: uid,
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// -----------------------------------------------------------------------------
// Radio Settings & Programmes (ODENIGBO 99.1 FM, Obosi)
// -----------------------------------------------------------------------------
export async function fetchRadioSettings(): Promise<{
  settings: RadioSettings;
  existsInCloud: boolean;
}> {
  const path = `${FOUNDER_DOC_PATH}/${RADIO_DOC_ID}`;
  try {
    const snap = await getDoc(doc(db, FOUNDER_DOC_PATH, RADIO_DOC_ID));
    if (!snap.exists()) {
      return { settings: DEFAULT_RADIO_SETTINGS, existsInCloud: false };
    }
    const data = snap.data();
    return {
      existsInCloud: true,
      settings: {
        stationName: data.stationName ?? DEFAULT_RADIO_SETTINGS.stationName,
        frequency: data.frequency ?? DEFAULT_RADIO_SETTINGS.frequency,
        location: data.location ?? DEFAULT_RADIO_SETTINGS.location,
        subtitle: data.subtitle ?? DEFAULT_RADIO_SETTINGS.subtitle,
        broadcasterBio: data.broadcasterBio ?? DEFAULT_RADIO_SETTINGS.broadcasterBio,
        schedule: Array.isArray(data.schedule)
          ? data.schedule
          : DEFAULT_RADIO_SETTINGS.schedule,
        topics: Array.isArray(data.topics) ? data.topics : DEFAULT_RADIO_SETTINGS.topics,
        liveStreamUrl: data.liveStreamUrl ?? '',
        updatedAt: timestampToIso(data.updatedAt),
      },
    };
  } catch (error) {
    if (isOfflineError(error)) {
      console.warn('Firestore offline: using default radio settings until connection returns.');
      return { settings: DEFAULT_RADIO_SETTINGS, existsInCloud: false };
    }
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveRadioSettingsToCloud(
  settings: RadioSettings,
  uid: string
): Promise<RadioSettings> {
  const path = `${FOUNDER_DOC_PATH}/${RADIO_DOC_ID}`;
  const payload = {
    stationName: clampStr(settings.stationName || 'ODENIGBO 99.1 FM', 160),
    frequency: clampStr(settings.frequency, 60),
    location: clampStr(settings.location, 120),
    subtitle: clampStr(settings.subtitle, 240),
    broadcasterBio: clampStr(settings.broadcasterBio, 4000),
    schedule: (settings.schedule ?? []).slice(0, 10).map((slot) => ({
      id: clampStr(slot.id || sanitizeId('sch'), 64),
      day: clampStr(slot.day, 60),
      time: clampStr(slot.time, 60),
      note: clampStr(slot.note, 100),
    })),
    topics: (settings.topics ?? [])
      .map((t) => clampStr(t, 160))
      .filter(Boolean)
      .slice(0, 15),
    liveStreamUrl: clampStr(settings.liveStreamUrl, 1000),
    updatedBy: uid,
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, FOUNDER_DOC_PATH, RADIO_DOC_ID), payload);
    return { ...payload, updatedAt: new Date().toISOString() };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchRadioProgrammes(includeUnpublished = false): Promise<RadioProgramme[]> {
  try {
    const q = includeUnpublished
      ? query(collection(db, RADIO_COL), orderBy('broadcastDate', 'desc'), limit(50))
      : query(
          collection(db, RADIO_COL),
          where('published', '==', true),
          limit(50)
        );
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: data.title,
        description: data.description,
        topic: data.topic ?? '',
        broadcastDate: data.broadcastDate ?? '',
        imageUrl: data.imageUrl ?? '',
        audioUrl: data.audioUrl ?? '',
        videoUrl: data.videoUrl ?? '',
        isArchive: Boolean(data.isArchive),
        published: Boolean(data.published),
      };
    });
    return items.sort((a, b) => (b.broadcastDate || '').localeCompare(a.broadcastDate || ''));
  } catch (error) {
    if (!includeUnpublished && isOfflineError(error)) {
      console.warn('Firestore offline: radio programmes will refresh when online.');
      return [];
    }
    handleFirestoreError(error, OperationType.LIST, RADIO_COL);
  }
}

export async function createRadioProgrammeInCloud(
  item: Omit<RadioProgramme, 'id'>,
  uid: string
): Promise<RadioProgramme> {
  const id = sanitizeId('rad');
  const path = `${RADIO_COL}/${id}`;
  const payload = {
    title: clampStr(item.title, 180),
    description: clampStr(item.description, 4000),
    topic: clampStr(item.topic, 160),
    broadcastDate: clampStr(item.broadcastDate || new Date().toISOString().slice(0, 10), 40),
    imageUrl: clampStr(item.imageUrl, 200000),
    audioUrl: clampStr(item.audioUrl, 1000),
    videoUrl: clampStr(item.videoUrl, 1000),
    isArchive: Boolean(item.isArchive),
    published: Boolean(item.published),
    authorId: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, RADIO_COL, id), payload);
    return { ...item, id };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateRadioProgrammeInCloud(
  item: RadioProgramme
): Promise<RadioProgramme> {
  const path = `${RADIO_COL}/${item.id}`;
  const payload = {
    title: clampStr(item.title, 180),
    description: clampStr(item.description, 4000),
    topic: clampStr(item.topic, 160),
    broadcastDate: clampStr(item.broadcastDate, 40),
    imageUrl: clampStr(item.imageUrl, 200000),
    audioUrl: clampStr(item.audioUrl, 1000),
    videoUrl: clampStr(item.videoUrl, 1000),
    isArchive: Boolean(item.isArchive),
    published: Boolean(item.published),
    updatedAt: serverTimestamp(),
  };

  try {
    await updateDoc(doc(db, RADIO_COL, item.id), payload);
    return item;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteRadioProgrammeInCloud(id: string): Promise<void> {
  const path = `${RADIO_COL}/${id}`;
  try {
    await deleteDoc(doc(db, RADIO_COL, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// -----------------------------------------------------------------------------
// Post Likes & Comments (Subcollections under /education/{postId})
// -----------------------------------------------------------------------------
export async function fetchPostLikesSummary(
  postId: string,
  voterId: string
): Promise<{ count: number; liked: boolean }> {
  const likesCol = collection(db, EDUCATION_COL, postId, 'likes');
  try {
    const countPromise = getCountFromServer(likesCol);
    const likedPromise = voterId
      ? getDoc(doc(db, EDUCATION_COL, postId, 'likes', voterId))
      : Promise.resolve(null);
    const [countSnap, likedSnap] = await Promise.all([countPromise, likedPromise]);
    return {
      count: countSnap.data().count ?? 0,
      liked: Boolean(likedSnap && likedSnap.exists()),
    };
  } catch (error) {
    if (isOfflineError(error)) {
      return { count: 0, liked: false };
    }
    handleFirestoreError(error, OperationType.LIST, `${EDUCATION_COL}/${postId}/likes`);
  }
}

export async function togglePostLikeInCloud(
  postId: string,
  voterId: string,
  currentlyLiked: boolean
): Promise<boolean> {
  const path = `${EDUCATION_COL}/${postId}/likes/${voterId}`;
  const likeRef = doc(db, EDUCATION_COL, postId, 'likes', voterId);
  try {
    if (currentlyLiked) {
      await deleteDoc(likeRef);
      return false;
    }
    await setDoc(likeRef, { createdAt: serverTimestamp() });
    return true;
  } catch (error) {
    handleFirestoreError(
      error,
      currentlyLiked ? OperationType.DELETE : OperationType.CREATE,
      path
    );
  }
}

export async function fetchPostComments(postId: string): Promise<PostComment[]> {
  const path = `${EDUCATION_COL}/${postId}/comments`;
  try {
    const q = query(
      collection(db, EDUCATION_COL, postId, 'comments'),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        authorName: data.authorName ?? 'Reader',
        content: data.content ?? '',
        isAdminReply: Boolean(data.isAdminReply),
        createdAt: timestampToIso(data.createdAt),
      };
    });
  } catch (error) {
    if (isOfflineError(error)) {
      return [];
    }
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addPostCommentInCloud(
  postId: string,
  authorName: string,
  content: string,
  isAdminReply: boolean
): Promise<PostComment> {
  const commentId = sanitizeId('cmt');
  const path = `${EDUCATION_COL}/${postId}/comments/${commentId}`;
  const safeName = clampStr(authorName, 80);
  const safeContent = clampStr(content, 1500);
  if (safeName.length < 2) {
    throw new Error('Please enter your name (at least 2 characters).');
  }
  if (safeContent.length < 2) {
    throw new Error('Please enter a comment before posting.');
  }
  try {
    await setDoc(doc(db, EDUCATION_COL, postId, 'comments', commentId), {
      authorName: safeName,
      content: safeContent,
      isAdminReply: Boolean(isAdminReply),
      createdAt: serverTimestamp(),
    });
    return {
      id: commentId,
      authorName: safeName,
      content: safeContent,
      isAdminReply: Boolean(isAdminReply),
      createdAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deletePostCommentInCloud(
  postId: string,
  commentId: string
): Promise<void> {
  const path = `${EDUCATION_COL}/${postId}/comments/${commentId}`;
  try {
    await deleteDoc(doc(db, EDUCATION_COL, postId, 'comments', commentId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

