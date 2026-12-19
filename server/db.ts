import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.resolve(process.cwd(), 'data');
fs.mkdirSync(DATA_DIR, { recursive: true });

const DB_PATH = path.join(DATA_DIR, 'fridgenook.db');
export const db = new DatabaseSync(DB_PATH);

db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA journal_mode = WAL;');

function tableColumns(table: string): Set<string> {
  const rows = db.prepare(`PRAGMA table_info(${table})`).all() as unknown as Array<{ name: string }>;
  return new Set(rows.map((r) => r.name));
}

export function initSchema(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS stock_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      kind TEXT NOT NULL CHECK (kind IN ('component', 'full_meal', 'fresh')),
      location TEXT NOT NULL CHECK (location IN ('freezer', 'fridge')),
      shelf TEXT NOT NULL CHECK (shelf IN ('freezer_cubes', 'freezer_packs', 'fridge_main')),
      container_type TEXT NOT NULL CHECK (container_type IN ('souper_cube', 'flat_pack', 'ice_cube_bag', 'container')),
      quantity REAL NOT NULL DEFAULT 0,
      defrosting_qty REAL NOT NULL DEFAULT 0,
      unit TEXT NOT NULL,
      pack_size_label TEXT NOT NULL DEFAULT '',
      contents_note TEXT NOT NULL DEFAULT '',
      accent_color TEXT NOT NULL DEFAULT '#E07A5F',
      sprite_key TEXT NOT NULL DEFAULT 'batch-pot',
      frozen_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS recipes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      kind TEXT NOT NULL CHECK (kind IN ('weeknight', 'batch_cook')),
      is_favorite INTEGER NOT NULL DEFAULT 0,
      cuisine TEXT NOT NULL DEFAULT 'Comfort',
      description TEXT NOT NULL DEFAULT '',
      sprite_key TEXT NOT NULL DEFAULT 'adobo-bowl',
      prep_minutes INTEGER NOT NULL DEFAULT 15,
      defrost_note TEXT NOT NULL DEFAULT 'Straight from frozen',
      servings INTEGER NOT NULL DEFAULT 1,
      steps_json TEXT NOT NULL DEFAULT '[]',
      tags_json TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS recipe_ingredients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      recipe_id INTEGER NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
      stock_item_id INTEGER REFERENCES stock_items(id) ON DELETE SET NULL,
      component_slug TEXT,
      alt_group TEXT,
      name TEXT NOT NULL,
      amount_qty REAL NOT NULL DEFAULT 1,
      amount_unit TEXT NOT NULL DEFAULT '',
      is_optional INTEGER NOT NULL DEFAULT 0,
      is_fresh_addon INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS recipe_yields (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      recipe_id INTEGER NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
      stock_item_id INTEGER REFERENCES stock_items(id) ON DELETE SET NULL,
      yield_slug TEXT NOT NULL DEFAULT '',
      yield_name TEXT NOT NULL DEFAULT '',
      yield_qty REAL NOT NULL DEFAULT 1,
      yield_unit TEXT NOT NULL DEFAULT '',
      yield_location TEXT NOT NULL DEFAULT 'freezer',
      yield_container_type TEXT NOT NULL DEFAULT 'souper_cube',
      yield_accent_color TEXT NOT NULL DEFAULT '#C85A3B'
    );

    CREATE TABLE IF NOT EXISTS cook_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      recipe_id INTEGER NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
      recipe_title TEXT NOT NULL,
      action TEXT NOT NULL CHECK (action IN ('cooked', 'restocked')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS meal_plan_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      plan_date TEXT NOT NULL,
      slot TEXT NOT NULL CHECK (slot IN ('lunch', 'dinner', 'batch_cook')),
      recipe_id INTEGER NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
      servings INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'planned' CHECK (status IN ('planned', 'cooked')),
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS grocery_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      week_start TEXT NOT NULL,
      item_key TEXT NOT NULL,
      name TEXT NOT NULL,
      aisle TEXT NOT NULL DEFAULT 'Pantry & Condiments',
      quantity_note TEXT NOT NULL DEFAULT '',
      is_perishable INTEGER NOT NULL DEFAULT 0,
      is_manual INTEGER NOT NULL DEFAULT 0,
      is_checked INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(week_start, item_key)
    );
  `);

  // Safe migrations for existing databases
  const recipeCols = tableColumns('recipes');
  if (!recipeCols.has('is_favorite')) {
    db.exec('ALTER TABLE recipes ADD COLUMN is_favorite INTEGER NOT NULL DEFAULT 1;');
  }
  if (!recipeCols.has('cuisine')) {
    db.exec("ALTER TABLE recipes ADD COLUMN cuisine TEXT NOT NULL DEFAULT 'Comfort';");
  }

  const ingCols = tableColumns('recipe_ingredients');
  if (!ingCols.has('component_slug')) {
    db.exec('ALTER TABLE recipe_ingredients ADD COLUMN component_slug TEXT;');
  }
  if (!ingCols.has('alt_group')) {
    db.exec('ALTER TABLE recipe_ingredients ADD COLUMN alt_group TEXT;');
  }

  const yieldCols = tableColumns('recipe_yields');
  if (!yieldCols.has('yield_name')) {
    db.exec(`
      PRAGMA foreign_keys = OFF;
      CREATE TABLE recipe_yields_new (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        recipe_id INTEGER NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
        stock_item_id INTEGER REFERENCES stock_items(id) ON DELETE SET NULL,
        yield_slug TEXT NOT NULL DEFAULT '',
        yield_name TEXT NOT NULL DEFAULT '',
        yield_qty REAL NOT NULL DEFAULT 1,
        yield_unit TEXT NOT NULL DEFAULT '',
        yield_location TEXT NOT NULL DEFAULT 'freezer',
        yield_container_type TEXT NOT NULL DEFAULT 'souper_cube',
        yield_accent_color TEXT NOT NULL DEFAULT '#C85A3B'
      );
      INSERT INTO recipe_yields_new (id, recipe_id, stock_item_id, yield_qty, yield_unit)
      SELECT id, recipe_id, stock_item_id, yield_qty, yield_unit FROM recipe_yields;
      DROP TABLE recipe_yields;
      ALTER TABLE recipe_yields_new RENAME TO recipe_yields;
      PRAGMA foreign_keys = ON;
    `);
  } else {
    if (!yieldCols.has('yield_slug')) {
      db.exec("ALTER TABLE recipe_yields ADD COLUMN yield_slug TEXT NOT NULL DEFAULT '';");
    }
    if (!yieldCols.has('yield_location')) {
      db.exec("ALTER TABLE recipe_yields ADD COLUMN yield_location TEXT NOT NULL DEFAULT 'freezer';");
    }
  }
}

export function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'item'
  );
}
