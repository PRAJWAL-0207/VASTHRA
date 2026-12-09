import { generateOutfitsDetailed } from '../outfitGenerator';
import { INITIAL_WARDROBE_ITEMS } from '../storage';
import { WardrobeItem } from '../../types';

function assertOk(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

function assertEqual<T>(actual: T, expected: T, message?: string): void {
  if (actual !== expected) {
    throw new Error(
      `Assertion failed${message ? ` (${message})` : ''}: expected ${String(expected)}, received ${String(actual)}`
    );
  }
}

function runGeneratorTests(): void {
  // 1. Women + Wedding + Traditional on starter menswear wardrobe returns 0 wardrobe matches & honest reason + Women Wedding inspiration
  const resWomenWedding = generateOutfitsDetailed({
    gender: 'women',
    occasion: 'Wedding',
    style: 'Traditional',
    availableColors: ['maroon', 'cream'],
    wardrobeItems: INITIAL_WARDROBE_ITEMS,
  });

  assertEqual(
    resWomenWedding.wardrobeMatchCount,
    0,
    'Starter menswear items must NOT match Women + Wedding'
  );
  assertOk(
    Boolean(resWomenWedding.noWardrobeMatchReason && resWomenWedding.noWardrobeMatchReason.length > 0),
    'Should explain why nothing in wardrobe matched'
  );
  const returnedWardrobeCards = resWomenWedding.outfits.filter((o) => o.isFromWardrobe);
  assertEqual(returnedWardrobeCards.length, 0, 'Must not return men casual pieces / penny loafers');
  assertOk(resWomenWedding.outfits.length >= 2, 'Should still return suitable inspiration looks');
  assertOk(
    resWomenWedding.outfits.every((o) => o.gender === 'women' && o.occasion === 'Wedding'),
    'Inspiration looks should match Women + Wedding'
  );
  console.log('PASS: Women + Wedding excludes menswear/casual seed items and shows explanation + inspiration');

  // 2. Women with matching Women Wedding Traditional saree in maroon returns wardrobe suggestion with honest tags
  const womenWardrobe: WardrobeItem[] = [
    ...INITIAL_WARDROBE_ITEMS,
    {
      id: 'w-saree-1',
      name: 'Kanjeevaram Bridal Saree',
      category: 'Sarees',
      gender: 'women',
      color: 'Maroon',
      colorHex: '#6B1D2F',
      secondaryColor: 'Cream',
      secondaryColorHex: '#F5EFE6',
      pattern: 'Embroidered',
      style: 'Traditional',
      occasion: 'Wedding',
      imageUri: 'vasthra-img://test-saree.jpg',
      createdAt: 1000,
    },
  ];

  const resMatch = generateOutfitsDetailed({
    gender: 'women',
    occasion: 'Wedding',
    style: 'Traditional',
    availableColors: ['maroon'],
    wardrobeItems: womenWardrobe,
  });
  const matchedWardrobeOutfits = resMatch.outfits.filter((o) => o.isFromWardrobe);
  assertEqual(matchedWardrobeOutfits.length, 1, 'Should match the matching Women Wedding Saree');
  assertEqual(matchedWardrobeOutfits[0].gender, 'women');
  assertEqual(matchedWardrobeOutfits[0].occasion, 'Wedding');
  assertEqual(matchedWardrobeOutfits[0].style, 'Traditional');
  assertOk(
    !matchedWardrobeOutfits[0].pieces.some((p) => p.name.includes('Penny Loafers')),
    'Must not attach men Date penny loafers to Women Wedding saree'
  );
  console.log('PASS: Women + Wedding matches actual Women Wedding Traditional garments cleanly');

  // 3. Color filter mismatch returns 0 wardrobe matches even when gender/occasion/style match
  const resWrongColor = generateOutfitsDetailed({
    gender: 'women',
    occasion: 'Wedding',
    style: 'Traditional',
    availableColors: ['orange'],
    wardrobeItems: womenWardrobe,
  });
  assertEqual(resWrongColor.wardrobeMatchCount, 0, 'Orange filter must exclude Maroon/Cream saree');
  console.log('PASS: Preferred color filter excludes non-matching wardrobe items');
}

runGeneratorTests();
