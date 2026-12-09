import type { Category, ListingMode } from '@/constants/catalog';

/** Firestore document shapes. The TypeScript types are the schema (Firestore has none). */

export interface GeoPoint {
  latitude: number;
  longitude: number;
  label: string; // human readable, e.g. "Jounieh, Lebanon"
}

export interface UserProfile {
  id: string;
  name: string;
  phone: string; // international format, used for WhatsApp
  city: string;
  createdAt: number;
}

export type ListingStatus = 'available' | 'reserved';

export interface Listing {
  id: string;
  ownerId: string;
  // Denormalised owner fields (copied to save a read per card, Lecture 7 "thinking in documents")
  ownerName: string;
  ownerPhone: string;
  title: string;
  titleLower: string;
  description: string;
  category: Category;
  mode: ListingMode;
  price: number; // 0 for free; per day for rentals
  photos: string[]; // compressed JPEG data URIs (max 3, ~60 KB each)
  location: GeoPoint | null;
  status: ListingStatus;
  createdAt: number;
}

export type NewListing = Omit<
  Listing,
  'id' | 'ownerId' | 'ownerName' | 'ownerPhone' | 'titleLower' | 'status' | 'createdAt'
>;

export type RequestStatus = 'pending' | 'accepted' | 'declined' | 'completed' | 'cancelled';

export interface ExchangeRequest {
  id: string;
  listingId: string;
  listingTitle: string;
  ownerId: string;
  ownerName: string;
  requesterId: string;
  requesterName: string;
  participants: string[];
  message: string;
  status: RequestStatus;
  reviewedBy: string[];
  createdAt: number;
  updatedAt: number;
  pendingWrite?: boolean; // true until the server confirms (latency compensation)
}

export interface Review {
  id: string;
  requestId: string;
  listingId: string;
  listingTitle: string;
  fromId: string;
  fromName: string;
  toId: string;
  rating: number; // 1..5
  comment: string;
  createdAt: number;
}
