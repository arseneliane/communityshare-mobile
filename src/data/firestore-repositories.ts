/**
 * Cloud Firestore implementation of the repositories (Lecture 7 §4).
 *
 * Collections
 *   users/{uid}                  profile (name, phone, city)
 *   listings/{listingId}         items and services, owner fields denormalised
 *   requests/{requestId}         exchange requests between two participants
 *   reviews/{requestId_fromUid}  one review per participant per exchange
 *
 * Everything is read with onSnapshot() so screens update in real time, and
 * timestamps use serverTimestamp() (never trust the phone clock).
 */
import {
  addDoc,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
  type DocumentSnapshot,
  type QueryConstraint,
} from 'firebase/firestore';

import { db } from './firebase';
import type { ExchangeRequest, Listing, Review, UserProfile } from './models';
import type {
  ListingRepository,
  RequestRepository,
  ReviewRepository,
  UserRepository,
} from './repositories';

const millis = (v: unknown): number =>
  v instanceof Timestamp ? v.toMillis() : typeof v === 'number' ? v : Date.now();

function fromDoc<T>(snap: DocumentSnapshot<DocumentData>): T {
  const data = snap.data({ serverTimestamps: 'estimate' }) ?? {};
  const out: DocumentData = { id: snap.id, ...data };
  for (const k of ['createdAt', 'updatedAt']) if (k in out) out[k] = millis(out[k]);
  return out as T;
}

/* ---------------------------------------------------------------- listings */

export const listingRepository: ListingRepository = {
  watchListings({ category, ownerId, max = 60 }, cb, onError) {
    // Filtering happens on the server: we only pay for the documents we show.
    const constraints: QueryConstraint[] = [];
    if (ownerId) constraints.push(where('ownerId', '==', ownerId));
    if (category) constraints.push(where('category', '==', category));
    constraints.push(orderBy('createdAt', 'desc'), limit(max));
    return onSnapshot(
      query(collection(db, 'listings'), ...constraints),
      { includeMetadataChanges: true },
      (snap) => cb(snap.docs.map((d) => fromDoc<Listing>(d)), snap.metadata.fromCache),
      onError,
    );
  },

  watchListing(id, cb) {
    return onSnapshot(
      doc(db, 'listings', id),
      (snap) => cb(snap.exists() ? fromDoc<Listing>(snap) : null),
      () => cb(null),
    );
  },

  async create(owner, data) {
    const ref = await addDoc(collection(db, 'listings'), {
      ...data,
      title: data.title.trim(),
      titleLower: data.title.trim().toLowerCase(),
      ownerId: owner.id,
      ownerName: owner.name,
      ownerPhone: owner.phone,
      status: 'available',
      createdAt: serverTimestamp(),
    });
    return ref.id;
  },

  async update(id, data) {
    const patch: DocumentData = { ...data };
    if (data.title) {
      patch.title = data.title.trim();
      patch.titleLower = data.title.trim().toLowerCase();
    }
    await updateDoc(doc(db, 'listings', id), patch);
  },

  async remove(id) {
    await deleteDoc(doc(db, 'listings', id));
  },
};

/* ---------------------------------------------------------------- requests */

export const requestRepository: RequestRepository = {
  watchMine(uid, cb, onError) {
    const q = query(
      collection(db, 'requests'),
      where('participants', 'array-contains', uid),
      orderBy('updatedAt', 'desc'),
      limit(100),
    );
    return onSnapshot(
      q,
      { includeMetadataChanges: true },
      (snap) =>
        cb(
          snap.docs.map((d) => ({
            ...fromDoc<ExchangeRequest>(d),
            pendingWrite: d.metadata.hasPendingWrites,
          })),
        ),
      onError,
    );
  },

  async get(id) {
    const snap = await getDoc(doc(db, 'requests', id));
    return snap.exists() ? fromDoc<ExchangeRequest>(snap) : null;
  },

  async create(listing, requester, message) {
    const ref = await addDoc(collection(db, 'requests'), {
      listingId: listing.id,
      listingTitle: listing.title,
      ownerId: listing.ownerId,
      ownerName: listing.ownerName,
      requesterId: requester.id,
      requesterName: requester.name,
      participants: [listing.ownerId, requester.id],
      message: message.trim(),
      status: 'pending',
      reviewedBy: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  },

  async setStatus(req, status) {
    // A batch keeps the request and the listing consistent: both writes succeed or neither does.
    const batch = writeBatch(db);
    batch.update(doc(db, 'requests', req.id), { status, updatedAt: serverTimestamp() });
    if (status === 'accepted') batch.update(doc(db, 'listings', req.listingId), { status: 'reserved' });
    if (status === 'completed') batch.update(doc(db, 'listings', req.listingId), { status: 'available' });
    await batch.commit();
  },
};

/* ----------------------------------------------------------------- reviews */

export const reviewRepository: ReviewRepository = {
  watchForUser(uid, cb) {
    const q = query(
      collection(db, 'reviews'),
      where('toId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(50),
    );
    return onSnapshot(
      q,
      (snap) => cb(snap.docs.map((d) => fromDoc<Review>(d))),
      () => cb([]),
    );
  },

  async create(req, from, rating, comment) {
    const toId = req.ownerId === from.id ? req.requesterId : req.ownerId;
    const batch = writeBatch(db);
    // Deterministic id => one review per participant per exchange (enforced by rules too).
    batch.set(doc(db, 'reviews', `${req.id}_${from.id}`), {
      requestId: req.id,
      listingId: req.listingId,
      listingTitle: req.listingTitle,
      fromId: from.id,
      fromName: from.name,
      toId,
      rating,
      comment: comment.trim(),
      createdAt: serverTimestamp(),
    });
    batch.update(doc(db, 'requests', req.id), { reviewedBy: arrayUnion(from.id) });
    await batch.commit();
  },
};

/* ------------------------------------------------------------------- users */

export const userRepository: UserRepository = {
  async get(uid) {
    const snap = await getDoc(doc(db, 'users', uid));
    return snap.exists() ? fromDoc<UserProfile>(snap) : null;
  },

  watch(uid, cb) {
    return onSnapshot(
      doc(db, 'users', uid),
      (snap) => cb(snap.exists() ? fromDoc<UserProfile>(snap) : null),
      () => cb(null),
    );
  },

  async save(profile) {
    const { id, ...rest } = profile;
    await setDoc(doc(db, 'users', id), { ...rest, createdAt: serverTimestamp() }, { merge: true });
  },

  async updatePhone(uid, phone) {
    // The phone number is copied into every listing (denormalised), so every copy must change.
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', uid), { phone });
    const mine = await getDocs(query(collection(db, 'listings'), where('ownerId', '==', uid)));
    mine.forEach((d) => batch.update(d.ref, { ownerPhone: phone }));
    await batch.commit();
  },

  async deleteAllData(uid) {
    const batch = writeBatch(db);
    const mine = await getDocs(query(collection(db, 'listings'), where('ownerId', '==', uid)));
    mine.forEach((d) => batch.delete(d.ref));
    batch.delete(doc(db, 'users', uid));
    await batch.commit();
  },
};
