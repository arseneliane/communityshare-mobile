/**
 * Fills Firestore with realistic demo data (fictional people) for the demo video.
 *
 *   npm run seed                      -> real Firebase project from src/config/firebase-config.ts
 *   EMULATOR=1 npm run seed           -> local emulators (npm run emulators)
 *
 * Demo accounts (password demo1234):
 *   maya@demo.communityshare.app, karim@demo.communityshare.app, rita@demo.communityshare.app
 */
import { readFileSync } from 'node:fs';
import { initializeApp } from 'firebase/app';
import { connectAuthEmulator, createUserWithEmailAndPassword, getAuth, signInWithEmailAndPassword, signOut, updateProfile } from 'firebase/auth';
import { addDoc, collection, connectFirestoreEmulator, doc, getFirestore, serverTimestamp, setDoc, updateDoc, arrayUnion } from 'firebase/firestore';

const useEmulator = process.env.EMULATOR === '1';
let config;
if (useEmulator) {
  config = { apiKey: 'demo-key', projectId: 'demo-communityshare', authDomain: 'localhost', appId: '1:1:web:1' };
} else {
  const src = readFileSync(new URL('../src/config/firebase-config.ts', import.meta.url), 'utf8');
  config = Object.fromEntries([...src.matchAll(/(\w+):\s*'([^']*)'/g)].map((m) => [m[1], m[2]]));
  if (!config.apiKey || config.apiKey.startsWith('REPLACE')) {
    console.error('Fill in src/config/firebase-config.ts first.');
    process.exit(1);
  }
}

const app = initializeApp(config);
const auth = getAuth(app);
const db = getFirestore(app);
if (useEmulator) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', 8080);
}

const PASSWORD = 'demo1234';
const people = [
  { key: 'maya', name: 'Maya Haddad', phone: '+96170000101', city: 'Jounieh' },
  { key: 'karim', name: 'Karim Saade', phone: '+96170000102', city: 'Byblos' },
  { key: 'rita', name: 'Rita Khoury', phone: '+96170000103', city: 'Beirut' },
];

const places = {
  Jounieh: { latitude: 33.9808, longitude: 35.6178, label: 'Jounieh, Lebanon' },
  Byblos: { latitude: 34.1211, longitude: 35.6481, label: 'Byblos, Lebanon' },
  Beirut: { latitude: 33.8938, longitude: 35.5018, label: 'Beirut, Lebanon' },
  Kaslik: { latitude: 33.9837, longitude: 35.6236, label: 'Kaslik, Lebanon' },
};

const listings = {
  maya: [
    ['Cordless drill with 2 batteries', 'Bosch 18V drill, two batteries and a bit set. Perfect for hanging shelves.', 'Tools', 'lend', 0, 'Jounieh'],
    ['Camping tent for 4 people', 'Waterproof, easy to set up, used three times. Includes pegs and carry bag.', 'Sports', 'rent', 8, 'Jounieh'],
    ['Calculus I tutoring', 'Engineering student, one-hour sessions at the library or online. Exam prep welcome.', 'Tutoring', 'service', 15, 'Kaslik'],
    ['Stand mixer', 'KitchenAid style mixer with dough hook and whisk. Clean and working.', 'Kitchen', 'lend', 0, 'Jounieh'],
    ['Kids’ books bundle', 'Twenty picture books in English and French, ages 3–7. Free to a good home.', 'Books', 'give', 0, 'Jounieh'],
  ],
  karim: [
    ['Mountain bike (M size)', '21 speeds, front suspension, helmet included. Great for the coast road.', 'Transport', 'rent', 6, 'Byblos'],
    ['Phone screen repair', 'I replace screens and batteries for most Android phones. Parts at cost.', 'Repairs', 'service', 10, 'Byblos'],
    ['Projector + screen', 'Full HD projector with HDMI and a 100-inch screen. Ideal for movie nights.', 'Electronics', 'rent', 12, 'Byblos'],
    ['Ladder 3 m', 'Aluminium folding ladder, very stable.', 'Tools', 'lend', 0, 'Byblos'],
    ['Office chair', 'Ergonomic chair with lumbar support. Moving out, free pick-up.', 'Furniture', 'give', 0, 'Byblos'],
    ['Football + cones set', 'Size 5 ball, 10 cones and a pump for training sessions.', 'Sports', 'lend', 0, 'Byblos'],
  ],
  rita: [
    ['Evening dress (size S)', 'Navy blue long dress, worn once. Dry-cleaned.', 'Clothing', 'rent', 20, 'Beirut'],
    ['Guitar lessons for beginners', 'Acoustic guitar basics in 4 weeks, I can lend a guitar for the first lesson.', 'Tutoring', 'service', 12, 'Beirut'],
    ['Data Structures textbook', 'Goodrich & Tamassia, good condition, some highlighting.', 'Books', 'lend', 0, 'Beirut'],
    ['Airport ride', 'Weekend rides to Beirut airport, comfortable car, up to 3 suitcases.', 'Transport', 'service', 25, 'Beirut'],
    ['Pressure washer', 'Electric pressure washer for balconies and cars.', 'Tools', 'rent', 7, 'Beirut'],
    ['Sewing machine', 'Singer basic machine, threads and needles included.', 'Other', 'lend', 0, 'Beirut'],
  ],
};

