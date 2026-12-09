import { getColorById } from '../constants/colors';
import { Colors } from '../constants/theme';
import { BetterAlternative, MatchResult, MatchSelection } from '../types';

const VIBRANT_IDS = ['orange', 'yellow', 'pink', 'red', 'purple', 'lavender', 'green'];
const OFFICE_TOP_IDS = ['white', 'cream', 'navy', 'blue', 'black', 'grey', 'beige', 'lavender', 'olive'];
const OFFICE_BOTTOM_IDS = ['navy', 'black', 'grey', 'beige', 'brown', 'cream'];
const WEDDING_TOP_IDS = ['cream', 'white', 'beige', 'maroon', 'navy', 'purple', 'olive', 'pink', 'red', 'green'];

export function evaluateColorMatch(selection: MatchSelection): MatchResult {
  const top = getColorById(selection.topColor);
  const bottom = getColorById(selection.bottomColor);
  const shoes = getColorById(selection.shoesColor);
  const accessory = selection.accessoryColor ? getColorById(selection.accessoryColor) : undefined;
  const { occasion, style } = selection;

  let baseScore = 52;
  let harmonyType = 'Balanced Contemporary';
  let topBottomSynergyText = '';
  let shoeSynergyText = '';
  let accessoryText = '';
  let occasionComment = '';
  let occasionFit: 'Perfect' | 'Suitable' | 'Fair' | 'Not Recommended' = 'Suitable';
  let hasSaturateFriction = false;

  // --- 1. TOP & BOTTOM SYNERGY ---
  const isTopNeutral = top.family === 'neutral' || top.id === 'cream' || top.id === 'beige';
  const isBottomNeutral = bottom.family === 'neutral' || bottom.id === 'cream' || bottom.id === 'beige';
  const isTopEarth = top.family === 'earth';
  const isBottomEarth = bottom.family === 'earth';

  // Both same hue (monochromatic)
  if (top.id === bottom.id) {
    if (top.id === 'black') {
      baseScore += 16;
      harmonyType = 'All-Black Minimalist';
      topBottomSynergyText = 'Monochromatic black silhouette delivers sleek, razor-sharp sophistication with modern runway presence.';
    } else if (top.id === 'white' || top.id === 'cream') {
      baseScore += 14;
      harmonyType = 'Monochromatic Riviera Cream';
      topBottomSynergyText = 'Tonal ivory & white flow creates an airy, resort-inspired quiet luxury aesthetic.';
    } else if (top.family === 'earth') {
      baseScore += 12;
      harmonyType = 'Tonal Earth Palette';
      topBottomSynergyText = 'Subtle earthy monochromatic layers feel grounded, relaxed, and effortlessly intentional.';
    } else if (top.id === 'navy') {
      baseScore += 12;
      harmonyType = 'Monochromatic Maritime Navy';
      topBottomSynergyText = 'Matched navy tailoring projects cohesive authority and elongated vertical lines.';
    } else {
      baseScore -= 4;
      harmonyType = 'Monochromatic Accent';
      topBottomSynergyText = `Single-color pairing of ${top.name} on ${bottom.name} lacks tonal relief. Break it up with neutral layers or contrasting textures.`;
    }
  }
  // Neutral + Neutral
  else if (isTopNeutral && isBottomNeutral) {
    baseScore += 16;
    harmonyType = 'Timeless Neutral Elegance';
    topBottomSynergyText = `${top.name} and ${bottom.name} deliver an understated neutral balance revered in tailored menswear and womenswear.`;
  }
  // Neutral Base + Accent Color
  else if (isTopNeutral && !isBottomNeutral) {
    const isClassicAccent = ['navy', 'olive', 'maroon', 'blue', 'brown'].includes(bottom.id);
    baseScore += isClassicAccent ? 15 : 12;
    harmonyType = 'Anchor Contrast Harmony';
    topBottomSynergyText = `${top.name} acts as a crisp canvas, allowing the ${bottom.name} bottoms to command tasteful emphasis without overpowering.`;
  } else if (!isTopNeutral && isBottomNeutral) {
    const isClassicAccent = ['navy', 'olive', 'maroon', 'blue', 'brown'].includes(top.id);
    baseScore += isClassicAccent ? 16 : 12;
    harmonyType = 'Hero Top Focus';
    topBottomSynergyText = `Grounding your ${top.name} top with neutral ${bottom.name} pants creates balanced proportions and clean visual hierarchy.`;
  }
  // Earth Tones Together (Olive, Brown, Beige)
  else if (isTopEarth && isBottomEarth) {
    baseScore += 15;
    harmonyType = 'Natural Earth Synergy';
    topBottomSynergyText = `${top.name} and ${bottom.name} tap into organic botanical tones, establishing an authentic, refined sartorial bond.`;
  }
  // Complementary Pairs
  else if (
    (top.id === 'navy' && (bottom.id === 'brown' || bottom.id === 'beige' || bottom.id === 'cream')) ||
    (bottom.id === 'navy' && (top.id === 'brown' || top.id === 'beige' || top.id === 'cream')) ||
    (top.id === 'olive' && bottom.id === 'maroon') ||
    (bottom.id === 'olive' && top.id === 'maroon') ||
    (top.id === 'blue' && (bottom.id === 'brown' || bottom.id === 'cream')) ||
    (bottom.id === 'blue' && (top.id === 'brown' || top.id === 'cream'))
  ) {
    baseScore += 15;
    harmonyType = 'Classic Complementary Contrast';
    topBottomSynergyText = `${top.name} opposite ${bottom.name} strikes an artful complementary dialogue where warm and cool temperatures accentuate each other.`;
  } else if (
    (top.id === 'navy' && bottom.id === 'orange') ||
    (bottom.id === 'navy' && top.id === 'orange') ||
    (top.id === 'olive' && bottom.id === 'pink') ||
    (bottom.id === 'olive' && top.id === 'pink')
  ) {
    baseScore += 10;
    harmonyType = 'Bold Complementary Contrast';
    topBottomSynergyText = `${top.name} with ${bottom.name} forms an expressive warm-versus-cool contrast that works best when kept tailored.`;
  }
  // Clashing Saturated Brights (checked BEFORE undertone matching so red+orange/yellow+red/green+purple clash properly)
  else if (
    (top.id === 'orange' && (bottom.id === 'pink' || bottom.id === 'red' || bottom.id === 'green' || bottom.id === 'purple')) ||
    (bottom.id === 'orange' && (top.id === 'pink' || top.id === 'red' || top.id === 'green' || top.id === 'purple')) ||
    (top.id === 'red' && (bottom.id === 'purple' || bottom.id === 'yellow' || bottom.id === 'green' || bottom.id === 'pink')) ||
    (bottom.id === 'red' && (top.id === 'purple' || top.id === 'yellow' || top.id === 'green' || top.id === 'pink')) ||
    (top.id === 'yellow' && (bottom.id === 'purple' || bottom.id === 'pink')) ||
    (bottom.id === 'yellow' && (top.id === 'purple' || top.id === 'pink')) ||
    (top.id === 'pink' && bottom.id === 'green') ||
    (bottom.id === 'pink' && top.id === 'green')
  ) {
    baseScore -= 20;
    hasSaturateFriction = true;
    harmonyType = 'High-Saturate Friction';
    topBottomSynergyText = `${top.name} and ${bottom.name} compete intensely for optical dominance, creating visual friction without a neutral buffer.`;
  }
  // Subtle Cool / Pastel Analogous Flow
  else if (
    (top.family === 'cool' && bottom.family === 'cool' && (top.id === 'navy' || bottom.id === 'navy')) ||
    (top.family === bottom.family && top.family === 'pastel')
  ) {
    baseScore += 8;
    harmonyType = 'Harmonious Analogous Flow';
    topBottomSynergyText = `Sharing consistent ${top.undertone} undertones, ${top.name} and ${bottom.name} blend smoothly with controlled contrast.`;
  }
  // Other same-undertone / unconventional pairs
  else if (top.undertone === bottom.undertone && top.undertone !== 'neutral') {
    baseScore += 2;
    harmonyType = 'Tonal Tension';
    topBottomSynergyText = `${top.name} and ${bottom.name} share ${top.undertone} undertones, though they benefit from a strong neutral shoe or jacket buffer.`;
  } else {
    baseScore += 1;
    harmonyType = 'Eclectic Contrast';
    topBottomSynergyText = `${top.name} top alongside ${bottom.name} bottom creates an unconventional pairing that needs careful neutral grounding.`;
  }

  // Value / Contrast dynamics
  if (!hasSaturateFriction) {
    if (top.brightness === 'light' && bottom.brightness === 'dark') {
      baseScore += 3;
    } else if (top.brightness === 'dark' && bottom.brightness === 'light') {
      baseScore += 2;
    }
  }

  // --- 2. SHOE ANCHOR EVALUATION ---
  if (shoes.id === 'white') {
    if (style === 'Formal' || occasion === 'Wedding' || occasion === 'Office') {
      baseScore -= 4;
      shoeSynergyText = 'White sneakers create a stark casual departure that conflicts with formal dress codes. Choose dark leather oxfords or dress shoes.';
    } else {
      baseScore += 6;
      shoeSynergyText = 'Pristine white footwear provides an effortless, crisp anchor that brightens the silhouette.';
    }
  } else if (shoes.id === 'brown' || shoes.id === 'beige') {
    if (bottom.id === 'black' && (style === 'Formal' || occasion === 'Office')) {
      baseScore -= 6;
      shoeSynergyText = 'Brown leather with pitch-black formal trousers breaks classic sartorial conventions. Switch to black leather shoes for formal elegance.';
    } else if (['navy', 'olive', 'beige', 'cream', 'blue', 'maroon'].includes(bottom.id)) {
      baseScore += 7;
      shoeSynergyText = `${shoes.name} footwear complements ${bottom.name} seamlessly, providing warm, grounded heritage framing.`;
    } else {
      baseScore += 3;
      shoeSynergyText = `${shoes.name} shoes introduce warm organic framing to the lower hem.`;
    }
  } else if (shoes.id === 'black') {
    if (['black', 'grey', 'navy', 'white', 'maroon'].includes(bottom.id)) {
      baseScore += 7;
      shoeSynergyText = 'Black shoes anchor the ensemble with crisp authority and dependable grounding.';
    } else {
      baseScore += 3;
      shoeSynergyText = 'Black shoes provide a weighted baseline, though warm earth bottoms often shine brighter with brown or tan leather.';
    }
  } else if ((shoes.id === bottom.id || shoes.id === top.id) && !VIBRANT_IDS.includes(shoes.id)) {
    baseScore += 4;
    shoeSynergyText = `${shoes.name} footwear echoes your ${shoes.id === bottom.id ? 'bottoms' : 'top'}, producing balanced color cadence from top to toe.`;
  } else if (VIBRANT_IDS.includes(shoes.id)) {
    baseScore -= 7;
    shoeSynergyText = `Vibrant ${shoes.name} footwear pulls the eye abruptly downward and clashes with refined balance unless intentionally echoed.`;
  } else {
    baseScore += 2;
    shoeSynergyText = `${shoes.name} shoes complete the lower stance cleanly.`;
  }

  // --- 3. ACCESSORY SYNERGY ---
  if (accessory) {
    if (accessory.id === shoes.id && !VIBRANT_IDS.includes(accessory.id)) {
      baseScore += 4;
      accessoryText = `Matching your ${accessory.name} accessories with your footwear exemplifies classic belt-and-shoe coordination.`;
    } else if (accessory.id === top.id || accessory.id === bottom.id) {
      baseScore += 3;
      accessoryText = `${accessory.name} accent echoes existing tones in your ${accessory.id === top.id ? 'top' : 'trousers'} for cohesive polish.`;
    } else if (accessory.family === 'neutral' || accessory.id === 'brown') {
      baseScore += 3;
      accessoryText = `Understated ${accessory.name} accessory adds curated depth without cluttering the palette.`;
    } else if (VIBRANT_IDS.includes(accessory.id) && hasSaturateFriction) {
      baseScore -= 2;
      accessoryText = `${accessory.name} detail adds another competing hue to an already saturated palette.`;
    } else {
      baseScore += 1;
      accessoryText = `${accessory.name} detail adds a subtle pop of personal style.`;
    }
  } else {
    accessoryText = 'No accessory specified. Elevate this outfit with a minimalist timepiece, textured belt, or understated neckwear.';
  }

  // --- 4. OCCASION SUITABILITY ---
  switch (occasion) {
    case 'Office':
      if (
        OFFICE_TOP_IDS.includes(top.id) &&
        OFFICE_BOTTOM_IDS.includes(bottom.id) &&
        ['black', 'brown', 'beige', 'navy'].includes(shoes.id) &&
        !hasSaturateFriction
      ) {
        baseScore += 8;
        occasionFit = 'Perfect';
        occasionComment = 'Superbly calibrated for corporate and professional environments—commanding, poised, and universally respected.';
      } else if (
        ['orange', 'yellow', 'pink', 'red'].includes(top.id) ||
        ['orange', 'yellow', 'red', 'pink'].includes(bottom.id) ||
        shoes.id === 'white' ||
        VIBRANT_IDS.includes(shoes.id) ||
        hasSaturateFriction
      ) {
        baseScore -= 12;
        occasionFit = 'Not Recommended';
        occasionComment = 'Bright hues or casual white/vibrant footwear undermine traditional corporate polish for an office setting.';
      } else {
        baseScore += 2;
        occasionFit = 'Suitable';
        occasionComment = 'Appropriate for smart business-casual workplaces when styled with structured tailoring.';
      }
      break;

    case 'Wedding':
      if (shoes.id === 'white' || VIBRANT_IDS.includes(shoes.id)) {
        baseScore -= shoes.id === 'white' ? 2 : 6;
        occasionFit = 'Fair';
        occasionComment = 'Casual sneakers or overly bright shoes feel underdressed for weddings. Switch to dress loafers, juttis, heels, or oxfords.';
      } else if (hasSaturateFriction) {
        baseScore -= 8;
        occasionFit = 'Not Recommended';
        occasionComment = 'Clashing high-saturation colors distract from celebratory elegance. Anchor with cream, maroon, navy, or emerald.';
      } else if (
        (WEDDING_TOP_IDS.includes(top.id) || style === 'Traditional') &&
        shoes.id !== 'white'
      ) {
        baseScore += 7;
        occasionFit = 'Perfect';
        occasionComment = 'Rich and ceremonial. Possesses the regal dignity and celebration-ready poise expected at weddings.';
      } else {
        baseScore += 2;
        occasionFit = 'Suitable';
        occasionComment = 'Wearable for celebrations; elevate with metallic jewelry, silk pocket square, or structured blazer.';
      }
      break;

    case 'Party':
      if (hasSaturateFriction) {
        baseScore -= 7;
        occasionFit = 'Fair';
        occasionComment = 'Too many competing brights even for evening wear; ground one piece with jet black or charcoal.';
      } else if (['black', 'maroon', 'navy', 'red', 'purple', 'green'].includes(top.id) || bottom.id === 'black') {
        baseScore += 7;
        occasionFit = 'Perfect';
        occasionComment = 'Chic, evening-ready aesthetic that catches ambient lighting with effortless confidence.';
      } else {
        baseScore += 3;
        occasionFit = 'Suitable';
        occasionComment = 'Lively and approachable for social gatherings; sharpen with evening accessories.';
      }
      break;

    case 'Date':
      if (hasSaturateFriction) {
        baseScore -= 6;
        occasionFit = 'Fair';
        occasionComment = 'Competing loud colors can feel distracting; swap one piece for cream, navy, or black.';
      } else if (['navy', 'white', 'black', 'cream', 'olive', 'maroon', 'pink', 'beige'].includes(top.id)) {
        baseScore += 7;
        occasionFit = 'Perfect';
        occasionComment = 'Inviting, flattering, and effortlessly confident without looking over-styled.';
      } else {
        baseScore += 3;
        occasionFit = 'Suitable';
        occasionComment = 'Expressive and comfortable for dinner or evening plans.';
      }
      break;

    case 'Casual':
    case 'College':
    case 'Travel':
    default:
      if (hasSaturateFriction) {
        baseScore -= 5;
        occasionFit = 'Fair';
        occasionComment = 'Even in relaxed settings, strong color clashes benefit from swapping one bright piece for denim, white, or beige.';
      } else {
        baseScore += 5;
        occasionFit = 'Perfect';
        occasionComment = 'Ideal everyday balance—relaxed yet clearly put together with conscious intent.';
      }
      break;
  }

  // --- 5. STYLE SUITABILITY ---
  if (style === 'Formal') {
    if (shoes.id === 'white' || VIBRANT_IDS.includes(shoes.id)) {
      baseScore -= shoes.id === 'white' ? 2 : 6;
    } else if (
      ['white', 'cream', 'navy', 'black', 'grey', 'maroon', 'beige', 'blue'].includes(top.id) &&
      ['navy', 'black', 'grey', 'beige', 'brown', 'cream'].includes(bottom.id) &&
      !hasSaturateFriction
    ) {
      baseScore += 6;
    } else if (['orange', 'yellow', 'pink', 'red'].includes(top.id) || ['orange', 'yellow', 'red'].includes(bottom.id)) {
      baseScore -= 9;
    }
  } else if (style === 'Minimal') {
    if ((isTopNeutral || top.id === 'navy' || top.id === 'olive') && (isBottomNeutral || bottom.id === 'navy' || bottom.id === 'olive')) {
      baseScore += 6;
    } else if (['orange', 'yellow', 'red', 'pink', 'purple'].includes(top.id) || ['orange', 'yellow', 'red', 'pink', 'purple'].includes(bottom.id)) {
      baseScore -= 8;
    }
  } else if (style === 'Traditional') {
    if (!hasSaturateFriction && ['cream', 'beige', 'maroon', 'navy', 'olive', 'yellow', 'green', 'red', 'pink', 'white'].includes(top.id)) {
      baseScore += 6;
    } else if (top.id === 'grey' && bottom.id === 'grey') {
      baseScore -= 5;
    }
  } else if (style === 'Streetwear') {
    if (!hasSaturateFriction && (top.id === 'black' || top.id === 'white' || bottom.id === 'black' || bottom.id === 'grey' || shoes.id === 'white')) {
      baseScore += 6;
    }
  } else if (style === 'Smart Casual') {
    if (!hasSaturateFriction && (['navy', 'white', 'olive', 'cream', 'blue', 'beige'].includes(top.id) || ['navy', 'beige', 'olive', 'grey', 'black'].includes(bottom.id))) {
      baseScore += 6;
    } else if (hasSaturateFriction) {
      baseScore -= 6;
    }
  }

  // Clamp score meaningfully across 24..98
  const finalScore = Math.min(98, Math.max(24, Math.round(baseScore)));

  // Rating & Label
  let rating: MatchResult['rating'] = 'GOOD';
  let ratingLabel = 'Stylish & Well-Balanced';
  let ratingColor = Colors.scoreGood;

  if (finalScore >= 88) {
    rating = 'EXCELLENT';
    ratingLabel = 'Flawless Sartorial Harmony';
    ratingColor = Colors.scoreExcellent;
  } else if (finalScore >= 75) {
    rating = 'GOOD';
    ratingLabel = 'Stylish & Well-Balanced';
    ratingColor = Colors.scoreGood;
  } else if (finalScore >= 60) {
    rating = 'AVERAGE';
    ratingLabel = 'Wearable with Minor Adjustments';
    ratingColor = Colors.scoreAverage;
  } else {
    rating = 'POOR';
    ratingLabel = 'Color Conflict / Clashing';
    ratingColor = Colors.scorePoor;
  }

  // Indefinite article grammar helper ("a" vs "an")
  const article = /^[aeiou]/i.test(ratingLabel.trim()) ? 'an' : 'a';
  const explanation = `${top.name} on ${bottom.name} grounded by ${shoes.name} footwear creates ${article} ${ratingLabel.toLowerCase()} expression. ${topBottomSynergyText} ${shoeSynergyText}`;

  // Accessories recommendations
  const accessoryRecommendations: string[] = [];
  if (bottom.id === 'navy' || bottom.id === 'blue' || bottom.id === 'olive') {
    accessoryRecommendations.push('Cognac Italian leather belt with brushed brass buckle');
    accessoryRecommendations.push('Subtle tan leather strap chronograph watch');
  } else if (bottom.id === 'black' || bottom.id === 'grey') {
    accessoryRecommendations.push('Polished silver link bracelet or matte black minimalist timepiece');
    accessoryRecommendations.push('Full-grain black leather belt with nickel hardware');
  } else {
    accessoryRecommendations.push('Woven braided belt in neutral tan and beige cords');
    accessoryRecommendations.push('Tortoiseshell acetate sunglasses');
  }

  if (style === 'Formal' || occasion === 'Office') {
    accessoryRecommendations.push('Silk twill pocket square with subtle micro-houndstooth border');
  } else if (occasion === 'Wedding') {
    accessoryRecommendations.push('Antique gold-plated lapel pin or embroidered raw silk stole');
  } else {
    accessoryRecommendations.push('Structured minimalist canvas & leather tote or weekender bag');
  }

  // Better alternatives
  const betterAlternatives: BetterAlternative[] = [];

  if (!isBottomNeutral || hasSaturateFriction) {
    const suggestedBottom = top.id === 'beige' ? 'navy' : 'beige';
    const suggestedShoes = occasion === 'Office' || style === 'Formal' ? 'black' : shoes.id === 'black' && top.id !== 'black' ? 'brown' : 'brown';
    betterAlternatives.push({
      title: 'Neutral Baseline Upgrade',
      description: `Switch the pants to ${getColorById(suggestedBottom).name} to let your ${top.name} piece shine with refined balance.`,
      topColor: top.id,
      bottomColor: suggestedBottom,
      shoesColor: suggestedShoes,
      accessoryColor: suggestedShoes,
      expectedScore: 90,
    });
  } else {
    const suggestedTop = bottom.id === 'navy' ? 'white' : 'navy';
    const suggestedShoes = bottom.id === 'navy' || bottom.id === 'beige' ? 'brown' : 'black';
    betterAlternatives.push({
      title: 'Rich Tonal Contrast',
      description: `Pair with a ${getColorById(suggestedTop).name} top over your ${bottom.name} pants for crisp tailoring flair.`,
      topColor: suggestedTop,
      bottomColor: bottom.id,
      shoesColor: suggestedShoes,
      accessoryColor: suggestedShoes,
      expectedScore: 93,
    });
  }

  const alt2Shoes = occasion === 'Office' || style === 'Formal' ? 'brown' : 'brown';
  betterAlternatives.push({
    title: 'Curated Monochromatic Minimalist',
    description: 'Opt for a layered tonal spectrum with Cream, Beige, and warm Brown leather anchors.',
    topColor: 'cream',
    bottomColor: 'beige',
    shoesColor: alt2Shoes,
    accessoryColor: 'brown',
    expectedScore: 92,
  });

  return {
    score: finalScore,
    rating,
    ratingLabel,
    ratingColor,
    harmonyType,
    explanation,
    itemFeedback: {
      topAndBottom: topBottomSynergyText,
      shoeAnchor: shoeSynergyText,
      accessoryTouch: accessoryText,
    },
    occasionSuitability: {
      fit: occasionFit,
      comment: occasionComment,
    },
    accessoryRecommendations,
    betterAlternatives,
  };
}
