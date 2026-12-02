import { createTubSvg } from '@/data/allmaxProducts';

/**
 * Multi-Country Product Catalog (Product -> Country -> Size -> Flavor)
 *
 * Each product defines its available countries, sizes, flavors, and images.
 * When you add real PNG images to `public/products/<product>/<file>.png`,
 * set `image: '/products/...'` on that variant and it will be used automatically.
 */

export interface FlavorOption {
  name: string;
  image?: string;
}

export interface ProductVariantCatalog {
  [country: string]: {
    [size: string]: {
      flavors: FlavorOption[];
    };
  };
}

export interface ResolvedVariantItem {
  id: string;
  productId: string;
  country: string;
  size: string;
  flavor: string;
  image: string;
}

export const PRODUCT_VARIANTS: Record<string, ProductVariantCatalog> = {
  acuts: {
    Canada: {
      '252 G': {
        flavors: [
          {
            name: 'Blue Raspberry',
            image: '/products/acuts/canada/aminocuts_br-ca_20260410103725.png',
          },
          {
            name: 'Watermelon',
            image: '/products/acuts/canada/aminocuts_wm-ca_20260410103858.png',
          },
          {
            name: 'Goji Berry',
            image: '/products/acuts/canada/aminocuts_goji-ca_20260410103615.png',
          },
          {
            name: 'Pina Colada',
            image: '/products/acuts/canada/aminocuts_pina-ca_20260410103825.png',
          },
          {
            name: 'Pink Lemonade',
            image: '/products/acuts/canada/aminocuts_pl-ca_20260410103706.png',
          },
          {
            name: 'Grape',
            image: '/products/acuts/canada/aminocuts_grape-ca_20260410103652.png',
          },
          {
            name: 'Cotton Candy',
            image: '/products/acuts/canada/aminocuts_cc-ca_20260410103741.png',
          },
          {
            name: 'Sweet Tea',
            image: '/products/acuts/canada/aminocuts_st-ca_20260410103558.png',
          },
          {
            name: 'Orange',
            image: '/products/acuts/canada/aminocuts_orange-ca_20260410103803.png',
          },
          {
            name: 'Peach Mango',
            image: '/products/acuts/canada/aminocuts_pm-ca_20260410103636.png',
          },
        ],
      },
      '210 G': {
        flavors: [
          {
            name: 'Blue Raspberry',
            image: '/products/acuts/canada/aminocuts_br30-ca_20250414135138.png',
          },
          {
            name: 'Goji Berry',
            image: '/products/acuts/canada/aminocuts_goji30-ca_20250414135118.png',
          },
        ],
      },
      'Sample Pack': {
        flavors: [
          {
            name: 'Grape',
            image: '/products/acuts/canada/acuts_sampler_grape_20261106134843.png',
          },
        ],
      },
    },
    USA: {
      '210 G': {
        flavors: [
          {
            name: 'Blue Raspberry',
            image: '/products/acuts/usa/aminocuts_br_20260409143820.png',
          },
          {
            name: 'Watermelon',
            image: '/products/acuts/usa/aminocuts_wm_20260409143945.png',
          },
          {
            name: 'Goji Berry',
            image: '/products/acuts/usa/aminocuts_goji_20260409143844.png',
          },
          {
            name: 'Pina Colada',
            image: '/products/acuts/usa/aminocuts_pina_20250414124424.png',
          },
          {
            name: 'Pink Lemonade',
            image: '/products/acuts/usa/aminocuts_pl_20260409143920.png',
          },
          {
            name: 'Grape',
            image: '/products/acuts/usa/aminocuts_grape_20260501113450.png',
          },
          {
            name: 'Cotton Candy',
            image: '/products/acuts/usa/aminocuts_cc_20240524152137.png',
          },
          {
            name: 'Sweet Tea',
            image: '/products/acuts/usa/aminocuts_st_20251010113809.png',
          },
          {
            name: 'Orange',
            image: '/products/acuts/usa/aminocuts_orange_20260409143900.png',
          },
          {
            name: 'Peach Mango',
            image: '/products/acuts/usa/aminocuts_pm_20261103152530.png',
          },
        ],
      },
      'Sample Pack': {
        flavors: [
          {
            name: 'Grape',
            image: '/products/acuts/usa/acuts_sampler_grape_20261106134843.png',
          },
        ],
      },
    },
  },
  'agmatine-plus': {
    Canada: {
      '45 G': {
        flavors: [
          {
            name: 'N/A',
            image: '/products/agmatine-plus/canada/agmatine-ca_2025091295005.png',
          },
        ],
      },
    },
    USA: {
      '45 G': {
        flavors: [
          {
            name: 'N/A',
            image: '/products/agmatine-plus/usa/agmatine_20251014102819.png',
          },
        ],
      },
    },
  },
  allflex: {
    Canada: {
      '60 Capsules': {
        flavors: [
          {
            name: 'N/A',
            image: '/products/allflex/canada/allflex_ca_20260630110921.png',
          },
        ],
      },
    },
    USA: {
      '60 Capsules': {
        flavors: [
          {
            name: 'N/A',
            image: '/products/allflex/usa/allflex_20260630120708.png',
          },
        ],
      },
    },
  },
  'allgreens-plus': {
    Canada: {
      '246 G': {
        flavors: [
          {
            name: 'Lemon Lime',
            image: '/products/allgreens-plus/canada/allgreens-ll-ca_20261103152742.png',
          },
          {
            name: 'Pineapple Mango',
            image: '/products/allgreens-plus/canada/allgreens-pm-ca_20261103152753.png',
          },
        ],
      },
    },
    USA: {
      '246 G': {
        flavors: [
          {
            name: 'Lemon Lime',
            image: '/products/allgreens-plus/usa/allgreens-ll_20250916153503.png',
          },
          {
            name: 'Pineapple Mango',
            image: '/products/allgreens-plus/usa/allgreens-pm_20250916153531.png',
          },
        ],
      },
    },
  },
  allmass: {
    Canada: {
      '12 LBS': {
        flavors: [
          { name: 'Chocolate', image: '/products/allmass/canada/allmaxss-choc_2020081893014.png' },
          { name: 'Vanilla', image: '/products/allmass/canada/allmass-van_2020081893028.png' },
        ],
      },
      '5 LB': {
        flavors: [
          { name: 'Chocolate', image: '/products/allmass/canada/allmass-5lb-choc-ca_2023101991048.png' },
          { name: 'Vanilla', image: '/products/allmass/canada/allmass-5lb-van-ca_2023101991130.png' },
        ],
      },
    },
    USA: {
      '12 LBS': {
        flavors: [
          { name: 'Chocolate', image: '/products/allmass/usa/allmaxss-choc_2020081893014.png' },
          { name: 'Vanilla', image: '/products/allmass/usa/allmass-van_2020081893028.png' },
        ],
      },
      '5 LB': {
        flavors: [
          { name: 'Chocolate', image: '/products/allmass/usa/allmass-5lb-choc-us_20220104134848.png' },
          { name: 'Vanilla', image: '/products/allmass/usa/allmass-5lb-van-us_20220104134927.png' },
        ],
      },
    },
  },
  'acuts-stick-packs': {
    Canada: {
      '20 STICK PACKS': {
        flavors: [
          {
            name: 'Blue Raspberry',
            image: '/products/acuts-stick-packs/canada/acuts-stickpack-br-ca_2026111691244.png',
          },
          {
            name: 'Goji Berry',
            image: '/products/acuts-stick-packs/canada/acuts-stickpack-goji-ca_2026111691307.png',
          },
          {
            name: 'Orange',
            image: '/products/acuts-stick-packs/canada/acuts-stickpack-or-ca_2026111691333.png',
          },
        ],
      },
      '7 G': {
        flavors: [
          {
            name: 'Blue Raspberry',
            image: '/products/acuts-stick-packs/canada/acuts-stick-br-ca_2026111691356.png',
          },
          {
            name: 'Goji Berry',
            image: '/products/acuts-stick-packs/canada/acuts-stick-goji-ca_2026111691436.png',
          },
          {
            name: 'Orange',
            image: '/products/acuts-stick-packs/canada/acuts-stick-or-ca_2026111691457.png',
          },
        ],
      },
    },
    USA: {
      '20 STICK PACKS': {
        flavors: [
          {
            name: 'Blue Raspberry',
            image: '/products/acuts-stick-packs/usa/acuts-stickpack-br_2026111691004.png',
          },
          {
            name: 'Goji Berry',
            image: '/products/acuts-stick-packs/usa/acuts-stickpack-goji_2026111691033.png',
          },
          {
            name: 'Orange',
            image: '/products/acuts-stick-packs/usa/acuts-stickpack-or_2026111691051.png',
          },
        ],
      },
      '7 G': {
        flavors: [
          {
            name: 'Blue Raspberry',
            image: '/products/acuts-stick-packs/usa/acuts-stick-br_2026111691117.png',
          },
          {
            name: 'Goji Berry',
            image: '/products/acuts-stick-packs/usa/acuts-stick-goji_2026111691142.png',
          },
          {
            name: 'Orange',
            image: '/products/acuts-stick-packs/usa/acuts-stick-or_2026111691218.png',
          },
        ],
      },
    },
  },
  'allwhey-classic': {
    Canada: {
      '2 LBS': {
        flavors: [
          {
            name: 'Chocolate',
            image: '/products/allwhey-classic/canada/awc-2lb-choc-ca_20260709145214.png',
          },
          {
            name: 'Chocolate Peanut Butter',
            image: '/products/allwhey-classic/canada/awc-2lb-cpb-ca_20260709145239.png',
          },
          {
            name: 'Vanilla',
            image: '/products/allwhey-classic/canada/awc-2lb-van-ca_20260709145306.png',
          },
        ],
      },
      '5 LB': {
        flavors: [
          {
            name: 'Chocolate',
            image: '/products/allwhey-classic/canada/awc-5lb-choc-ca_20260709145407.png',
          },
          {
            name: 'Vanilla',
            image: '/products/allwhey-classic/canada/awc-5lb-van-ca_20260709145433.png',
          },
        ],
      },
    },
    USA: {
      '2 LBS': {
        flavors: [
          {
            name: 'Chocolate',
            image: '/products/allwhey-classic/usa/awc-2lb-choc_20260709145143.png',
          },
        ],
      },
      '5 LB': {
        flavors: [
          {
            name: 'Chocolate',
            image: '/products/allwhey-classic/usa/awc-5lb-choc_20260709145334.png',
          },
          {
            name: 'Vanilla',
            image: '/products/allwhey-classic/usa/awc-5lb-van_20261013134339.png',
          },
        ],
      },
    },
  },
  'allwhey-gold': {
    Canada: {
      '5 LB': {
        flavors: [
          {
            name: 'Chocolate',
            image: '/products/allwhey-gold/canada/awg-5lb-choc-ca_20260709102322.png',
          },
          {
            name: 'Vanilla',
            image: '/products/allwhey-gold/canada/awg-5lb-van-ca_20260709102228.png',
          },
          {
            name: 'Chocolate Peanut Butter',
            image: '/products/allwhey-gold/canada/awg-5lb-cpb-ca_20261009135428.png',
          },
        ],
      },
      '2 LBS': {
        flavors: [
          {
            name: 'Chocolate Peanut Butter',
            image: '/products/allwhey-gold/canada/awg-2lb-cpb-ca_20260709141041.png',
          },
        ],
      },
      '10 Pack Tray': {
        flavors: [
          {
            name: 'Chocolate',
            image: '/products/allwhey-gold/canada/awg-tray-choc-ca_20261008160403.png',
          },
          {
            name: 'Vanilla',
            image: '/products/allwhey-gold/canada/awg-tray-van-ca_20261008160548.png',
          },
          {
            name: 'Chocolate Peanut Butter',
            image: '/products/allwhey-gold/canada/awg-tray-cpb-ca_20261008160454.png',
          },
        ],
      },
      'Sample Pack': {
        flavors: [
          {
            name: 'Chocolate',
            image: '/products/allwhey-gold/canada/awg-sample-choc-ca_20261008160753.png',
          },
          {
            name: 'Vanilla',
            image: '/products/allwhey-gold/canada/awg-sample-van-ca_20261008160842.png',
          },
          {
            name: 'Chocolate Peanut Butter',
            image: '/products/allwhey-gold/canada/awg-sample-cpb-ca_20261008160816.png',
          },
        ],
      },
    },
    USA: {
      '5 LB': {
        flavors: [
          {
            name: 'Chocolate',
            image: '/products/allwhey-gold/usa/awg-5lb-choc_20260709101820.png',
          },
          {
            name: 'Vanilla',
            image: '/products/allwhey-gold/usa/awg-5lb-van_20260709102205.png',
          },
          {
            name: 'Chocolate Peanut Butter',
            image: '/products/allwhey-gold/usa/awg-5lb-cpb_20261005152632.png',
          },
          {
            name: 'Cookies & Cream',
            image: '/products/allwhey-gold/usa/awg-5lb-cc_20261005152553.png',
          },
          {
            name: 'Strawberry Swirl',
            image: '/products/allwhey-gold/usa/awg-5lb-str_20261005152658.png',
          },
        ],
      },
      '2 LBS': {
        flavors: [
          {
            name: 'Chocolate',
            image: '/products/allwhey-gold/usa/awg-2lb-choc_20261005151147.png',
          },
          {
            name: 'Vanilla',
            image: '/products/allwhey-gold/usa/awg-2lb-van_20260709141116.png',
          },
          {
            name: 'Chocolate Peanut Butter',
            image: '/products/allwhey-gold/usa/awg-2lb-cpb_20260709141009.png',
          },
          {
            name: 'Cookies & Cream',
            image: '/products/allwhey-gold/usa/awg-2lb-cc_20261005151208.png',
          },
        ],
      },
      '10 Pack Tray': {
        flavors: [
          {
            name: 'Chocolate',
            image: '/products/allwhey-gold/usa/awg-tray-choc_20261008160336.png',
          },
          {
            name: 'Vanilla',
            image: '/products/allwhey-gold/usa/awg-tray-van_20261008160523.png',
          },
          {
            name: 'Chocolate Peanut Butter',
            image: '/products/allwhey-gold/usa/awg-tray-cpb_20261008160429.png',
          },
        ],
      },
      'Sample Pack': {
        flavors: [
          {
            name: 'Chocolate',
            image: '/products/allwhey-gold/usa/awg-sample-choc_20261008160622.png',
          },
          {
            name: 'Vanilla',
            image: '/products/allwhey-gold/usa/awg-sample-van_20261008160731.png',
          },
          {
            name: 'Chocolate Peanut Butter',
            image: '/products/allwhey-gold/usa/awg-sample-cpb_20261008160649.png',
          },
        ],
      },
    },
  },
  aminocore: {
    Canada: {
      '30 Servings': {
        flavors: [
          {
            name: 'Grape',
            image: '/products/aminocore/canada/aminocore-30-gr-ca_20260921102526.png',
          },
          {
            name: 'Bubble Gum',
            image: '/products/aminocore/canada/aminocore-30-bg-ca_20260921103451.png',
          },
          {
            name: 'Blue Raspberry',
            image: '/products/aminocore/canada/aminocore-30-br-ca_20260921103512.png',
          },
          {
            name: 'Tropical Fruit Punch',
            image: '/products/aminocore/canada/aminocore-30-tfp-ca_20260921103540.png',
          },
          {
            name: 'Watermelon',
            image: '/products/aminocore/canada/aminocore-30-wm-ca_20260921103602.png',
          },
          {
            name: 'Pineapple Mango',
            image: '/products/aminocore/canada/aminocore-30-pm-ca_20260921104010.png',
          },
          {
            name: 'Orange',
            image: '/products/aminocore/canada/aminocore-30-or-ca_20260921104036.png',
          },
        ],
      },
      '90 Servings': {
        flavors: [
          {
            name: 'Grape',
            image: '/products/aminocore/canada/aminocore-90-gr-ca_20260921103816.png',
          },
          {
            name: 'Bubble Gum',
            image: '/products/aminocore/canada/aminocore-90-bg-ca_20260921104109.png',
          },
          {
            name: 'Blue Raspberry',
            image: '/products/aminocore/canada/aminocore-90-br-ca_20260921103641.png',
          },
          {
            name: 'Tropical Fruit Punch',
            image: '/products/aminocore/canada/aminocore-90-tfp-ca_20260921103708.png',
          },
          {
            name: 'Watermelon',
            image: '/products/aminocore/canada/aminocore-90-wm-ca_20260921103936.png',
          },
          {
            name: 'Pineapple Mango',
            image: '/products/aminocore/canada/aminocore-90-pm-ca_20260921103738.png',
          },
          {
            name: 'Orange',
            image: '/products/aminocore/canada/aminocore-90-or-ca_20260921104142.png',
          },
        ],
      },
    },
    USA: {
      '30 Servings': {
        flavors: [
          {
            name: 'Grape',
            image: '/products/aminocore/usa/aminocore-30-gr_20260921101430.png',
          },
          {
            name: 'Bubble Gum',
            image: '/products/aminocore/usa/aminocore-30-bg_20260921101311.png',
          },
          {
            name: 'Blue Raspberry',
            image: '/products/aminocore/usa/aminocore-30-br_20260921101207.png',
          },
          {
            name: 'Tropical Fruit Punch',
            image: '/products/aminocore/usa/aminocore-30-tfp_20260921101236.png',
          },
          {
            name: 'Watermelon',
            image: '/products/aminocore/usa/aminocore-30-wm_20260921101514.png',
          },
          {
            name: 'Pineapple Mango',
            image: '/products/aminocore/usa/aminocore-30-pm_20260921101336.png',
          },
          {
            name: 'Orange',
            image: '/products/aminocore/usa/aminocore-30-or_20260921101407.png',
          },
        ],
      },
      '90 Servings': {
        flavors: [
          {
            name: 'Grape',
            image: '/products/aminocore/usa/aminocore-90-gr_20260921102221.png',
          },
          {
            name: 'Bubble Gum',
            image: '/products/aminocore/usa/aminocore-90-bg_20260921102258.png',
          },
          {
            name: 'Blue Raspberry',
            image: '/products/aminocore/usa/aminocore-90-br_20260921101625.png',
          },
          {
            name: 'Tropical Fruit Punch',
            image: '/products/aminocore/usa/aminocore-90-tfp_20260921102100.png',
          },
          {
            name: 'Watermelon',
            image: '/products/aminocore/usa/aminocore-90-wm_20260921102354.png',
          },
          {
            name: 'Pineapple Mango',
            image: '/products/aminocore/usa/aminocore-90-pm_20260921102129.png',
          },
          {
            name: 'Orange',
            image: '/products/aminocore/usa/aminocore-90-or_20260921102330.png',
          },
        ],
      },
    },
  },
  'arachidonic-acid': {
    Canada: {
      '120 Capsules': {
        flavors: [
          {
            name: 'N/A',
            image: '/products/arachidonic-acid/canada/arachidonic-acid-ca_20250207135356.png',
          },
        ],
      },
    },
    USA: {
      '120 Capsules': {
        flavors: [
          {
            name: 'N/A',
            image: '/products/arachidonic-acid/usa/arachidonic-acid_20260804112627.png',
          },
        ],
      },
    },
  },
  arginine: {
    Canada: {
      '400 G': {
        flavors: [
          {
            name: 'N/A',
            image: '/products/arginine/canada/arginine_400g_ca_20241202142241.png',
          },
        ],
      },
    },
    USA: {
      '400 G': {
        flavors: [
          {
            name: 'N/A',
            image: '/products/arginine/usa/arginine_400g_us_20240607150622.png',
          },
        ],
      },
    },
  },
};

