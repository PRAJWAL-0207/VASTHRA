import AsyncStorage from '@react-native-async-storage/async-storage';
import { OutfitSuggestion, PersonalPhoto, UserProfile, WardrobeItem } from '../types';
import {
  canonicalImageUri,
  deleteImage,
  getImage,
  replaceImage,
  saveImage,
} from './imageStorage';

const STORAGE_KEYS = {
  USER_PROFILE: '@vasthra_user_profile',
  WARDROBE_ITEMS: '@vasthra_wardrobe_items',
  SAVED_OUTFITS: '@vasthra_saved_outfits',
  ONBOARDING_DONE: '@vasthra_onboarding_done',
};

// Default starter profile
export const DEFAULT_USER_PROFILE: UserProfile = {
  name: 'Style Enthusiast',
  gender: 'men',
  favoriteColors: ['navy', 'olive', 'cream', 'beige', 'black'],
  preferredStyles: ['Minimal', 'Smart Casual', 'Traditional'],
  onboardingCompleted: false,
  photos: [],
};

// Seed wardrobe pieces with high-res fashion garments for instant delight
export const INITIAL_WARDROBE_ITEMS: WardrobeItem[] = [
  {
    id: 'wardrobe-seed-1',
    name: 'Merino Wool Knit Polo',
    category: 'T-shirts',
    gender: 'men',
    color: 'Navy',
    colorHex: '#1B2A4A',
    secondaryColor: 'White',
    secondaryColorHex: '#FFFFFF',
    pattern: 'Solid',
    style: 'Smart Casual',
    occasion: 'Office',
    imageUri: 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=600&q=80',
    createdAt: Date.now() - 86400000 * 3,
    isFavorite: true,
  },
  {
    id: 'wardrobe-seed-2',
    name: 'Pleated Linen Trousers',
    category: 'Trousers',
    gender: 'men',
    color: 'Beige',
    colorHex: '#D7C4B7',
    pattern: 'Solid',
    style: 'Minimal',
    occasion: 'Casual',
    imageUri: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=600&q=80',
    createdAt: Date.now() - 86400000 * 2,
    isFavorite: true,
  },
  {
    id: 'wardrobe-seed-3',
    name: 'Italian Leather Penny Loafers',
    category: 'Shoes',
    gender: 'men',
    color: 'Brown',
    colorHex: '#5C3E2A',
    pattern: 'Textured',
    style: 'Smart Casual',
    occasion: 'Date',
    imageUri: 'https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&w=600&q=80',
    createdAt: Date.now() - 86400000,
    isFavorite: false,
  },
  {
    id: 'wardrobe-seed-4',
    name: 'Relaxed Camp-Collar Overshirt',
    category: 'Shirts',
    gender: 'men',
    color: 'Olive',
    colorHex: '#5B6846',
    pattern: 'Solid',
    style: 'Smart Casual',
    occasion: 'Travel',
    imageUri: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=600&q=80',
    createdAt: Date.now() - 86400000 * 4,
    isFavorite: true,
  },
  {
    id: 'wardrobe-seed-5',
    name: 'Raw Silk Festive Kurta',
    category: 'Kurtas',
    gender: 'men',
    color: 'Cream',
    colorHex: '#F5EFE6',
    secondaryColor: 'Maroon',
    secondaryColorHex: '#6B1D2F',
    pattern: 'Embroidered',
    style: 'Traditional',
    occasion: 'Wedding',
    imageUri: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=600&q=80',
    createdAt: Date.now() - 86400000 * 5,
    isFavorite: false,
  },
  {
    id: 'wardrobe-seed-6',
    name: 'Heavyweight Minimalist Tee',
    category: 'T-shirts',
    gender: 'unisex',
    color: 'White',
    colorHex: '#FFFFFF',
    pattern: 'Solid',
    style: 'Minimal',
    occasion: 'Casual',
    imageUri: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=600&q=80',
    createdAt: Date.now() - 86400000 * 6,
    isFavorite: true,
  },
];

