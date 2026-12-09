/**
 * Firebase web-app configuration.
 *
 * These values identify the Firebase project; they are NOT secrets
 * (Lecture 7: "the keys identify the project, they do not protect it").
 * Data is protected by the Firestore security rules in /firestore.rules.
 *
 * Replace the placeholders with the config shown in
 * Firebase console → Project settings → Your apps → Web app.
 */
export const firebaseConfig = {
  apiKey: 'REPLACE_ME',
  authDomain: 'REPLACE_ME.firebaseapp.com',
  projectId: 'REPLACE_ME',
  storageBucket: 'REPLACE_ME.firebasestorage.app',
  messagingSenderId: 'REPLACE_ME',
  appId: 'REPLACE_ME',
};

export const isFirebaseConfigured =
  !firebaseConfig.apiKey.startsWith('REPLACE') || process.env.EXPO_PUBLIC_USE_EMULATOR === '1';

// The emulators accept any key; give them a demo project id.
if (process.env.EXPO_PUBLIC_USE_EMULATOR === '1' && firebaseConfig.apiKey.startsWith('REPLACE')) {
  Object.assign(firebaseConfig, { apiKey: 'demo-key', projectId: 'demo-communityshare', authDomain: 'localhost', appId: '1:1:web:1' });
}
