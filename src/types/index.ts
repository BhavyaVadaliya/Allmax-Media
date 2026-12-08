export type MediaSourceType = 'upload' | 'camera' | 'sample';
export type MediaType = 'video' | 'image';

export interface MediaItem {
  id: string;
  type: MediaType;
  sourceType: MediaSourceType;
  url: string;
  blob?: Blob;
  name: string;
  duration?: number;
  width?: number;
  height?: number;
  fileSize?: string;
  transcript?: string;
}

export interface AllmaxProduct {
  id: string;
  name: string;
  shortName: string;
  category: 'Protein' | 'Pre-Workout' | 'Creatine & Performance' | 'Mass Gainer' | 'Health & Essentials';
  tagline: string;
  heroBadge: string;
  description: string;
  specs: {
    label: string;
    value: string;
  }[];
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  defaultScale: number;
  allmaxUrl: string;
  svgGraphic: string; // High-res SVG graphic or variant PNG of the product tub
  selectedCountry?: string;
  selectedSize?: string;
  selectedFlavor?: string;
  overlayX?: number;
  overlayY?: number;
  overlayScale?: number;
  hookX?: number;
  hookY?: number;
  hookScale?: number;
}

export type OverlayPositionPreset =
  | 'bottom-right'
  | 'bottom-left'
  | 'top-right'
  | 'top-left'
  | 'center'
  | 'floating-right';

export interface OverlayConfig {
  productId: string;
  // Position in percentages (0 to 100)
  x: number;
  y: number;
  scale: number; // 0.2 to 1.5
  rotation: number; // -45 to 45 degrees
  opacity: number; // 0.5 to 1.0
  hasDropShadow: boolean;
  hasGlow: boolean;
  preset: OverlayPositionPreset;
  // Optional sticker / badge
  badgeText?: string;
  showBadge: boolean;
  ctaText?: string;
  showCta: boolean;
  // Step 2: Package 3-Layer Overlays
  ocrBannerTitle?: string;
  kineticSubtitle?: string;
  promoCodeText?: string;
  creatorHandle?: string;
  hookX?: number;
  hookY?: number;
  hookScale?: number;
  subtitleX?: number;
  subtitleY?: number;
  subtitleScale?: number;
  promoX?: number;
  promoY?: number;
  promoScale?: number;
}

export interface RenderResult {
  url: string;
  blob: Blob;
  mediaType: MediaType;
  filename: string;
  sizeBytes: number;
  durationSeconds?: number;
  originalMedia?: MediaItem;
  config?: OverlayConfig;
  aspectRatio?: '9:16' | '16:9' | '1:1';
}

export type CaptionTone = 'gymtok' | 'athlete' | 'aesthetic' | 'promo';

export interface CaptionTemplate {
  tone: CaptionTone;
  title: string;
  iconName: string;
  caption: string;
  hashtags: string[];
}

export interface CreatorProfile {
  studioName: string;
  handle: string;
  promoCode: string;
}

export interface PostHistoryItem {
  id: string;
  productName: string;
  hookTitle?: string;
  caption?: string;
  platforms?: string[];
  mediaType: MediaType;
  createdAt: string;
  saves: number;
  codeUses: number;
}

export interface SearchIntentHook {
  id: string;
  query: string;
  title: string;
  script: string;
  highlightPhrase?: string;
}
