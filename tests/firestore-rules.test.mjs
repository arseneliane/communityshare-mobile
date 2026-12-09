/**
 * Security-rules tests (Lecture 7 §5 "Run the tests").
 * Runs against the local Firestore emulator:  npm run test:rules
 */
import { after, before, beforeEach, describe, test } from 'node:test';
import { readFileSync } from 'node:fs';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, updateDoc, deleteDoc, serverTimestamp, arrayUnion } from 'firebase/firestore';

let env;
const ALICE = 'alice';
const BOB = 'bob';
const EVE = 'eve';

const listing = (owner, extra = {}) => ({
  ownerId: owner,
  ownerName: owner,
  ownerPhone: '+96171000000',
  title: 'Cordless drill',
  titleLower: 'cordless drill',
  description: 'Works great, two batteries.',
  category: 'Tools',
  mode: 'lend',
  price: 0,
  photos: [],
  location: null,
  status: 'available',
  createdAt: serverTimestamp(),
  ...extra,
});

const request = (extra = {}) => ({
  listingId: 'drill',
  listingTitle: 'Cordless drill',
  ownerId: ALICE,
  ownerName: 'Alice',
  requesterId: BOB,
  requesterName: 'Bob',
  participants: [ALICE, BOB],
  message: 'Can I borrow it Saturday?',
  status: 'pending',
  reviewedBy: [],
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
  ...extra,
});

const db = (uid) => (uid ? env.authenticatedContext(uid).firestore() : env.unauthenticatedContext().firestore());
const seed = (fn) => env.withSecurityRulesDisabled((ctx) => fn(ctx.firestore()));

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-communityshare',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  });
});
after(() => env.cleanup());
beforeEach(async () => {
  await env.clearFirestore();
  await seed((f) => setDoc(doc(f, 'listings/drill'), listing(ALICE)));
});

describe('listings', () => {
  test('signed-out visitors cannot read listings', async () => {
    await assertFails(getDoc(doc(db(null), 'listings/drill')));
  });
  test('members can read listings', async () => {
    await assertSucceeds(getDoc(doc(db(BOB), 'listings/drill')));
  });
  test('a member can create a listing they own', async () => {
    await assertSucceeds(setDoc(doc(db(BOB), 'listings/x'), listing(BOB)));
  });
  test('nobody can create a listing in someone else’s name', async () => {
    await assertFails(setDoc(doc(db(EVE), 'listings/x'), listing(ALICE)));
  });
  test('invalid data is rejected (bad category, negative price)', async () => {
    await assertFails(setDoc(doc(db(BOB), 'listings/x'), listing(BOB, { category: 'Weapons' })));
    await assertFails(setDoc(doc(db(BOB), 'listings/y'), listing(BOB, { price: -5 })));
  });
  test('only the owner can edit or delete', async () => {
    await assertFails(updateDoc(doc(db(EVE), 'listings/drill'), { title: 'Hacked', titleLower: 'hacked' }));
    await assertFails(deleteDoc(doc(db(EVE), 'listings/drill')));
    await assertSucceeds(updateDoc(doc(db(ALICE), 'listings/drill'), { title: 'Drill v2', titleLower: 'drill v2' }));
  });
  test('ownership cannot be transferred', async () => {
    await assertFails(updateDoc(doc(db(ALICE), 'listings/drill'), { ownerId: EVE }));
  });
});

describe('requests', () => {
  test('a member can request someone else’s listing', async () => {
    await assertSucceeds(setDoc(doc(db(BOB), 'requests/r1'), request()));
  });
  test('you cannot request your own listing', async () => {
    await assertFails(
      setDoc(doc(db(ALICE), 'requests/r1'), request({ requesterId: ALICE, participants: [ALICE, ALICE] })),
    );
  });
  test('outsiders cannot read a request', async () => {
    await seed((f) => setDoc(doc(f, 'requests/r1'), request()));
    await assertFails(getDoc(doc(db(EVE), 'requests/r1')));
    await assertSucceeds(getDoc(doc(db(BOB), 'requests/r1')));
  });
  test('only the owner can accept; the requester cannot accept their own request', async () => {
    await seed((f) => setDoc(doc(f, 'requests/r1'), request()));
    await assertFails(updateDoc(doc(db(BOB), 'requests/r1'), { status: 'accepted', updatedAt: serverTimestamp() }));
    await assertSucceeds(updateDoc(doc(db(ALICE), 'requests/r1'), { status: 'accepted', updatedAt: serverTimestamp() }));
  });
  test('status cannot jump from pending to completed', async () => {
    await seed((f) => setDoc(doc(f, 'requests/r1'), request()));
    await assertFails(updateDoc(doc(db(ALICE), 'requests/r1'), { status: 'completed', updatedAt: serverTimestamp() }));
  });
});

describe('reviews', () => {
  const review = (from, to, extra = {}) => ({
    requestId: 'r1', listingId: 'drill', listingTitle: 'Cordless drill',
    fromId: from, fromName: from, toId: to, rating: 5, comment: 'Great!', createdAt: serverTimestamp(), ...extra,
  });

  test('participants can review once the exchange is completed', async () => {
    await seed((f) => setDoc(doc(f, 'requests/r1'), request({ status: 'completed' })));
    await assertSucceeds(setDoc(doc(db(BOB), 'reviews/r1_bob'), review(BOB, ALICE)));
    await assertSucceeds(updateDoc(doc(db(BOB), 'requests/r1'), { reviewedBy: arrayUnion(BOB) }));
  });
  test('no review before completion', async () => {
    await seed((f) => setDoc(doc(f, 'requests/r1'), request({ status: 'accepted' })));
    await assertFails(setDoc(doc(db(BOB), 'reviews/r1_bob'), review(BOB, ALICE)));
  });
  test('outsiders cannot review, and ratings must be 1–5', async () => {
    await seed((f) => setDoc(doc(f, 'requests/r1'), request({ status: 'completed' })));
    await assertFails(setDoc(doc(db(EVE), 'reviews/r1_eve'), review(EVE, ALICE)));
    await assertFails(setDoc(doc(db(BOB), 'reviews/r1_bob'), review(BOB, ALICE, { rating: 9 })));
  });
  test('reviews cannot be edited afterwards', async () => {
    await seed((f) => setDoc(doc(f, 'reviews/r1_bob'), review(BOB, ALICE)));
    await assertFails(updateDoc(doc(db(BOB), 'reviews/r1_bob'), { rating: 1 }));
  });
});