async function account(p) {
  const email = `${p.key}@demo.communityshare.app`;
  let cred;
  try {
    cred = await createUserWithEmailAndPassword(auth, email, PASSWORD);
    await updateProfile(cred.user, { displayName: p.name });
  } catch (e) {
    if (e.code !== 'auth/email-already-in-use') throw e;
    cred = await signInWithEmailAndPassword(auth, email, PASSWORD);
  }
  await setDoc(doc(db, 'users', cred.user.uid), { name: p.name, phone: p.phone, city: p.city, createdAt: serverTimestamp() });
  return cred.user.uid;
}

const ids = {};
const listingIds = {};
for (const p of people) {
  const uid = await account(p);
  ids[p.key] = uid;
  listingIds[p.key] = [];
  for (const [title, description, category, mode, price, place] of listings[p.key]) {
    const ref = await addDoc(collection(db, 'listings'), {
      ownerId: uid, ownerName: p.name, ownerPhone: p.phone,
      title, titleLower: title.toLowerCase(), description, category, mode, price,
      photos: [], location: places[place], status: 'available', createdAt: serverTimestamp(),
    });
    listingIds[p.key].push({ id: ref.id, title });
  }
  console.log(`✓ ${p.name}: ${listings[p.key].length} listings`);
  await signOut(auth);
}

// A completed exchange with a review, and a pending request, so Activity is not empty.
const P = Object.fromEntries(people.map((p) => [p.key, p]));
async function as(key, fn) {
  await signInWithEmailAndPassword(auth, `${key}@demo.communityshare.app`, PASSWORD);
  try { return await fn(); } finally { await signOut(auth); }
}
const bike = listingIds.karim[0];
const reqRef = await as('rita', () => addDoc(collection(db, 'requests'), {
  listingId: bike.id, listingTitle: bike.title, ownerId: ids.karim, ownerName: P.karim.name,
  requesterId: ids.rita, requesterName: P.rita.name, participants: [ids.karim, ids.rita],
  message: 'Could I rent it this Saturday?', status: 'pending', reviewedBy: [],
  createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
}));
await as('karim', async () => {
  await updateDoc(reqRef, { status: 'accepted', updatedAt: serverTimestamp() });
  await updateDoc(reqRef, { status: 'completed', updatedAt: serverTimestamp() });
});
await as('rita', async () => {
  await setDoc(doc(db, 'reviews', `${reqRef.id}_${ids.rita}`), {
    requestId: reqRef.id, listingId: bike.id, listingTitle: bike.title, fromId: ids.rita, fromName: P.rita.name,
    toId: ids.karim, rating: 5, comment: 'Bike in great shape and Karim was on time. Recommended!', createdAt: serverTimestamp(),
  });
  await updateDoc(reqRef, { reviewedBy: arrayUnion(ids.rita) });
});
const drill = listingIds.maya[0];
await as('karim', () => addDoc(collection(db, 'requests'), {
  listingId: drill.id, listingTitle: drill.title, ownerId: ids.maya, ownerName: P.maya.name,
  requesterId: ids.karim, requesterName: P.karim.name, participants: [ids.maya, ids.karim],
  message: 'Hi Maya, I need it Sunday morning for two hours.', status: 'pending', reviewedBy: [],
  createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
}));
console.log('✓ requests and review created');
console.log(`\nSign in with maya@demo.communityshare.app / ${PASSWORD}`);
process.exit(0);
