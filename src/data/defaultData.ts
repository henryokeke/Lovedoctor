import {
  EducationItem,
  FounderProfile,
  McMediaType,
  McPortfolioItem,
} from '../types';

export const BRAND_IMAGES = {
  heroCouple: '',
  educationDialogue: '',
  marriageConnect: '/assets/aistudio/m2_2b5b70b9.jpg',
  mcReception: '/assets/aistudio/WhatsApp_Image_2026-12-30_at_2.16.43_PM__2__76ae4c0a.jpeg',
  mcTraditional: '/assets/aistudio/WhatsApp_Image_2026-12-30_at_2.16.43_PM__1__4c5d9850.jpeg',
  educationJournals: '',
  radioStudio: '/assets/aistudio/WhatsApp_Image_2026-12-30_at_2.16.43_PM_dc4fbbe0.jpeg',
} as const;

export const MARRIAGE_CONNECT_SLIDER_PHOTOS = [
  {
    src: '/assets/aistudio/m2_2b5b70b9.jpg',
    alt: 'Couple in Igbo traditional attire smiling together for Marriage Connect',
    caption: 'Marriage Connect — Meaningful connections built on shared values & culture',
  },
  {
    src: '/assets/aistudio/m1_264d0069.jpg',
    alt: 'Couples celebrating traditional marriage in vibrant Igbo attire',
    caption: 'Marriage Connect — Bringing marriage-minded individuals together',
  },
] as const;

export const MC_SLIDER_PHOTOS = [
  {
    src: '/assets/aistudio/WhatsApp_Image_2026-12-30_at_2.16.43_PM__2__76ae4c0a.jpeg',
    alt: 'Prince Onyeka Oraeki (Shakazulu) hosting a cultural event in traditional red and gold attire',
    caption: 'Master of Ceremonies — Cultural & Traditional Event Hosting (Ogidi Mass Return)',
  },
  {
    src: '/assets/aistudio/WhatsApp_Image_2026-12-30_at_2.16.43_PM__1__4c5d9850.jpeg',
    alt: 'Prince Onyeka Oraeki (Shakazulu) hosting on stage in white traditional attire',
    caption: 'Master of Ceremonies — Traditional Marriage & Milestone Celebration Hosting',
  },
] as const;

export const FOUNDER_DEFAULT_PHOTO =
  '/assets/aistudio/WhatsApp_Image_2026-12-30_at_1.26.05_PM_9dc9fd0d.jpeg';

export const FOUNDER_HERO_PHOTO =
  '/assets/aistudio/WhatsApp_Image_2026-12-30_at_2.09.16_PM_ce7df8a1.jpeg';

export const FOUNDER_FOCUS_AREAS = [
  'News and current affairs',
  'Politics and public affairs',
  'Igbo culture and heritage',
  'Love, relationships and marriage education',
  'Coaching and personal development',
  'Professional event hosting and presentations',
] as const;

export const DEFAULT_FOUNDER_INTRODUCTION = `Welcome to LOVE CLINIC!

LOVE CLINIC is built on a passion for love, meaningful relationships and successful marriages.

As a Love, Relationship and Marriage Educator, Marriage Connect Facilitator, Broadcaster, Coach and Professional Master of Ceremonies (MC), Prince Onyeka Oraeki (Shakazulu) is committed to teaching, inspiring and helping individuals and couples gain a deeper understanding of love, build healthier relationships and develop the knowledge needed for lasting marriages.

Through relationship lessons, educational articles, videos, radio broadcasts and speaking engagements, he shares practical knowledge and insights on love, relationships, communication, commitment, coaching, Igbo culture and public affairs.

Beyond education and broadcasting, he facilitates Marriage Connect, a service dedicated to creating opportunities for meaningful connections among individuals seeking relationships that can lead to marriage. Through personal introductions, matchmaking initiatives and organised events, he helps bring people together.

His passion for bringing people together also extends to the events industry, where he serves as a Master of Ceremonies (MC), hosting weddings, traditional marriages and other memorable occasions with professionalism, confidence and excellence.

Through LOVE CLINIC, his vision is to educate, inspire, connect and celebrate people while promoting healthier relationships and stronger marriages.

LOVE CLINIC — Building Healthier Relationships, One Heart at a Time.`;

