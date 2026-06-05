import { DatabaseSync } from 'node:sqlite'
import { fileURLToPath } from 'url'
import path from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const DB_PATH = path.join(__dirname, 'community.db')

let db

export function getDb() {
  if (!db) {
    db = new DatabaseSync(DB_PATH)
    db.exec('PRAGMA journal_mode = WAL')
    db.exec('PRAGMA foreign_keys = ON')
  }
  return db
}

export function transaction(db, fn) {
  db.exec('BEGIN')
  try {
    const result = fn()
    db.exec('COMMIT')
    return result
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }
}

export function initDatabase() {
  const db = getDb()

  db.exec(`
    CREATE TABLE IF NOT EXISTS buildings (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      units INTEGER NOT NULL,
      floors INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS rooms (
      id TEXT PRIMARY KEY,
      building_id TEXT NOT NULL,
      unit_id TEXT NOT NULL,
      number TEXT NOT NULL,
      area REAL NOT NULL,
      resident_count INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (building_id) REFERENCES buildings(id)
    );

    CREATE TABLE IF NOT EXISTS residents (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      role TEXT NOT NULL,
      building_id TEXT,
      unit_id TEXT,
      room_id TEXT,
      avatar TEXT DEFAULT '',
      points INTEGER DEFAULT 0,
      lat REAL DEFAULT 39.914,
      lng REAL DEFAULT 116.407,
      FOREIGN KEY (building_id) REFERENCES buildings(id),
      FOREIGN KEY (room_id) REFERENCES rooms(id)
    );

    CREATE TABLE IF NOT EXISTS repair_workers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      specialty TEXT NOT NULL,
      rating REAL DEFAULT 0,
      completed_jobs INTEGER DEFAULT 0,
      avatar TEXT DEFAULT '',
      lat REAL DEFAULT 0,
      lng REAL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS repair_orders (
      id TEXT PRIMARY KEY,
      resident_id TEXT NOT NULL,
      type TEXT NOT NULL,
      description TEXT NOT NULL,
      images TEXT DEFAULT '[]',
      status TEXT NOT NULL DEFAULT 'pending',
      worker_id TEXT DEFAULT NULL,
      worker_lat REAL DEFAULT 0,
      worker_lng REAL DEFAULT 0,
      created_at TEXT NOT NULL,
      assigned_at TEXT DEFAULT '',
      completed_at TEXT DEFAULT '',
      rating REAL DEFAULT 0,
      rating_comment TEXT DEFAULT '',
      FOREIGN KEY (resident_id) REFERENCES residents(id),
      FOREIGN KEY (worker_id) REFERENCES repair_workers(id)
    );

    CREATE TABLE IF NOT EXISTS visitor_appointments (
      id TEXT PRIMARY KEY,
      resident_id TEXT NOT NULL,
      visitor_name TEXT NOT NULL,
      visitor_phone TEXT NOT NULL,
      purpose TEXT NOT NULL,
      qr_code TEXT NOT NULL UNIQUE,
      valid_until TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      FOREIGN KEY (resident_id) REFERENCES residents(id)
    );

    CREATE TABLE IF NOT EXISTS expresses (
      id TEXT PRIMARY KEY,
      resident_id TEXT NOT NULL,
      courier_name TEXT NOT NULL,
      courier_phone TEXT NOT NULL,
      tracking_no TEXT NOT NULL,
      locker_code TEXT NOT NULL,
      deposited_at TEXT NOT NULL,
      collected_at TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'deposited',
      FOREIGN KEY (resident_id) REFERENCES residents(id)
    );

    CREATE TABLE IF NOT EXISTS parking_spots (
      id TEXT PRIMARY KEY,
      number TEXT NOT NULL,
      building_id TEXT NOT NULL,
      floor INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'available',
      owner_id TEXT DEFAULT NULL,
      FOREIGN KEY (building_id) REFERENCES buildings(id),
      FOREIGN KEY (owner_id) REFERENCES residents(id)
    );

    CREATE TABLE IF NOT EXISTS parking_shares (
      id TEXT PRIMARY KEY,
      owner_id TEXT NOT NULL,
      parking_spot_id TEXT NOT NULL,
      available_from TEXT NOT NULL,
      available_to TEXT NOT NULL,
      price REAL NOT NULL,
      renter_id TEXT DEFAULT NULL,
      status TEXT NOT NULL DEFAULT 'available',
      FOREIGN KEY (owner_id) REFERENCES residents(id),
      FOREIGN KEY (parking_spot_id) REFERENCES parking_spots(id),
      FOREIGN KEY (renter_id) REFERENCES residents(id)
    );

    CREATE TABLE IF NOT EXISTS mutual_aid_requests (
      id TEXT PRIMARY KEY,
      publisher_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      location TEXT NOT NULL,
      points INTEGER DEFAULT 0,
      lat REAL DEFAULT 0,
      lng REAL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'open',
      acceptor_id TEXT DEFAULT NULL,
      FOREIGN KEY (publisher_id) REFERENCES residents(id),
      FOREIGN KEY (acceptor_id) REFERENCES residents(id)
    );

    CREATE TABLE IF NOT EXISTS activities (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      organizer_id TEXT NOT NULL,
      location TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      max_participants INTEGER NOT NULL,
      current_participants INTEGER DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'upcoming',
      FOREIGN KEY (organizer_id) REFERENCES residents(id)
    );
  `)

  console.log('Database initialized successfully')
}
