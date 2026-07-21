import * as SQLite from "expo-sqlite";
import { SEED_FOODS } from "./seedData";

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

const SCHEMA_SQL = `
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS foods (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  icon TEXT NOT NULL,
  serving_desc TEXT NOT NULL,
  kcal REAL NOT NULL,
  carbs_g REAL NOT NULL DEFAULT 0,
  protein_g REAL NOT NULL DEFAULT 0,
  fat_g REAL NOT NULL DEFAULT 0,
  is_custom INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS log_entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  food_id INTEGER NOT NULL REFERENCES foods(id),
  quantity REAL NOT NULL,
  logged_at TEXT NOT NULL,
  kcal REAL NOT NULL,
  carbs_g REAL NOT NULL,
  protein_g REAL NOT NULL,
  fat_g REAL NOT NULL
);

CREATE TABLE IF NOT EXISTS presets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  icon TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS preset_ingredients (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  preset_id INTEGER NOT NULL REFERENCES presets(id) ON DELETE CASCADE,
  food_id INTEGER NOT NULL REFERENCES foods(id),
  quantity REAL NOT NULL
);

CREATE TABLE IF NOT EXISTS daily_metrics (
  date TEXT PRIMARY KEY,
  steps INTEGER NOT NULL DEFAULT 0,
  water_glasses INTEGER NOT NULL DEFAULT 0,
  weight REAL
);

CREATE TABLE IF NOT EXISTS settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  daily_kcal_target INTEGER NOT NULL DEFAULT 2000,
  units TEXT NOT NULL DEFAULT 'kg',
  nickname TEXT
);
`;

async function seedIfEmpty(db: SQLite.SQLiteDatabase): Promise<void> {
  const foodCount = await db.getFirstAsync<{ count: number }>(
    "SELECT COUNT(*) as count FROM foods WHERE is_custom = 0"
  );
  if (!foodCount || foodCount.count === 0) {
    for (const food of SEED_FOODS) {
      await db.runAsync(
        "INSERT INTO foods (name, icon, serving_desc, kcal, carbs_g, protein_g, fat_g, is_custom) VALUES (?, ?, ?, ?, ?, ?, ?, 0)",
        [food.name, food.icon, food.serving_desc, food.kcal, food.carbs_g, food.protein_g, food.fat_g]
      );
    }
  }

  const settingsRow = await db.getFirstAsync("SELECT id FROM settings WHERE id = 1");
  if (!settingsRow) {
    await db.runAsync(
      "INSERT INTO settings (id, daily_kcal_target, units, nickname) VALUES (1, 2000, 'kg', NULL)"
    );
  }
}

export function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync("yumfit.db");
      await db.execAsync(SCHEMA_SQL);
      await seedIfEmpty(db);
      return db;
    })();
  }
  return dbPromise;
}
