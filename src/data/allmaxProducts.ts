import { AllmaxProduct } from '@/types';

// Helper to generate crisp, high-fidelity SVG tub graphics for canvas overlays
export function createTubSvg(
  name: string,
  subName: string,
  badge: string,
  spec1: string,
  spec2: string,
  primaryColor: string,
  secondaryColor: string,
  accentColor: string,
  tubColor: string = '#121620'
): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 520" width="400" height="520">
    <defs>
      <linearGradient id="lidGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#2a2e39"/>
        <stop offset="30%" stop-color="#4a5263"/>
        <stop offset="60%" stop-color="#1f232b"/>
        <stop offset="100%" stop-color="#0e1117"/>
      </linearGradient>
      <linearGradient id="tubGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="${tubColor}"/>
        <stop offset="25%" stop-color="#222838"/>
        <stop offset="50%" stop-color="${tubColor}"/>
        <stop offset="85%" stop-color="#0a0d14"/>
        <stop offset="100%" stop-color="#04060a"/>
      </linearGradient>
      <linearGradient id="labelGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${primaryColor}"/>
        <stop offset="100%" stop-color="${secondaryColor}"/>
      </linearGradient>
      <linearGradient id="accentGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="${accentColor}"/>
        <stop offset="100%" stop-color="#ffffff"/>
      </linearGradient>
      <linearGradient id="glossHighlight" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.35"/>
        <stop offset="40%" stop-color="#ffffff" stop-opacity="0.05"/>
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
      </linearGradient>
      <filter id="tubShadow" x="-10%" y="-10%" width="120%" height="130%">
        <feDropShadow dx="0" dy="16" stdDeviation="14" flood-color="#000000" flood-opacity="0.6"/>
      </filter>
    </defs>

    <!-- Tub Body with shadow -->
    <g filter="url(#tubShadow)">
      <!-- Lid -->
      <path d="M 120 40 L 280 40 Q 295 40 295 55 L 295 85 Q 295 95 280 95 L 120 95 Q 105 95 105 85 L 105 55 Q 105 40 120 40 Z" fill="url(#lidGrad)"/>
      <!-- Lid Ridges -->
      <line x1="130" y1="52" x2="130" y2="82" stroke="#64748b" stroke-width="2" stroke-linecap="round"/>
      <line x1="150" y1="52" x2="150" y2="82" stroke="#64748b" stroke-width="2" stroke-linecap="round"/>
      <line x1="170" y1="52" x2="170" y2="82" stroke="#64748b" stroke-width="2" stroke-linecap="round"/>
      <line x1="230" y1="52" x2="230" y2="82" stroke="#64748b" stroke-width="2" stroke-linecap="round"/>
      <line x1="250" y1="52" x2="250" y2="82" stroke="#64748b" stroke-width="2" stroke-linecap="round"/>
      <line x1="270" y1="52" x2="270" y2="82" stroke="#64748b" stroke-width="2" stroke-linecap="round"/>

      <!-- Neck -->
      <path d="M 115 95 L 285 95 L 295 125 L 105 125 Z" fill="#1e2430"/>

      <!-- Main Tub Silhouette -->
      <path d="M 85 130 Q 80 145 75 220 L 75 420 Q 75 470 125 475 L 275 475 Q 325 470 325 420 L 325 220 Q 320 145 315 130 Z" fill="url(#tubGrad)"/>

      <!-- Label Background -->
      <path d="M 76 160 Q 75 200 75 390 L 325 390 Q 325 200 324 160 Z" fill="url(#labelGrad)"/>

      <!-- Gloss light reflection down left side -->
      <path d="M 85 135 L 125 135 L 115 465 L 85 460 Z" fill="url(#glossHighlight)"/>

      <!-- Allmax Official Banner at Top of Label -->
      <rect x="75" y="160" width="250" height="34" fill="#0b0f19" opacity="0.95"/>
      <!-- ALLMAX Logo Text -->
      <text x="200" y="184" font-family="Arial, sans-serif" font-weight="900" font-size="20" fill="#ffffff" text-anchor="middle" letter-spacing="3">
        ALLMAX
      </text>
      <circle cx="270" cy="174" r="3" fill="${accentColor}"/>

      <!-- Subtitle category -->
      <text x="200" y="212" font-family="Arial, sans-serif" font-weight="700" font-size="11" fill="${accentColor}" text-anchor="middle" letter-spacing="2">
        PROFESSIONAL GRADE SUPPLEMENTS
      </text>

      <!-- Main Product Title -->
      <text x="200" y="260" font-family="Arial Black, Impact, sans-serif" font-weight="900" font-size="34" fill="#ffffff" text-anchor="middle" letter-spacing="1">
        ${name}
      </text>

      <!-- Sub-label / Description -->
      <text x="200" y="286" font-family="Arial, sans-serif" font-weight="800" font-size="13" fill="#e2e8f0" text-anchor="middle" letter-spacing="1">
        ${subName.toUpperCase()}
      </text>

      <!-- Badge Strip -->
      <rect x="95" y="302" width="210" height="26" rx="13" fill="#090d16" stroke="${accentColor}" stroke-width="1.5"/>
      <text x="200" y="320" font-family="Arial, sans-serif" font-weight="800" font-size="11" fill="${accentColor}" text-anchor="middle" letter-spacing="1">
        â˜… ${badge.toUpperCase()} â˜…
      </text>

      <!-- Key Specs Pill 1 -->
      <rect x="95" y="338" width="98" height="36" rx="6" fill="#000000" opacity="0.6"/>
      <text x="144" y="354" font-family="Arial, sans-serif" font-weight="900" font-size="14" fill="#ffffff" text-anchor="middle">
        ${spec1}
      </text>
      <text x="144" y="367" font-family="Arial, sans-serif" font-weight="700" font-size="8" fill="#94a3b8" text-anchor="middle">
        PURITY VERIFIED
      </text>

      <!-- Key Specs Pill 2 -->
      <rect x="207" y="338" width="98" height="36" rx="6" fill="#000000" opacity="0.6"/>
      <text x="256" y="354" font-family="Arial, sans-serif" font-weight="900" font-size="14" fill="${accentColor}" text-anchor="middle">
        ${spec2}
      </text>
      <text x="256" y="367" font-family="Arial, sans-serif" font-weight="700" font-size="8" fill="#94a3b8" text-anchor="middle">
        LAB TESTED
      </text>

      <!-- Bottom Quality Seals -->
      <rect x="75" y="390" width="250" height="24" fill="#0b0f19" opacity="0.9"/>
      <text x="200" y="406" font-family="Arial, sans-serif" font-weight="700" font-size="9" fill="#94a3b8" text-anchor="middle" letter-spacing="1.5">
        INFORMED-CHOICE â€¢ CGMP CERTIFIED
      </text>

      <!-- Tub Bottom Rim -->
      <ellipse cx="200" cy="470" rx="95" ry="12" fill="#0e121a"/>
      <ellipse cx="200" cy="466" rx="90" ry="8" fill="#1b212f" opacity="0.6"/>
    </g>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}


