/**
 * On-device SQLite database (Lecture 7 §2: sqflite → expo-sqlite).
 *
 * Holds the user's *saved* listings so they can be opened with no network.
 * Schema changes are handled with PRAGMA user_version migrations, the same idea
 * as onCreate / onUpgrade: existing installs are upgraded instead of crashing.
 */
import * as SQLite from 'expo-sqlite';

import type { Listing } from './models';

export interface SavedListing {
  id: string;
  title: string;
  category: string;
  mode: string;
  price: number;
  ownerName: string;
  photo: string | null;
  locationLabel: string | null;
  note: string;
  savedAt: number;
}

const DB_NAME = 'communityshare.db';
const LATEST_VERSION = 2;

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function migrate(db: SQLite.SQLiteDatabase) {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  let version = row?.user_version ?? 0;
  if (version >= LATEST_VERSION) return;

  await db.execAsync('PRAGMA journal_mode = WAL');
  if (version === 0) {
    // v1: first release
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS saved_listing (
        id TEXT PRIMARY KEY NOT NULL,
        title TEXT NOT NULL,
        category TEXT NOT NULL,
        mode TEXT NOT NULL,
        price REAL NOT NULL DEFAULT 0,
        owner_name TEXT NOT NULL,
        photo TEXT,
        saved_at INTEGER NOT NULL
      );
    `);
    version = 1;
  }
  if (version === 1) {
    // v2: personal note + location label. Existing rows keep their data.
    await db.execAsync(`
      ALTER TABLE saved_listing ADD COLUMN note TEXT NOT NULL DEFAULT '';
      ALTER TABLE saved_listing ADD COLUMN location_label TEXT;
    `);
    version = 2;
  }
  await db.execAsync(`PRAGMA user_version = ${LATEST_VERSION}`);
}

export function getLocalDb() {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync(DB_NAME).then(async (db) => {
      await migrate(db);
      return db;
    });
  }
  return dbPromise;
}

type Row = {
  id: string;
  title: string;
  category: string;
  mode: string;
  price: number;
  owner_name: string;
  photo: string | null;
  location_label: string | null;
  note: string;
  saved_at: number;
};

const toSaved = (r: Row): SavedListing => ({
  id: r.id,
  title: r.title,
  category: r.category,
  mode: r.mode,
  price: r.price,
  ownerName: r.owner_name,
  photo: r.photo,
  locationLabel: r.location_label,
  note: r.note,
  savedAt: r.saved_at,
});

export const savedStore = {
  async all(): Promise<SavedListing[]> {
    const db = await getLocalDb();
    const rows = await db.getAllAsync<Row>('SELECT * FROM saved_listing ORDER BY saved_at DESC');
    return rows.map(toSaved);
  },

  async ids(): Promise<Set<string>> {
    const db = await getLocalDb();
    const rows = await db.getAllAsync<{ id: string }>('SELECT id FROM saved_listing');
    return new Set(rows.map((r) => r.id));
  },

  async save(l: Listing) {
    const db = await getLocalDb();
    // Values are bound with ? placeholders, never concatenated (prevents SQL injection).
    await db.runAsync(
      `INSERT OR REPLACE INTO saved_listing
        (id, title, category, mode, price, owner_name, photo, location_label, note, saved_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, COALESCE((SELECT note FROM saved_listing WHERE id = ?), ''), ?)`,
      l.id,
      l.title,
      l.category,
      l.mode,
      l.price,
      l.ownerName,
      l.photos[0] ?? null,
      l.location?.label ?? null,
      l.id,
      Date.now(),
    );
  },

  async setNote(id: string, note: string) {
    const db = await getLocalDb();
    await db.runAsync('UPDATE saved_listing SET note = ? WHERE id = ?', note, id);
  },

  async remove(id: string) {
    const db = await getLocalDb();
    await db.runAsync('DELETE FROM saved_listing WHERE id = ?', id);
  },

  async clear() {
    const db = await getLocalDb();
    await db.runAsync('DELETE FROM saved_listing');
  },
};
