export type PageRoute =
  | 'home'
  | 'about'
  | 'education'
  | 'radio'
  | 'marriage-connect'
  | 'mc-portfolio'
  | 'admin';

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  period: string;
  description: string;
}

export interface QualificationItem {
  id: string;
  title: string;
  institution: string;
  year: string;
}

export interface SocialLinks {
  instagram: string;
  youtube: string;
  facebook: string;
  linkedin: string;
  x: string;
  tiktok: string;
  website: string;
}

export interface FounderProfile {
  fullName: string;
  professionalTitles: string;
  brandTagline: string;
  profilePhotoUrl: string;
  introduction: string;
  biography: string;
  professionalBackground: string;
  experience: ExperienceItem[];
  qualifications: QualificationItem[];
  mission: string;
  vision: string;
  contactEmail: string;
  contactPhone: string;
  location: string;
  socialLinks: SocialLinks;
  marriageConnectHeadline: string;
  marriageConnectDescription: string;
  updatedAt: string;
}

export enum EducationCategory {
  ARTICLES = 'Articles',
  VIDEO_LESSONS = 'Video Lessons',
  NEWS = 'News',
  DISCUSSIONS = 'Discussions',
  RESOURCES = 'Resources',
}

export enum AudienceType {
  COUPLES = 'Couples',
  SINGLES = 'Singles',
  PREPARING = 'Preparing for Marriage',
  ALL = 'All Audiences',
}

export const RELATIONSHIP_TOPICS = [
  'Understanding love',
  'Building healthy relationships',
  'Relationship communication',
  'Understanding your partner',
  'Trust and commitment',
  'Conflict resolution',
  'Preparing for marriage',
  'Building successful marriages',
  'Maintaining intimacy and emotional connection',
  'Growing together as couples',
] as const;

export type RelationshipTopic = (typeof RELATIONSHIP_TOPICS)[number];

export interface EducationItem {
  id: string;
  title: string;
  category: EducationCategory;
  topic: string;
  audience: AudienceType;
  summary: string;
  content: string;
  durationOrReadTime: string;
  publishedDate: string;
  imageUrl?: string;
  videoUrl?: string;
  reflectionPrompts?: string[];
  featured?: boolean;
}

export interface PostComment {
  id: string;
  authorName: string;
  content: string;
  isAdminReply: boolean;
  createdAt: string;
}

export const MC_EVENT_TYPES = [
  'Wedding Ceremony',
  'Traditional Marriage',
  'Engagement Ceremony',
  'Wedding Reception',
  'Anniversary',
  'Corporate Event',
  'Birthday',
  'Special Celebration',
] as const;

export type McEventType = (typeof MC_EVENT_TYPES)[number];

export enum McMediaType {
  PHOTO = 'Photo',
  VIDEO = 'Video',
}

export interface McPortfolioItem {
  id: string;
  title: string;
  eventType: McEventType | string;
  location: string;
  date: string;
  mediaType: McMediaType;
  imageUrl: string;
  videoUrl?: string;
  highlight: string;
  featured?: boolean;
}

export enum EnquiryType {
  MARRIAGE_CONNECT = 'Marriage Connect',
  MC_BOOKING = 'MC Booking',
  SPEAKING = 'Speaking & Education',
}

export enum EnquiryStatus {
  NEW = 'New',
  IN_REVIEW = 'In Review',
  RESPONDED = 'Responded',
  ARCHIVED = 'Archived',
}

export interface Enquiry {
  id: string;
  type: EnquiryType;
  fullName: string;
  email: string;
  phone: string;
  location?: string;
  eventType?: string;
  eventDate?: string;
  enquiryFocus?: string;
  message: string;
  status: EnquiryStatus;
  createdAt: string;
  adminNotes?: string;
}

export interface RadioScheduleItem {
  id: string;
  day: string;
  time: string;
  note?: string;
}

export interface RadioSettings {
  stationName: string;
  frequency: string;
  location: string;
  subtitle: string;
  broadcasterBio: string;
  schedule: RadioScheduleItem[];
  topics: string[];
  liveStreamUrl: string;
  updatedAt: string;
}

export interface RadioProgramme {
  id: string;
  title: string;
  description: string;
  topic: string;
  broadcastDate: string;
  imageUrl: string;
  audioUrl: string;
  videoUrl: string;
  isArchive: boolean;
  published: boolean;
}

export interface AppDataBundle {
  profile: FounderProfile;
  education: EducationItem[];
  portfolio: McPortfolioItem[];
  enquiries: Enquiry[];
}