export const EMPTY_PRODUCT_FALLBACK: AllmaxProduct = {
  id: 'placeholder',
  name: 'ALLMAX',
  shortName: 'Allmax Product',
  category: 'Protein',
  tagline: 'Select or add your Allmax product',
  heroBadge: 'ALLMAX STUDIO',
  description: 'No products added yet.',
  specs: [{ label: 'Studio', value: 'Allmax' }],
  primaryColor: '#FF4800',
  secondaryColor: '#9A2B00',
  accentColor: '#FFFFFF',
  defaultScale: 0.5,
  allmaxUrl: 'https://www.allmaxnutrition.com',
  svgGraphic: createTubSvg(
    'ALLMAX',
    'STUDIO',
    'OFFICIAL',
    'READY TO',
    'ADD SKU',
    '#FF4800',
    '#9A2B00',
    '#FFFFFF',
    '#121620'
  ),
};

export const ALLMAX_PRODUCTS: AllmaxProduct[] = [
  {
    id: 'acuts',
    name: 'ACUTS',
    shortName: 'ACUTS Amino Energy',
    category: 'Creatine & Performance',
    tagline: 'Amino-Charged Energy & Fat Loss',
    heroBadge: '4.2G AMINOS • 126MG CAFFEINE',
    description:
      'Clean amino-charged energy drink mix with 4.2g BCAAs/Aminos, natural caffeine, CLA, and L-Carnitine with zero sugar and zero carbs.',
    specs: [
      { label: 'Amino', value: '4.2g' },
      { label: 'Caffeine', value: '126mg' },
      { label: 'Sugar', value: '0g' },
      { label: 'Calories', value: '5' },
    ],
    primaryColor: '#E11D48',
    secondaryColor: '#9F1239',
    accentColor: '#FDA4AF',
    defaultScale: 0.5,
    allmaxUrl: 'https://www.allmaxnutrition.com/products/acuts',
    svgGraphic: '/products/acuts/canada/aminocuts_br-ca_20260410103725.png',
  },
  {
    id: 'agmatine-plus',
    name: 'AGMATINE+',
    shortName: 'AGMATINE+ Pump',
    category: 'Pre-Workout',
    tagline: 'Pure Agmatine Sulfate • Nitric Oxide Pump',
    heroBadge: '750MG AGMATINE • 45G PURE',
    description:
      'Ultra-pure Agmatine Sulfate engineered for intense nitric oxide pumps, nutrient delivery, and muscular vascularity.',
    specs: [
      { label: 'Agmatine', value: '750mg' },
      { label: 'Size', value: '45g' },
      { label: 'Purity', value: '100%' },
      { label: 'Flavor', value: 'N/A' },
    ],
    primaryColor: '#2563EB',
    secondaryColor: '#1E3A8A',
    accentColor: '#FACC15',
    defaultScale: 0.5,
    allmaxUrl: 'https://www.allmaxnutrition.com/products/agmatine',
    svgGraphic: '/products/agmatine-plus/canada/agmatine-ca_2025091295005.png',
  },
  {
    id: 'allflex',
    name: 'ALLFLEX',
    shortName: 'ALLFLEX Joint Formula',
    category: 'Health & Essentials',
    tagline: 'All-In-One Joint Formula • Rapid Mobility',
    heroBadge: '60 CAPSULES • JOINT RECOVERY',
    description:
      'Synergistic 6-component joint recovery complex with UC-II® Collagen, OptiMSM®, and Curcumin to restore mobility and reduce joint discomfort.',
    specs: [
      { label: 'Capsules', value: '60' },
      { label: 'Formula', value: 'All-In-One' },
      { label: 'UC-II', value: '40mg' },
      { label: 'Flavor', value: 'N/A' },
    ],
    primaryColor: '#EAB308',
    secondaryColor: '#854D0E',
    accentColor: '#FEF08A',
    defaultScale: 0.5,
    allmaxUrl: 'https://www.allmaxnutrition.com/products/allflex',
    svgGraphic: '/products/allflex/canada/allflex_ca_20260630110921.png',
  },
  {
    id: 'allgreens-plus',
    name: 'ALLGREENS+',
    shortName: 'ALLGREENS+ Superfood',
    category: 'Health & Essentials',
    tagline: 'Nutrient Dense Superfood Blend • Daily Vitality',
    heroBadge: '246G • SUPERFOOD GREENS',
    description:
      'Nutrient-dense superfood greens blend with 15+ organic greens, antioxidants, and digestive enzymes to support immunity, energy, and overall wellness.',
    specs: [
      { label: 'Size', value: '246g' },
      { label: 'Servings', value: '30' },
      { label: 'Calories', value: '20' },
      { label: 'Sugar', value: '1g' },
    ],
    primaryColor: '#16A34A',
    secondaryColor: '#14532D',
    accentColor: '#86EFAC',
    defaultScale: 0.5,
    allmaxUrl: 'https://www.allmaxnutrition.com/products/allgreens',
    svgGraphic: '/products/allgreens-plus/canada/allgreens-ll-ca_20261103152742.png',
  },
  {
    id: 'allmass',
    name: 'ALLMASS',
    shortName: 'ALLMASS Gainer',
    category: 'Protein',
    tagline: 'Advanced Muscle Gainer • High-Calorie Anabolic Formula',
    heroBadge: '80G PROTEIN • 5 LB & 12 LBS',
    description:
      'High-calorie muscle mass gainer delivering 80g of quality protein and complex carbohydrates to fuel serious strength, size, and recovery.',
    specs: [
      { label: 'Protein', value: '80g' },
      { label: 'Sizes', value: '5 LB / 12 LBS' },
      { label: 'Flavors', value: 'Chocolate, Vanilla' },
      { label: 'Formula', value: 'Mass Gainer' },
    ],
    primaryColor: '#EAB308',
    secondaryColor: '#18181B',
    accentColor: '#FDE047',
    defaultScale: 0.5,
    allmaxUrl: 'https://www.allmaxnutrition.com/products/allmass',
    svgGraphic: '/products/allmass/canada/allmass-5lb-choc-ca_2023101991048.png',
  },
  {
    id: 'acuts-stick-packs',
    name: 'ACUTS STICK PACKS',
    shortName: 'ACUTS Stick Packs',
    category: 'Creatine & Performance',
    tagline: 'On-The-Go Amino Energy • Single-Serve Stick Packs',
    heroBadge: '20 STICK PACKS & 7G • ZERO SUGAR',
    description:
      'Convenient single-serve amino-charged energy stick packs with natural caffeine, taurine, L-carnitine, and CLA for anytime hydration and focus.',
    specs: [
      { label: 'Sizes', value: '20 Stick Packs / 7g' },
      { label: 'Flavors', value: '3 Flavors' },
      { label: 'Sugar', value: '0g' },
      { label: 'Format', value: 'Stick Packs' },
    ],
    primaryColor: '#E11D48',
    secondaryColor: '#9F1239',
    accentColor: '#FDA4AF',
    defaultScale: 0.5,
    allmaxUrl: 'https://www.allmaxnutrition.com/products/acuts',
    svgGraphic: '/products/acuts-stick-packs/canada/acuts-stickpack-br-ca_2026111691244.png',
  },
  {
    id: 'allwhey-classic',
    name: 'ALLWHEY CLASSIC',
    shortName: 'ALLWHEY Classic',
    category: 'Protein',
    tagline: '100% Whey Protein Source • Pure Muscle Fuel',
    heroBadge: '30G PROTEIN • 2 LBS & 5 LB',
    description:
      'Pure 100% whey protein blend delivering 30g of clean protein per scoop with great taste, fast absorption, and zero compromises.',
    specs: [
      { label: 'Protein', value: '30g' },
      { label: 'Sizes', value: '2 LBS / 5 LB' },
      { label: 'Flavors', value: '3 Flavors' },
      { label: 'Source', value: '100% Whey' },
    ],
    primaryColor: '#DC2626',
    secondaryColor: '#18181B',
    accentColor: '#60A5FA',
    defaultScale: 0.5,
    allmaxUrl: 'https://www.allmaxnutrition.com/products/allwhey-classic',
    svgGraphic: '/products/allwhey-classic/canada/awc-2lb-choc-ca_20260709145214.png',
  },
  {
    id: 'allwhey-gold',
    name: 'ALLWHEY GOLD',
    shortName: 'ALLWHEY Gold',
    category: 'Protein',
    tagline: 'Ultra-Pure Whey Protein • Isolate & Concentrate Blend',
    heroBadge: '24G PROTEIN • ULTRA-FILTERED WHEY',
    description:
      'Premium ultra-filtered whey protein isolate & concentrate delivering 24g of protein per serving with gourmet flavors and rapid recovery.',
    specs: [
      { label: 'Protein', value: '24g' },
      { label: 'Sizes', value: '2 LBS / 5 LB / Packs' },
      { label: 'Flavors', value: '5 Flavors' },
      { label: 'Grade', value: 'Gold Isolate Blend' },
    ],
    primaryColor: '#EAB308',
    secondaryColor: '#18181B',
    accentColor: '#FEF08A',
    defaultScale: 0.5,
    allmaxUrl: 'https://www.allmaxnutrition.com/products/allwhey-gold',
    svgGraphic: '/products/allwhey-gold/canada/awg-5lb-choc-ca_20260709102322.png',
  },
  {
    id: 'aminocore',
    name: 'AMINOCORE',
    shortName: 'AMINOCORE BCAA',
    category: 'Creatine & Performance',
    tagline: 'Pure 9:6:5 BCAA Formula • Zero Sugar Muscle Recovery',
    heroBadge: '8.18G BCAAS • 30 & 90 SERVINGS',
    description:
      'High-potency 9:6:5 BCAA intra-workout recovery formula delivering 8.18g of BCAAs with B-vitamins and zero sugar to prevent muscle breakdown.',
    specs: [
      { label: 'BCAAs', value: '8.18g' },
      { label: 'Sizes', value: '30 / 90 Servings' },
      { label: 'Flavors', value: '7 Flavors' },
      { label: 'Sugar', value: '0g' },
    ],
    primaryColor: '#E11D48',
    secondaryColor: '#18181B',
    accentColor: '#FDA4AF',
    defaultScale: 0.5,
    allmaxUrl: 'https://www.allmaxnutrition.com/products/aminocore',
    svgGraphic: '/products/aminocore/canada/aminocore-30-br-ca_20260921103512.png',
  },
  {
    id: 'arachidonic-acid',
    name: 'ARACHIDONIC ACID',
    shortName: 'Arachidonic Acid+',
    category: 'Creatine & Performance',
    tagline: 'Anabolic Muscle Growth & Strength Catalyst',
    heroBadge: '120 CAPSULES • ESSENTIALS',
    description:
      'Pure Arachidonic Acid (ARA) designed to amplify strength, training intensity, and lean muscle growth.',
    specs: [
      { label: 'Capsules', value: '120' },
      { label: 'Line', value: 'Essentials' },
      { label: 'Flavor', value: 'N/A' },
      { label: 'Goal', value: 'Strength & Size' },
    ],
    primaryColor: '#2563EB',
    secondaryColor: '#1E3A8A',
    accentColor: '#FACC15',
    defaultScale: 0.5,
    allmaxUrl: 'https://www.allmaxnutrition.com/products/arachidonic-acid',
    svgGraphic: '/products/arachidonic-acid/canada/arachidonic-acid-ca_20250207135356.png',
  },
  {
    id: 'arginine',
    name: 'ARGININE',
    shortName: 'Arginine HCl',
    category: 'Pre-Workout',
    tagline: 'Pure L-Arginine HCl • Nitric Oxide & Blood Flow',
    heroBadge: '400G PURE • ESSENTIALS',
    description:
      'Ultra-pure Japanese-grade fermented L-Arginine HCl designed to boost nitric oxide production, vascularity, and nutrient delivery.',
    specs: [
      { label: 'Size', value: '400g' },
      { label: 'Form', value: 'L-Arginine HCl' },
      { label: 'Flavor', value: 'N/A' },
      { label: 'Line', value: 'Essentials' },
    ],
    primaryColor: '#2563EB',
    secondaryColor: '#1E3A8A',
    accentColor: '#FACC15',
    defaultScale: 0.5,
    allmaxUrl: 'https://www.allmaxnutrition.com/products/arginine',
    svgGraphic: '/products/arginine/canada/arginine_400g_ca_20241202142241.png',
  },
];