export const DEFAULT_FOUNDER_PROFILE: FounderProfile = {
  fullName: 'Prince Onyeka Oraeki (Shakazulu)',
  professionalTitles:
    'A Broadcaster, Coach and Professional Master of Ceremonies (MC) · Love, Relationship & Marriage Educator · Marriage Connect Facilitator',
  brandTagline: 'Building Healthier Relationships, One Heart at a Time.',
  profilePhotoUrl: FOUNDER_DEFAULT_PHOTO,
  introduction: DEFAULT_FOUNDER_INTRODUCTION,
  biography:
    'Prince Onyeka Oraeki (Shakazulu) is the founder of LOVE CLINIC — a Broadcaster, Coach, Love, Relationship & Marriage Educator, Marriage Connect Facilitator, and Professional Master of Ceremonies (MC). His work extends across relationship education, meaningful connections, broadcasting, coaching, and hosting memorable events.',
  professionalBackground:
    'On air at Odenigbo 99.1 FM, Obosi, he engages listeners in meaningful discussions on news and current affairs, politics and public affairs, Igbo culture and heritage, as well as love, relationships and marriage. Beyond broadcasting, he facilitates Marriage Connect introductions and brings poise, warmth, and excellence to weddings, traditional marriages, engagements, receptions, anniversaries, and milestone celebrations.',
  experience: [
    {
      id: 'exp-1',
      role: 'Love, Relationship & Marriage Educator',
      organization: 'LOVE CLINIC',
      period: 'Present',
      description:
        'Teaching about love, relationships, and marriage through articles, video lessons, discussions, and speaking engagements.',
    },
    {
      id: 'exp-2',
      role: 'Marriage Connect Facilitator',
      organization: 'LOVE CLINIC — Marriage Connect',
      period: 'Present',
      description:
        'Facilitating personal introductions, thoughtful matchmaking initiatives, and organised gatherings for individuals seeking marriage-minded relationships.',
    },
    {
      id: 'exp-3',
      role: 'Broadcaster and Coach',
      organization: 'Odenigbo 99.1 FM, Obosi & Coaching Practice',
      period: 'Present',
      description:
        'Hosting engaging radio programmes on news, politics, Igbo culture, relationships and marriage while offering coaching and personal development perspectives.',
    },
    {
      id: 'exp-4',
      role: 'Professional Master of Ceremonies (MC)',
      organization: 'Weddings, Traditional Marriages & Special Events',
      period: 'Present',
      description:
        'Hosting wedding ceremonies, traditional marriages, engagements, receptions, anniversaries, corporate events, and birthdays with confidence and grace.',
    },
  ],
  qualifications: [],
  mission:
    'To educate, inspire, connect, and celebrate individuals and couples with practical relationship wisdom, broadcasting insight, coaching, meaningful introductions, and dignified event hosting.',
  vision:
    'To foster a culture of intentional love, informed commitment, cultural pride, and joyful, lasting marriages across every community we serve.',
  contactEmail: '',
  contactPhone: '+234 803 558 3269 · +234 703 036 6888',
  location: '',
  socialLinks: {
    instagram: '',
    youtube: '',
    facebook: '',
    linkedin: '',
    x: '',
    tiktok: '',
    website: '',
  },
  marriageConnectHeadline: 'Thoughtful, Personal Introductions Towards Lasting Marriage',
  marriageConnectDescription:
    'Marriage Connect creates genuine opportunities for marriage-minded individuals to meet through personal introductions, attentive matchmaking initiatives, and warmly organised events — without impersonal dating algorithms or public directories.',
  updatedAt: new Date().toISOString(),
};

export const DEFAULT_RADIO_SETTINGS = {
  stationName: 'ODENIGBO 99.1 FM',
  frequency: '99.1 FM',
  location: 'Obosi',
  subtitle: 'Engaging conversations, meaningful discussions and inspiring perspectives.',
  broadcasterBio:
    'As a broadcaster and coach at ODENIGBO 99.1 FM, Obosi, Prince Onyeka Oraeki (Shakazulu) leads candid, thought-provoking radio programmes covering news and current affairs, politics and public affairs, Igbo culture and heritage, as well as love, relationships and marriage education.',
  schedule: [
    { id: 'sch-wed', day: 'Wednesdays', time: '8:30 PM', note: 'Regular Programme' },
    { id: 'sch-fri', day: 'Fridays', time: '8:30 PM', note: 'Regular Programme' },
  ],
  topics: [
    'News and current affairs',
    'Politics and public affairs',
    'Igbo culture and heritage',
    'Love, relationships and marriage',
    'Coaching and personal development',
  ],
  liveStreamUrl: '',
  updatedAt: new Date().toISOString(),
};

export const DEFAULT_EDUCATION_ITEMS: EducationItem[] = [];

export const DEFAULT_MC_PORTFOLIO: McPortfolioItem[] = [
  {
    id: 'mc-cultural-event',
    title: 'Ogidi Mass Return — VIP Cultural Hosting',
    eventType: 'Special Celebration',
    location: 'Ogidi',
    date: '2026-12-20',
    mediaType: McMediaType.PHOTO,
    imageUrl: BRAND_IMAGES.mcReception,
    videoUrl: '',
    highlight:
      'Commanding, dignified hosting celebrating heritage, dignitaries, and community pride with poise and lively audience engagement.',
    featured: true,
  },
  {
    id: 'mc-traditional-marriage',
    title: 'Traditional Marriage & Ceremonial Hosting',
    eventType: 'Traditional Marriage',
    location: 'Event Venue',
    date: '2026-11-14',
    mediaType: McMediaType.PHOTO,
    imageUrl: BRAND_IMAGES.mcTraditional,
    videoUrl: '',
    highlight:
      'Honouring rich Igbo traditions, elders, and joyous family celebrations with warmth, confidence, and seamless programme coordination.',
    featured: true,
  },
];
