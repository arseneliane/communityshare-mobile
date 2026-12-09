/**
 * Repository interfaces (Lecture 7 §5 "keep Firebase out of your widgets").
 * Screens depend only on these interfaces. The Firestore implementation lives in
 * firestore-repositories.ts and could be swapped for a REST or fake in-memory one.
 */
import type { Category } from '@/constants/catalog';
import type {
  ExchangeRequest,
  Listing,
  NewListing,
  RequestStatus,
  Review,
  UserProfile,
} from './models';

export type Unsubscribe = () => void;

export interface ListingQuery {
  category?: Category | null;
  ownerId?: string;
  max?: number;
}

export interface ListingRepository {
  watchListings(q: ListingQuery, cb: (items: Listing[], fromCache: boolean) => void, onError: (e: unknown) => void): Unsubscribe;
  watchListing(id: string, cb: (item: Listing | null) => void): Unsubscribe;
  create(owner: UserProfile, data: NewListing): Promise<string>;
  update(id: string, data: Partial<NewListing> & { status?: Listing['status'] }): Promise<void>;
  remove(id: string): Promise<void>;
}

export interface RequestRepository {
  watchMine(uid: string, cb: (items: ExchangeRequest[]) => void, onError: (e: unknown) => void): Unsubscribe;
  get(id: string): Promise<ExchangeRequest | null>;
  create(listing: Listing, requester: UserProfile, message: string): Promise<string>;
  setStatus(req: ExchangeRequest, status: RequestStatus): Promise<void>;
}

export interface ReviewRepository {
  watchForUser(uid: string, cb: (items: Review[]) => void): Unsubscribe;
  create(req: ExchangeRequest, from: UserProfile, rating: number, comment: string): Promise<void>;
}

export interface UserRepository {
  get(uid: string): Promise<UserProfile | null>;
  watch(uid: string, cb: (u: UserProfile | null) => void): Unsubscribe;
  save(profile: UserProfile): Promise<void>;
  updatePhone(uid: string, phone: string): Promise<void>;
  deleteAllData(uid: string): Promise<void>;
}
