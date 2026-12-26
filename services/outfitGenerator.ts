import { getColorById, getSlotForCategory } from '../constants/colors';
import {
  GenderPreference,
  OccasionType,
  OutfitPiece,
  OutfitSuggestion,
  StyleType,
  WardrobeItem,
} from '../types';
import { evaluateColorMatch } from './colorTheory';

export interface GenerateOutfitOptions {
  gender: GenderPreference;
  occasion: OccasionType;
  style: StyleType;
  availableColors?: string[];
  wardrobeItems?: WardrobeItem[];
  seedOffset?: number;
}

export interface GenerateOutfitResult {
  outfits: OutfitSuggestion[];
  wardrobeMatchCount: number;
  noWardrobeMatchReason?: string;
}

// Curated high quality fashion imagery for outfits
const FASHION_IMAGE_COLLECTION: Record<GenderPreference, string[]> = {
  men: [
    'https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1516257984-b1b4d707412e?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1490578474895-699cd4e2cf59?auto=format&fit=crop&w=800&q=80',
  ],
  women: [
    'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1485230895905-ec40ba36b9bc?auto=format&fit=crop&w=800&q=80',
  ],
  unisex: [
    'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1508427953056-b00b8d78ebf5?auto=format&fit=crop&w=800&q=80',
  ],
};

// Known starter seed IDs so previously persisted AsyncStorage starter items filter accurately
const LEGACY_MENSWEAR_SEED_IDS = new Set([
  'wardrobe-seed-1',
  'wardrobe-seed-2',
  'wardrobe-seed-3',
  'wardrobe-seed-4',
  'wardrobe-seed-5',
]);