// Seed initial saved outfits
export const INITIAL_SAVED_OUTFITS: OutfitSuggestion[] = [
  {
    id: 'saved-init-1',
    title: 'The Riviera Linen Masterpiece',
    subtitle: 'Warm earth & maritime dialogue',
    occasion: 'Date',
    style: 'Smart Casual',
    gender: 'men',
    compatibilityScore: 98,
    harmonyTitle: 'Neutral Earth Harmony',
    description: 'Crisp white camp-collar linen shirt draped effortlessly over tailored beige chinos, grounded by chocolate suede penny loafers.',
    pieces: [
      { type: 'Top', name: 'Camp-Collar Linen Shirt', colorName: 'White', colorHex: '#FFFFFF' },
      { type: 'Bottom', name: 'Pleated Chino Trousers', colorName: 'Beige', colorHex: '#D7C4B7' },
      { type: 'Shoes', name: 'Chocolate Suede Loafers', colorName: 'Brown', colorHex: '#5C3E2A' },
      { type: 'Accessory', name: 'Cognac Leather Watch', colorName: 'Brown', colorHex: '#5C3E2A' },
    ],
    shoesAdvice: 'Wear sockless with no-show liners. Ensure suede is brushed.',
    accessoriesAdvice: 'Warm tortoiseshell sunglasses and brushed gold timepiece.',
    stylingTips: [
      'Roll cuffs twice at the wrist.',
      'Slight relaxed ankle break on trousers.',
    ],
    imageUrl: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80',
    isSaved: true,
  },
  {
    id: 'saved-init-2',
    title: 'Nocturnal Metropolitan',
    subtitle: 'Sharp monochromatic silhouette',
    occasion: 'Party',
    style: 'Minimal',
    gender: 'unisex',
    compatibilityScore: 95,
    harmonyTitle: 'Monochromatic Sharp Contrast',
    description: 'Structured black wool knit paired with charcoal trousers and polished black derby shoes. Timeless and magnetic.',
    pieces: [
      { type: 'Top', name: 'Fine-Gauge Merino Knit', colorName: 'Black', colorHex: '#141414' },
      { type: 'Bottom', name: 'Charcoal Straight Trousers', colorName: 'Grey', colorHex: '#8E9196' },
      { type: 'Shoes', name: 'Polished Derby Brogues', colorName: 'Black', colorHex: '#141414' },
      { type: 'Accessory', name: 'Silver Industrial Ring', colorName: 'Grey', colorHex: '#8E9196' },
    ],
    shoesAdvice: 'High shine calfskin or box leather derbies.',
    accessoriesAdvice: 'Understated silver jewelry and a slim black leather cardholder.',
    stylingTips: ['Keep silhouette clean with zero cuff pooling over the shoes.'],
    imageUrl: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80',
    isSaved: true,
  },
];

// Helper to resolve an item's image URL for rendering.
// Awaiting matters on web, where uploaded photos are loaded from IndexedDB.
async function resolveItemImages<T extends { imageUri: string }>(item: T): Promise<T> {
  return {
    ...item,
    imageUri: await getImage(item.imageUri),
  };
}

async function writeWardrobeItems(items: WardrobeItem[]): Promise<void> {
  const stored = items.map((i) => ({ ...i, imageUri: canonicalImageUri(i.imageUri) }));
  await AsyncStorage.setItem(STORAGE_KEYS.WARDROBE_ITEMS, JSON.stringify(stored));
}

async function writeSavedOutfits(outfits: OutfitSuggestion[]): Promise<void> {
  const stored = outfits.map((o) => ({
    ...o,
    imageUrl: canonicalImageUri(o.imageUrl),
    pieces: o.pieces.map((p) => ({
      ...p,
      imageUri: p.imageUri ? canonicalImageUri(p.imageUri) : undefined,
    })),
  }));
  await AsyncStorage.setItem(STORAGE_KEYS.SAVED_OUTFITS, JSON.stringify(stored));
}

// Saved outfits show wardrobe photos, so those files must outlive the garment
async function isUsedBySavedOutfit(uri: string): Promise<boolean> {
  const target = canonicalImageUri(uri);
  const outfits = await getSavedOutfits();
  return outfits.some((o) =>
    [o.imageUrl, ...o.pieces.map((p) => p.imageUri)].some(
      (u) => !!u && canonicalImageUri(u) === target
    )
  );
}

