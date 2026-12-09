/** Static catalog data used by forms and filters. "Other" is always last. */
export const CATEGORIES = [
  'Tools',
  'Electronics',
  'Books',
  'Sports',
  'Kitchen',
  'Furniture',
  'Clothing',
  'Tutoring',
  'Repairs',
  'Transport',
  'Other',
] as const;
export type Category = (typeof CATEGORIES)[number];

export const MODES = [
  { key: 'lend', label: 'Lend (free)' },
  { key: 'rent', label: 'Rent' },
  { key: 'give', label: 'Give away' },
  { key: 'service', label: 'Service' },
] as const;
export type ListingMode = (typeof MODES)[number]['key'];

export const modeLabel = (m: ListingMode) => MODES.find((x) => x.key === m)?.label ?? m;

export const CATEGORY_ICONS: Record<Category, string> = {
  Tools: 'hammer-outline',
  Electronics: 'hardware-chip-outline',
  Books: 'book-outline',
  Sports: 'football-outline',
  Kitchen: 'restaurant-outline',
  Furniture: 'bed-outline',
  Clothing: 'shirt-outline',
  Tutoring: 'school-outline',
  Repairs: 'construct-outline',
  Transport: 'bicycle-outline',
  Other: 'ellipsis-horizontal-circle-outline',
};