export function resolveItemGender(item: WardrobeItem): GenderPreference {
  if (item.gender) return item.gender;

  if (item.category === 'Sarees' || item.category === 'Dresses' || item.category === 'Skirts') {
    return 'women';
  }
  if (item.category === 'Sherwanis') {
    return 'men';
  }
  if (LEGACY_MENSWEAR_SEED_IDS.has(item.id)) {
    return 'men';
  }

  const lower = item.name.toLowerCase();
  if (/(saree|lehenga|kurti|blouse|heels|pumps|stiletto|skirt|dress|anarkali|gown)/.test(lower)) {
    return 'women';
  }
  if (/(sherwani|penny loafer|oxford|brogue|bandhgala|dhoti|men's|mens)/.test(lower)) {
    return 'men';
  }

  return 'unisex';
}

export function isGenderCompatible(item: WardrobeItem, targetGender: GenderPreference): boolean {
  const itemGender = resolveItemGender(item);
  if (targetGender === 'unisex') {
    return itemGender === 'unisex';
  }
  return itemGender === targetGender || itemGender === 'unisex';
}

export function isOccasionCompatible(itemOccasion: OccasionType, targetOccasion: OccasionType): boolean {
  if (itemOccasion === targetOccasion) return true;
  switch (targetOccasion) {
    case 'Wedding':
      return false;
    case 'Office':
      return false;
    case 'Party':
      return itemOccasion === 'Date';
    case 'Date':
      return itemOccasion === 'Party' || itemOccasion === 'Casual';
    case 'Casual':
      return itemOccasion === 'College' || itemOccasion === 'Travel';
    case 'College':
      return itemOccasion === 'Casual' || itemOccasion === 'Travel';
    case 'Travel':
      return itemOccasion === 'Casual' || itemOccasion === 'College';
    default:
      return false;
  }
}

export function isStyleCompatible(itemStyle: StyleType, targetStyle: StyleType): boolean {
  return itemStyle === targetStyle;
}

function itemMatchesPreferredColors(item: WardrobeItem, availableColors: string[]): boolean {
  if (availableColors.length === 0) return true;
  const primaryId = getColorById(item.color).id;
  const secondaryId = item.secondaryColor ? getColorById(item.secondaryColor).id : undefined;
  return availableColors.includes(primaryId) || (secondaryId ? availableColors.includes(secondaryId) : false);
}

function isOnePieceGarment(item: WardrobeItem): boolean {
  return item.category === 'Sarees' || item.category === 'Dresses';
}

function buildInspirationLook(params: {
  id: string;
  title: string;
  subtitle: string;
  occasion: OccasionType;
  style: StyleType;
  gender: GenderPreference;
  harmonyTitle: string;
  description: string;
  topName: string;
  topColorId: string;
  bottomName: string;
  bottomColorId: string;
  shoesName: string;
  shoesColorId: string;
  accessoryName: string;
  accessoryColorId: string;
  shoesAdvice: string;
  accessoriesAdvice: string;
  stylingTips: string[];
  imageUrl: string;
  onePiece?: boolean;
}): OutfitSuggestion {
  const evalResult = evaluateColorMatch({
    topColor: params.topColorId,
    bottomColor: params.bottomColorId,
    shoesColor: params.shoesColorId,
    accessoryColor: params.accessoryColorId,
    occasion: params.occasion,
    style: params.style,
  });

  const topCol = getColorById(params.topColorId);
  const btmCol = getColorById(params.bottomColorId);
  const shoeCol = getColorById(params.shoesColorId);
  const accCol = getColorById(params.accessoryColorId);

  const pieces: OutfitPiece[] = [
    {
      type: params.onePiece ? 'Traditional' : 'Top',
      name: params.topName,
      colorName: topCol.name,
      colorHex: topCol.hex,
    },
  ];

  if (!params.onePiece) {
    pieces.push({
      type: 'Bottom',
      name: params.bottomName,
      colorName: btmCol.name,
      colorHex: btmCol.hex,
    });
  }

  pieces.push(
    {
      type: 'Shoes',
      name: params.shoesName,
      colorName: shoeCol.name,
      colorHex: shoeCol.hex,
    },
    {
      type: 'Accessory',
      name: params.accessoryName,
      colorName: accCol.name,
      colorHex: accCol.hex,
    }
  );

  return {
    id: params.id,
    title: params.title,
    subtitle: params.subtitle,
    occasion: params.occasion,
    style: params.style,
    gender: params.gender,
    compatibilityScore: evalResult.score,
    harmonyTitle: params.harmonyTitle,
    description: params.description,
    pieces,
    shoesAdvice: params.shoesAdvice,
    accessoriesAdvice: params.accessoriesAdvice,
    stylingTips: params.stylingTips,
    imageUrl: params.imageUrl,
  };
}

export function generateOutfitsDetailed(options: GenerateOutfitOptions): GenerateOutfitResult {
  const {
    gender,
    occasion,
    style,
    availableColors = [],
    wardrobeItems = [],
    seedOffset = 0,
  } = options;

  const normalizedColors = availableColors.map((c) => getColorById(c).id);
  const results: OutfitSuggestion[] = [];
  let wardrobeMatchCount = 0;
  let noWardrobeMatchReason: string | undefined;

  // ==============================================================
  // 1. FILTER & GENERATE FROM USER'S REAL WARDROBE CLOTHES
  // ==============================================================
  if (wardrobeItems.length > 0) {
    const genderFiltered = wardrobeItems.filter((i) => isGenderCompatible(i, gender));
    const occasionFiltered = genderFiltered.filter((i) => isOccasionCompatible(i.occasion, occasion));
    const styleFiltered = occasionFiltered.filter((i) => isStyleCompatible(i.style, style));

    const tops = styleFiltered.filter((i) => getSlotForCategory(i.category) === 'top');
    const bottoms = styleFiltered.filter((i) => getSlotForCategory(i.category) === 'bottom');
    const shoes = styleFiltered.filter((i) => getSlotForCategory(i.category) === 'shoes');
    const accessories = styleFiltered.filter((i) => getSlotForCategory(i.category) === 'accessory');

    interface Candidate {
      top: WardrobeItem;
      bottom?: WardrobeItem;
      shoe?: WardrobeItem;
      acc?: WardrobeItem;
      score: number;
      evalRes: ReturnType<typeof evaluateColorMatch>;
    }

    const candidates: Candidate[] = [];

    for (const top of tops) {
      if (isOnePieceGarment(top)) {
        const tCol = getColorById(top.color).id;
        const bCol = top.secondaryColor ? getColorById(top.secondaryColor).id : tCol;
        if (normalizedColors.length > 0 && !itemMatchesPreferredColors(top, normalizedColors)) {
          continue;
        }
        const shoeList = shoes.length > 0 ? shoes : [undefined];
        for (const shoe of shoeList) {
          const acc = accessories[0];
          const sCol = shoe ? getColorById(shoe.color).id : occasion === 'Wedding' ? 'beige' : 'black';
          const aCol = acc ? getColorById(acc.color).id : undefined;

          const evalRes = evaluateColorMatch({
            topColor: tCol,
            bottomColor: bCol,
            shoesColor: sCol,
            accessoryColor: aCol,
            occasion: top.occasion,
            style: top.style,
          });

          candidates.push({
            top,
            shoe,
            acc,
            score: evalRes.score,
            evalRes,
          });
        }
        continue;
      }

      for (const bottom of bottoms) {
        if (
          normalizedColors.length > 0 &&
          !itemMatchesPreferredColors(top, normalizedColors) &&
          !itemMatchesPreferredColors(bottom, normalizedColors)
        ) {
          continue;
        }

        const shoeList = shoes.length > 0 ? shoes : [undefined];
        for (const shoe of shoeList) {
          const acc = accessories[0];
          const tCol = getColorById(top.color).id;
          const bCol = getColorById(bottom.color).id;
          const sCol = shoe
            ? getColorById(shoe.color).id
            : style === 'Formal' || occasion === 'Office'
            ? 'black'
            : 'brown';
          const aCol = acc ? getColorById(acc.color).id : undefined;

          const evalRes = evaluateColorMatch({
            topColor: tCol,
            bottomColor: bCol,
            shoesColor: sCol,
            accessoryColor: aCol,
            occasion: top.occasion,
            style: top.style,
          });

          let adjustedScore = evalRes.score;
          if (itemMatchesPreferredColors(top, normalizedColors) && itemMatchesPreferredColors(bottom, normalizedColors)) {
            adjustedScore += 2;
          }

          candidates.push({
            top,
            bottom,
            shoe,
            acc,
            score: Math.min(98, adjustedScore),
            evalRes,
          });
        }
      }
    }

    candidates.sort((a, b) => b.score - a.score);
    wardrobeMatchCount = candidates.length;

    if (candidates.length > 0) {
      const offset = seedOffset % candidates.length;
      const rotated = [...candidates.slice(offset), ...candidates.slice(0, offset)];
      const selectedCandidates = rotated.slice(0, 3);

      for (let i = 0; i < selectedCandidates.length; i++) {
        const { top, bottom, shoe, acc, score, evalRes } = selectedCandidates[i];

        const pieces: OutfitPiece[] = [
          {
            type: isOnePieceGarment(top) ? 'Traditional' : 'Top',
            name: top.name,
            colorName: top.color,
            colorHex: top.colorHex,
            imageUri: top.imageUri,
            wardrobeItemId: top.id,
          },
        ];

        if (bottom) {
          pieces.push({
            type: 'Bottom',
            name: bottom.name,
            colorName: bottom.color,
            colorHex: bottom.colorHex,
            imageUri: bottom.imageUri,
            wardrobeItemId: bottom.id,
          });
        }

        if (shoe) {
          pieces.push({
            type: 'Shoes',
            name: shoe.name,
            colorName: shoe.color,
            colorHex: shoe.colorHex,
            imageUri: shoe.imageUri,
            wardrobeItemId: shoe.id,
          });
        }

        if (acc) {
          pieces.push({
            type: 'Accessory',
            name: acc.name,
            colorName: acc.color,
            colorHex: acc.colorHex,
            imageUri: acc.imageUri,
            wardrobeItemId: acc.id,
          });
        }

        // Derive tags honestly from the actual wardrobe pieces, not copied blindly from filters
        const resolvedTopGender = resolveItemGender(top);
        const derivedGender: GenderPreference =
          resolvedTopGender !== 'unisex'
            ? resolvedTopGender
            : bottom
            ? resolveItemGender(bottom)
            : 'unisex';

        results.push({
          id: `wardrobe-rec-${top.id}-${bottom?.id ?? 'solo'}-${shoe?.id ?? 'none'}`,
          title: bottom ? `${top.name} with ${bottom.name}` : top.name,
          subtitle: `${evalRes.harmonyType} • From Your Wardrobe`,
          occasion: top.occasion,
          style: top.style,
          gender: derivedGender,
          compatibilityScore: score,
          harmonyTitle: evalRes.harmonyType,
          description: evalRes.explanation,
          pieces,
          shoesAdvice: shoe
            ? evalRes.itemFeedback.shoeAnchor
            : `No matching ${occasion.toLowerCase()} footwear found in your wardrobe—pair with refined neutral shoes.`,
          accessoriesAdvice:
            evalRes.accessoryRecommendations[0] ||
            'Understated timepiece and matching leather belt.',
          stylingTips: [
            evalRes.itemFeedback.topAndBottom,
            evalRes.occasionSuitability.comment,
            top.pattern
              ? `Highlight the ${top.pattern} pattern by keeping accessories minimal.`
              : 'Keep silhouette clean and well-pressed.',
          ],
          imageUrl: top.imageUri,
          isFromWardrobe: true,
        });
      }
    } else {
      const colorNames =
        normalizedColors.length > 0
          ? normalizedColors.map((c) => getColorById(c).name).join(', ')
          : 'any color';

      if (genderFiltered.length === 0) {
        noWardrobeMatchReason = `No garments in your wardrobe match the ${gender.toUpperCase()} silhouette. Showing suitable inspiration looks below.`;
      } else if (occasionFiltered.length === 0) {
        noWardrobeMatchReason = `None of your ${gender.toUpperCase()} wardrobe pieces are tagged for ${occasion}. Showing suitable inspiration looks below.`;
      } else if (styleFiltered.length === 0) {
        noWardrobeMatchReason = `None of your ${gender.toUpperCase()} ${occasion} pieces match the ${style} aesthetic. Showing suitable inspiration looks below.`;
      } else {
        noWardrobeMatchReason = `Your ${gender.toUpperCase()} • ${occasion} • ${style} pieces do not include ${colorNames} or lack matching top/bottom pairs. Showing curated inspiration looks below.`;
      }
    }
  } else {
    noWardrobeMatchReason = 'Your digital wardrobe is currently empty. Add clothes to generate looks from pieces you own—showing curated inspiration below.';
  }

  // ==============================================================
  // 2. CURATED INSPIRATION SUGGESTIONS TAILORED TO FILTERS
  // ==============================================================
  const images = FASHION_IMAGE_COLLECTION[gender] || FASHION_IMAGE_COLLECTION.unisex;
  const preferredAccent = normalizedColors.find(
    (c) => !['white', 'black', 'grey', 'cream', 'beige'].includes(c)
  );
  const preferredPrimary = normalizedColors[0];

  if (occasion === 'Wedding' || style === 'Traditional') {
    const heroColor = preferredAccent && ['maroon', 'navy', 'olive', 'pink', 'purple', 'green', 'red'].includes(preferredAccent)
      ? preferredAccent
      : 'maroon';

    results.push(
      buildInspirationLook({
        id: `gen-insp-wed-1-${gender}-${occasion}-${style}-${heroColor}`,
        title: gender === 'women' ? 'Regal Heritage Saree & Zari' : 'Royal Heritage Bandhgala',
        subtitle: `${gender === 'women' ? 'Womenswear' : gender === 'men' ? 'Menswear' : 'Ceremonial'} • Celebration Elegance`,
        occasion,
        style,
        gender,
        harmonyTitle: 'Imperial Ceremonial Contrast',
        description:
          gender === 'women'
            ? `Luminous ivory silk paired with deep ${getColorById(heroColor).name.toLowerCase()} weave and antique gold accents, proportioned for wedding festivities.`
            : `Structured ivory raw silk layered over deep ${getColorById(heroColor).name.toLowerCase()} churidar or trousers for dignified wedding presence.`,
        topName: gender === 'women' ? 'Embroidered Ivory Silk Blouse' : 'Tussar Silk Bandhgala Kurta',
        topColorId: 'cream',
        bottomName: gender === 'women' ? 'Handwoven Silk Saree / Lehenga Skirt' : 'Tailored Churidar Trousers',
        bottomColorId: heroColor,
        shoesName: gender === 'women' ? 'Handcrafted Zari Wedge Juttis' : 'Antique Threadwork Mojaris',
        shoesColorId: 'beige',
        accessoryName: gender === 'women' ? 'Polki Choker & Silk Potli' : 'Zari Border Pashmina Stole',
        accessoryColorId: heroColor,
        shoesAdvice: 'Embroidered juttis, mojaris, or low-block metallic sandals offer comfort through long ceremonies.',
        accessoriesAdvice: 'Antique brass or kundan accents and a woven silk stole or clutch.',
        stylingTips: [
          'Balance ornate embroidery with clean footwear lines.',
          'Pin drapes securely so proportions stay crisp in photos.',
        ],
        imageUrl: images[1 % images.length],
      })
    );

    results.push(
      buildInspirationLook({
        id: `gen-insp-wed-2-${gender}-${occasion}-${style}`,
        title: gender === 'women' ? 'Velvet Emerald Evening Anarkali' : 'Midnight Velvet Sherwani Accent',
        subtitle: 'Jewel-Toned Reception Look',
        occasion,
        style,
        gender,
        harmonyTitle: 'Ceremonial Jewel Balance',
        description:
          gender === 'women'
            ? 'Rich jewel-toned silhouette anchored by warm neutral footwear and champagne-gold accents for evening ceremonies.'
            : 'Deep navy tailoring paired with warm ivory accents for timeless wedding reception elegance.',
        topName: gender === 'women' ? 'Jade Emerald Embroidered Kurta' : 'Midnight Navy Silk Jacket',
        topColorId: gender === 'women' ? 'green' : 'navy',
        bottomName: gender === 'women' ? 'Cream Silk Palazzo Trousers' : 'Ivory Straight Silk Trousers',
        bottomColorId: 'cream',
        shoesName: gender === 'women' ? 'Metallic Champagne Block Heels' : 'Black Patent Wholecut Oxfords',
        shoesColorId: gender === 'women' ? 'beige' : 'black',
        accessoryName: 'Brushed Brass Dress Watch & Brooch',
        accessoryColorId: 'brown',
        shoesAdvice: 'Keep metallic or leather finish clean and scuff-free for indoor venues.',
        accessoriesAdvice: 'Pair delicate gold drop earrings or lapel pin with a silk pocket square.',
        stylingTips: ['Choose breathable silk linings for multi-hour comfort.'],
        imageUrl: images[0 % images.length],
      })
    );
  } else if (style === 'Formal' || occasion === 'Office') {
    const suitBottom = preferredPrimary === 'black' || preferredPrimary === 'grey' ? preferredPrimary : 'navy';
    const formalShoe = suitBottom === 'black' ? 'black' : 'brown';

    results.push(
      buildInspirationLook({
        id: `gen-insp-off-1-${gender}-${occasion}-${style}-${suitBottom}`,
        title: gender === 'women' ? 'Atelier Executive Tailoring' : 'The Continental Executive',
        subtitle: 'Crisp, structured boardroom poise',
        occasion,
        style,
        gender,
        harmonyTitle: 'Tailored Contrast Balance',
        description:
          gender === 'women'
            ? 'A fluid white silk poplin blouse framed with high-rise tailored trousers and structured leather pumps.'
            : 'Crisp white structured dress shirt paired with tailored wool trousers and polished leather oxfords.',
        topName: gender === 'women' ? 'White Silk Poplin Blouse' : 'Egyptian Cotton Dress Shirt',
        topColorId: 'white',
        bottomName: gender === 'women' ? 'High-Rise Tailored Wool Trousers' : 'Tailored Wool Trousers',
        bottomColorId: suitBottom,
        shoesName: gender === 'women' ? 'Almond-Toe Leather Pumps' : 'Leather Oxford Brogues',
        shoesColorId: formalShoe,
        accessoryName: 'Structured Leather Tote / Briefcase',
        accessoryColorId: formalShoe,
        shoesAdvice: 'Match belt leather tone to your shoe leather for cohesive formality.',
        accessoriesAdvice: 'Slim dress watch and subtle metallic studs or cufflinks.',
        stylingTips: [
          'Keep trouser hem grazing cleanly just above the shoe vamp.',
          'Press collars and cuffs crisply before stepping out.',
        ],
        imageUrl: images[0 % images.length],
      })
    );

    results.push(
      buildInspirationLook({
        id: `gen-insp-off-2-${gender}-${occasion}-${style}`,
        title: 'Monochrome Charcoal Studio',
        subtitle: 'Understated executive restraint',
        occasion,
        style,
        gender,
        harmonyTitle: 'Neutral Precision',
        description: 'Soft ivory knitwear paired with charcoal trousers and black leather footwear for effortless office authority.',
        topName: gender === 'women' ? 'Fine Ivory Merino Shell Top' : 'Ivory Fine-Gauge Knit Polo',
        topColorId: 'cream',
        bottomName: gender === 'women' ? 'Charcoal Cigarette Trousers' : 'Charcoal Pleated Trousers',
        bottomColorId: 'grey',
        shoesName: gender === 'women' ? 'Black Leather Loafers' : 'Black Calfskin Derbies',
        shoesColorId: 'black',
        accessoryName: 'Matte Black Leather Belt & Silver Watch',
        accessoryColorId: 'black',
        shoesAdvice: 'Black calfskin anchors cool charcoal tones cleanly.',
        accessoriesAdvice: 'Keep hardware silver or brushed steel to echo charcoal undertones.',
        stylingTips: ['Layer under a structured charcoal blazer for client meetings.'],
        imageUrl: images[4 % images.length],
      })
    );
  } else {
    const topHue = preferredAccent || 'olive';
    results.push(
      buildInspirationLook({
        id: `gen-insp-cas-1-${gender}-${occasion}-${style}-${topHue}`,
        title: 'Earth & Linen Resonance',
        subtitle: `${style} • Effortless Modern Drape`,
        occasion,
        style,
        gender,
        harmonyTitle: 'Balanced Earth & Neutral Harmony',
        description:
          'Intentional proportions pairing rich color character against grounded beige trousers and clean minimalist footwear.',
        topName: gender === 'women' ? `Relaxed ${getColorById(topHue).name} Linen Blouse` : `Camp-Collar ${getColorById(topHue).name} Linen Shirt`,
        topColorId: topHue,
        bottomName: gender === 'women' ? 'Wide-Leg Cream Linen Trousers' : 'Relaxed Pleated Chinos',
        bottomColorId: 'beige',
        shoesName: 'Minimalist Leather Trainers',
        shoesColorId: 'white',
        accessoryName: 'Woven Tan Leather Tote / Belt',
        accessoryColorId: 'brown',
        shoesAdvice: 'Clean white leather trainers or suede loafers keep the silhouette fresh.',
        accessoriesAdvice: 'Tortoiseshell sunglasses and warm leather straps complete the palette.',
        stylingTips: ['Half-tuck or roll cuffs to define the waistline naturally.'],
        imageUrl: images[0 % images.length],
      })
    );

    results.push(
      buildInspirationLook({
        id: `gen-insp-cas-2-${gender}-${occasion}-${style}`,
        title: 'The Parisian Monochrome',
        subtitle: 'Architectural simplicity',
        occasion,
        style,
        gender,
        harmonyTitle: 'Monochromatic Contrast',
        description: 'Clean black-and-grey tonal balance engineered for sharp lines without visual clutter.',
        topName: gender === 'women' ? 'Structured Black Mockneck Top' : 'Heavyweight Black Boxy Tee',
        topColorId: 'black',
        bottomName: gender === 'women' ? 'High-Rise Slate Straight Trousers' : 'Washed Grey Straight Denim',
        bottomColorId: 'grey',
        shoesName: gender === 'women' ? 'Black Leather Ankle Boots' : 'Black Commando-Sole Derbies',
        shoesColorId: 'black',
        accessoryName: 'Brushed Silver Minimalist Watch',
        accessoryColorId: 'grey',
        shoesAdvice: 'Matte or grained black leather elevates monochrome tones.',
        accessoriesAdvice: 'Stick to clean silver hardware and minimal rings.',
        stylingTips: ['Mix matte knitwear with crisp woven bottoms for depth.'],
        imageUrl: images[2 % images.length],
      })
    );
  }

  return {
    outfits: results,
    wardrobeMatchCount,
    noWardrobeMatchReason,
  };
}

export function generateOutfits(options: GenerateOutfitOptions): OutfitSuggestion[] {
  return generateOutfitsDetailed(options).outfits;
}