export function getProductCountries(productId: string): string[] {
  const catalog = PRODUCT_VARIANTS[productId];
  return catalog ? Object.keys(catalog) : [];
}

export function getProductSizes(productId: string, country: string): string[] {
  const catalog = PRODUCT_VARIANTS[productId];
  if (!catalog || !catalog[country]) return [];
  return Object.keys(catalog[country]);
}

export function getProductFlavors(
  productId: string,
  country: string,
  size: string
): FlavorOption[] {
  const catalog = PRODUCT_VARIANTS[productId];
  return catalog?.[country]?.[size]?.flavors || [];
}

export function getUniqueFlavorsForSizes(
  productId: string,
  country: string,
  sizes: string[]
): string[] {
  const catalog = PRODUCT_VARIANTS[productId]?.[country];
  if (!catalog) return [];
  const targetSizes = sizes.length > 0 ? sizes : Object.keys(catalog);
  const seen = new Set<string>();
  for (const sz of targetSizes) {
    const list = catalog[sz]?.flavors || [];
    for (const f of list) {
      seen.add(f.name);
    }
  }
  return Array.from(seen);
}

export function getMatchingVariants(
  productId: string,
  country: string,
  selectedSizes: string[],
  selectedFlavors: string[],
  fallbackImage: string
): ResolvedVariantItem[] {
  const catalog = PRODUCT_VARIANTS[productId]?.[country];
  if (!catalog) return [];
  const sizesToCheck = selectedSizes.length > 0 ? selectedSizes : Object.keys(catalog);
  const results: ResolvedVariantItem[] = [];

  for (const size of sizesToCheck) {
    const flavors = catalog[size]?.flavors || [];
    for (const f of flavors) {
      if (selectedFlavors.length === 0 || selectedFlavors.includes(f.name)) {
        results.push({
          id: `${productId}-${country}-${size}-${f.name}`,
          productId,
          country,
          size,
          flavor: f.name,
          image: f.image || fallbackImage,
        });
      }
    }
  }
  return results;
}