// ============================================================================
// PROFILE STORAGE OPERATIONS
// ============================================================================
export async function getUserProfile(): Promise<UserProfile> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.USER_PROFILE);
    if (!raw) return DEFAULT_USER_PROFILE;
    const parsed = JSON.parse(raw);
    const resolvedPhotos = await Promise.all(
      (parsed.photos || []).map(async (p: PersonalPhoto) => ({
        ...p,
        uri: await getImage(p.uri),
      }))
    );

    return {
      ...DEFAULT_USER_PROFILE,
      ...parsed,
      photos: resolvedPhotos,
      avatarUrl: parsed.avatarUrl ? await getImage(parsed.avatarUrl) : undefined,
    };
  } catch {
    return DEFAULT_USER_PROFILE;
  }
}

export async function saveUserProfile(profile: UserProfile): Promise<void> {
  const stored: UserProfile = {
    ...profile,
    avatarUrl: profile.avatarUrl ? canonicalImageUri(profile.avatarUrl) : undefined,
    photos: (profile.photos || []).map((p) => ({ ...p, uri: canonicalImageUri(p.uri) })),
  };
  await AsyncStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(stored));
}

// ============================================================================
// PERSONAL STYLE PHOTO VAULT OPERATIONS
// ============================================================================
export async function addPersonalPhoto(photo: Omit<PersonalPhoto, 'id' | 'createdAt'>): Promise<PersonalPhoto> {
  const profile = await getUserProfile();
  const canonicalUri = await saveImage(photo.uri, `user_${photo.type}`);

  const isFirstPhoto = !profile.photos || profile.photos.length === 0;
  const isPrimary = photo.isPrimary ?? isFirstPhoto;

  const newPhoto: PersonalPhoto = {
    ...photo,
    id: `photo-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    uri: canonicalUri,
    isPrimary,
    createdAt: Date.now(),
  };

  const existingPhotos = (profile.photos || []).map((p) =>
    isPrimary ? { ...p, isPrimary: false } : p
  );

  const updatedPhotos = [newPhoto, ...existingPhotos];
  const updatedProfile: UserProfile = {
    ...profile,
    photos: updatedPhotos,
    avatarUrl: isPrimary ? canonicalUri : profile.avatarUrl,
  };

  await saveUserProfile(updatedProfile);

  return {
    ...newPhoto,
    uri: await getImage(canonicalUri),
  };
}

export async function deletePersonalPhoto(photoId: string): Promise<void> {
  const profile = await getUserProfile();
  const target = (profile.photos || []).find((p) => p.id === photoId);
  if (target) {
    await deleteImage(target.uri);
  }

  const updatedPhotos = (profile.photos || []).filter((p) => p.id !== photoId);
  let newAvatarUrl = profile.avatarUrl;

  if (target?.isPrimary && updatedPhotos.length > 0) {
    updatedPhotos[0].isPrimary = true;
    newAvatarUrl = updatedPhotos[0].uri;
  } else if (updatedPhotos.length === 0) {
    newAvatarUrl = undefined;
  }

  const updatedProfile: UserProfile = {
    ...profile,
    photos: updatedPhotos,
    avatarUrl: newAvatarUrl,
  };

  await saveUserProfile(updatedProfile);
}

export async function setPrimaryPersonalPhoto(photoId: string): Promise<void> {
  const profile = await getUserProfile();
  let primaryUri: string | undefined = undefined;

  const updatedPhotos = (profile.photos || []).map((p) => {
    if (p.id === photoId) {
      primaryUri = p.uri;
      return { ...p, isPrimary: true };
    }
    return { ...p, isPrimary: false };
  });

  const updatedProfile: UserProfile = {
    ...profile,
    photos: updatedPhotos,
    avatarUrl: primaryUri || profile.avatarUrl,
  };

  await saveUserProfile(updatedProfile);
}

export async function replacePersonalPhoto(photoId: string, newSourceUri: string): Promise<PersonalPhoto | null> {
  const profile = await getUserProfile();
  const currentPhoto = (profile.photos || []).find((p) => p.id === photoId);
  if (!currentPhoto) return null;

  const newCanonicalUri = await replaceImage(currentPhoto.uri, newSourceUri, `user_${currentPhoto.type}`);

  const updatedPhotos = (profile.photos || []).map((p) => {
    if (p.id === photoId) {
      return { ...p, uri: newCanonicalUri };
    }
    return p;
  });

  const updatedProfile: UserProfile = {
    ...profile,
    photos: updatedPhotos,
    avatarUrl: currentPhoto.isPrimary ? newCanonicalUri : profile.avatarUrl,
  };

  await saveUserProfile(updatedProfile);
  return { ...currentPhoto, uri: await getImage(newCanonicalUri) };
}

// ============================================================================
// DIGITAL WARDROBE STORAGE OPERATIONS
// ============================================================================
export async function getWardrobeItems(): Promise<WardrobeItem[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.WARDROBE_ITEMS);
    if (!raw) {
      await AsyncStorage.setItem(STORAGE_KEYS.WARDROBE_ITEMS, JSON.stringify(INITIAL_WARDROBE_ITEMS));
      return Promise.all(INITIAL_WARDROBE_ITEMS.map(resolveItemImages));
    }
    const parsed: WardrobeItem[] = JSON.parse(raw);
    return await Promise.all(parsed.map(resolveItemImages));
  } catch {
    return Promise.all(INITIAL_WARDROBE_ITEMS.map(resolveItemImages));
  }
}

export async function addWardrobeItem(item: Omit<WardrobeItem, 'id' | 'createdAt'>): Promise<WardrobeItem> {
  const current = await getWardrobeItems();
  const canonicalUri = await saveImage(item.imageUri, 'garment');

  const newItem: WardrobeItem = {
    ...item,
    imageUri: canonicalUri,
    id: `wardrobe-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    createdAt: Date.now(),
  };

  await writeWardrobeItems([newItem, ...current]);

  return resolveItemImages(newItem);
}

