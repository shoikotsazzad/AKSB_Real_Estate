// Data model for the whole site. Shared by server (repo, API) and client (dashboard).

export type Status = "ongoing" | "upcoming" | "completed";
export const STATUSES: Status[] = ["ongoing", "upcoming", "completed"];

export interface Photo {
  id: string;
  url: string;
  alt: string;
  w: number;
  h: number;
}

/** Label colour shown on the website (see lib/projectColors.ts). */
export type ProjectColor = "yellow" | "green" | "blue" | "purple" | "premium";
export const PROJECT_COLORS: ProjectColor[] = ["yellow", "green", "blue", "purple", "premium"];

export interface Project {
  id: string;
  slug: string;
  name: string;
  locationId: string;
  address?: string;
  status: Status;
  color?: ProjectColor; // empty = follows the status
  sizeMin: number; // sq ft
  sizeMax: number; // sq ft
  storeys: string; // "B+G+13", "20"
  dateLabel: "handover" | "launch";
  date: string; // "Dec 2030", "Q1 2028"
  description: string;
  features: string[];
  photos: Photo[];
  coverPhotoId?: string;
  lat: number;
  lng: number;
  featured: boolean;
  isSample: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface Location {
  id: string;
  name: string;
  city: string;
  order: number;
}

export type EnquiryStatus = "new" | "contacted" | "closed";
export const ENQUIRY_STATUSES: EnquiryStatus[] = ["new", "contacted", "closed"];

export interface Enquiry {
  id: string;
  name: string;
  phone: string;
  email?: string;
  projectId?: string;
  projectName?: string; // snapshot at submit time
  message: string;
  source: string; // page path
  status: EnquiryStatus;
  notes: string;
  emailSent: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: string;
  name: string;
  rating: number; // 1–5
  comment: string;
  date: string; // YYYY-MM-DD
  visible: boolean;
  isSample: boolean;
  order: number;
}

export interface Partner {
  id: string;
  name: string;
  logo?: Photo;
  url?: string;
  order: number;
}

export interface Leader {
  id: string;
  name: string;
  title: string;
  email: string;
  phone: string;
  photo?: Photo;
  order: number;
}

export interface Stats {
  years: string; // "35+"
  projectsDelivered: string; // "40+"
  happyFamilies: string; // "2,500+"
  apartmentsHanded: string; // "2,500+"
  recommendFamilies: string; // "1,200+"
  recommendPct: string; // "98%"
  rating: string; // "4.9"
  reviewCount: string; // "600+"
}

export interface Banner {
  enabled: boolean;
  image?: Photo;
  title: string;
  text: string;
  ctaLabel: string;
  ctaHref: string;
  seconds: number;
  startsAt: string; // YYYY-MM-DD or ""
  endsAt: string; // YYYY-MM-DD or ""
  version: number; // bumped on save so returning visitors see a new offer
}

export interface TitledText {
  title: string;
  text: string;
}

export interface PageContent {
  hero: {
    eyebrow: string;
    headline: string;
    text: string;
    primaryCta: string;
    secondaryCta: string;
    image?: Photo;
  };
  featured: { eyebrow: string; heading: string; text: string; button: string };
  partners: { eyebrow: string; heading: string };
  reviews: { introTop: string; introBold: string; heading: string }; // two-line intro (light + bold), heading beside the cards
  different: {
    eyebrow: string;
    heading: string;
    text: string;
    cards: TitledText[]; // value + label pairs, e.g. title "35+ Years", text "Proven Experience"
    promisesHeading: string;
    promises: string[];
  };
  locations: { eyebrow: string; heading: string; text: string };
  contactCta: { heading: string; text: string; button: string };
  about: {
    heading: string;
    sub: string;
    storyHeading: string;
    story: string[];
    image?: Photo;
    leadershipHeading: string;
    leadershipSub: string;
    primaryCta: string;
    secondaryCta: string;
  };
  projectsPage: { eyebrow: string; heading: string; text: string };
  contactPage: { heading: string; text: string; formNote: string };
}

export type Palette = "stone" | "graphite" | "charcoal";

export interface Settings {
  companyName: string;
  tagline: string;
  logo?: Photo;
  palette: Palette;
  language: "en";
  contact: {
    address: string;
    mapsUrl: string;
    phone: string; // display, e.g. +880 1722-009211
    whatsapp: string; // digits with country code, e.g. 8801722009211
    email: string;
    hours: string;
    lat: number;
    lng: number;
    socials: { facebook: string; instagram: string; youtube: string; linkedin: string };
  };
}

/** Everything public, stored as one JSON document. */
export interface Content {
  projects: Project[];
  locations: Location[];
  reviews: Review[];
  partners: Partner[];
  leaders: Leader[];
  stats: Stats;
  banner: Banner;
  pages: PageContent;
  settings: Settings;
  updatedAt: string;
}

/** Sections the dashboard may overwrite in one save. */
export const CONTENT_SECTIONS = [
  "projects",
  "locations",
  "reviews",
  "partners",
  "leaders",
  "stats",
  "banner",
  "pages",
  "settings",
] as const;
export type ContentSection = (typeof CONTENT_SECTIONS)[number];