// Curated Gym / Creator sample media for instant testing without camera or file upload
export const SAMPLE_CREATOR_MEDIA = [
  // Videos (6 distinct ~10s workout exercises â€” zero repeats)
  {
    id: 'sample-1',
    name: 'Barbell Bench Press',
    type: 'video' as const,
    sourceType: 'sample' as const,
    url: '/samples/workout1.mp4',
    thumbnail: '/samples/thumb1.jpg',
    description: 'Gym athlete barbell bench press strength set',
    duration: 10,
  },
  {
    id: 'sample-2',
    name: 'Barbell Deadlift',
    type: 'video' as const,
    sourceType: 'sample' as const,
    url: '/samples/workout2.mp4',
    thumbnail: '/samples/thumb2.jpg',
    description: 'Heavy barbell deadlift power workout video',
    duration: 10,
  },
  {
    id: 'sample-v3',
    name: 'Wall Ball Squats',
    type: 'video' as const,
    sourceType: 'sample' as const,
    url: '/samples/workout3.mp4',
    thumbnail: '/samples/thumb3.jpg',
    description: 'Functional squat & wall-ball throw workout',
    duration: 10,
  },
  {
    id: 'sample-v4',
    name: 'Medicine Ball Power',
    type: 'video' as const,
    sourceType: 'sample' as const,
    url: '/samples/workout4.mp4',
    thumbnail: '/samples/thumb4.jpg',
    description: 'Explosive medicine ball core & upper body training',
    duration: 10,
  },
  {
    id: 'sample-v5',
    name: 'Assault Runner Sprint',
    type: 'video' as const,
    sourceType: 'sample' as const,
    url: '/samples/workout5.mp4',
    thumbnail: '/samples/thumb5.jpg',
    description: 'High-intensity curved treadmill sprint cardio',
    duration: 10,
  },
  {
    id: 'sample-v6',
    name: 'Boxing Conditioning',
    type: 'video' as const,
    sourceType: 'sample' as const,
    url: '/samples/workout6.mp4',
    thumbnail: '/samples/thumb6.jpg',
    description: 'Athletic boxing & heavy bag conditioning session',
    duration: 10,
  },
  // Images (6 distinct gym & fitness photos)
  {
    id: 'sample-3',
    name: 'Post-Workout Shot',
    type: 'image' as const,
    sourceType: 'sample' as const,
    url: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=1080&q=85',
    thumbnail: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=600&q=80',
    description: 'Clean gym floor aesthetic for product overlay',
  },
  {
    id: 'sample-4',
    name: 'Barbell Studio Floor',
    type: 'image' as const,
    sourceType: 'sample' as const,
    url: 'https://images.unsplash.com/photo-1574680096145-d05b474e2155?auto=format&fit=crop&w=1080&q=85',
    thumbnail: 'https://images.unsplash.com/photo-1574680096145-d05b474e2155?auto=format&fit=crop&w=600&q=80',
    description: 'Athletic barbell & weights floor stage',
  },
  {
    id: 'sample-i3',
    name: 'Dumbbell Rack Gym',
    type: 'image' as const,
    sourceType: 'sample' as const,
    url: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1080&q=85',
    thumbnail: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=600&q=80',
    description: 'Modern gym dumbbell rack backdrop',
  },
  {
    id: 'sample-i4',
    name: 'Athlete Strength Focus',
    type: 'image' as const,
    sourceType: 'sample' as const,
    url: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=1080&q=85',
    thumbnail: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=600&q=80',
    description: 'High-intensity gym training portrait',
  },
  {
    id: 'sample-i5',
    name: 'Kettlebell & Rope Zone',
    type: 'image' as const,
    sourceType: 'sample' as const,
    url: 'https://images.unsplash.com/photo-1549060279-7e168fcee0c2?auto=format&fit=crop&w=1080&q=85',
    thumbnail: 'https://images.unsplash.com/photo-1549060279-7e168fcee0c2?auto=format&fit=crop&w=600&q=80',
    description: 'Functional conditioning gym floor',
  },
  {
    id: 'sample-i6',
    name: 'Heavy Plates Rack',
    type: 'image' as const,
    sourceType: 'sample' as const,
    url: 'https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?auto=format&fit=crop&w=1080&q=85',
    thumbnail: 'https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?auto=format&fit=crop&w=600&q=80',
    description: 'Weightlifting pull-up & plates station',
  },
];

export const BADGE_OPTIONS = [
  { id: 'allmax-athlete', label: 'âš¡ ALLMAX ATHLETE' },
  { id: 'pure-whey', label: 'ðŸ”¥ 100% PURE ISOLATE' },
  { id: 'clinical', label: 'ðŸ§¬ CLINICALLY DOSED' },
  { id: 'promo-code', label: 'ðŸ·ï¸ CODE: ALLMAX20 (-20%)' },
  { id: 'shop-link', label: 'ðŸ›’ LINK IN BIO TO SHOP' },
  { id: 'fuel-gains', label: 'ðŸ’ª FUEL YOUR GAINS' },
];

export const CTA_OPTIONS = [
  { id: 'swipe-up', label: 'Tap the link in bio' },
  { id: 'use-code', label: 'Use Code ALLMAX20 at checkout' },
  { id: 'official-brand', label: 'Available on allmaxnutrition.com' },
  { id: 'dm-routine', label: 'DM "WORKOUT" for the full stack' },
];