export async function updateWardrobeItem(item: WardrobeItem): Promise<WardrobeItem> {
  const current = await getWardrobeItems();
  const existing = current.find((i) => i.id === item.id);

  let finalCanonicalUri = canonicalImageUri(item.imageUri);
  if (existing && canonicalImageUri(existing.imageUri) !== finalCanonicalUri) {
    finalCanonicalUri = (await isUsedBySavedOutfit(existing.imageUri))
      ? await saveImage(item.imageUri, 'garment')
      : await replaceImage(existing.imageUri, item.imageUri, 'garment');
  }

  const updatedItem: WardrobeItem = { ...item, imageUri: finalCanonicalUri };
  const updated = current.map((i) => (i.id === item.id ? updatedItem : i));
  await writeWardrobeItems(updated);

  return resolveItemImages(updatedItem);
}

export async function deleteWardrobeItem(id: string): Promise<void> {
  const current = await getWardrobeItems();
  const target = current.find((i) => i.id === id);
  await writeWardrobeItems(current.filter((i) => i.id !== id));
  if (target && !(await isUsedBySavedOutfit(target.imageUri))) {
    await deleteImage(target.imageUri);
  }
}

// ============================================================================
// SAVED OUTFITS STORAGE OPERATIONS
// ============================================================================
export async function getSavedOutfits(): Promise<OutfitSuggestion[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.SAVED_OUTFITS);
    if (!raw) {
      await AsyncStorage.setItem(STORAGE_KEYS.SAVED_OUTFITS, JSON.stringify(INITIAL_SAVED_OUTFITS));
      return INITIAL_SAVED_OUTFITS;
    }
    const parsed: OutfitSuggestion[] = JSON.parse(raw);
    return await Promise.all(
      parsed.map(async (outfit) => ({
        ...outfit,
        imageUrl: await getImage(outfit.imageUrl),
        pieces: await Promise.all(
          outfit.pieces.map(async (p) => ({
            ...p,
            imageUri: p.imageUri ? await getImage(p.imageUri) : undefined,
          }))
        ),
      }))
    );
  } catch {
    return INITIAL_SAVED_OUTFITS;
  }
}

export async function saveOutfit(outfit: OutfitSuggestion): Promise<void> {
  const current = await getSavedOutfits();
  if (current.some((o) => o.id === outfit.id)) return;
  await writeSavedOutfits([{ ...outfit, isSaved: true }, ...current]);
}

export async function removeSavedOutfit(id: string): Promise<void> {
  const current = await getSavedOutfits();
  await writeSavedOutfits(current.filter((o) => o.id !== id));
}

export async function isOutfitSaved(id: string): Promise<boolean> {
  const current = await getSavedOutfits();
  return current.some((o) => o.id === id);
}
