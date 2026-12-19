import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { db, initSchema, slugify } from './db.ts';
import { addDays, buildWeekAnalytics, generateSmartWeekPlan, getMondayOfWeek } from './planner.ts';
import { seedInitialData } from './seed.ts';
import type {
  AutoPlanMode,
  ContainerType,
  CookLogEntry,
  CreateRecipeInput,
  CreateStockInput,
  GroceryAisle,
  MealPlanEntry,
  MealSlot,
  Recipe,
  RecipeIngredient,
  RecipeYield,
  StockItem,
  StockLocation,
  UpdateRecipeInput,
  UpdateStockInput,
  WeekPlanResponse,
} from '../shared/types.ts';

initSchema();
seedInitialData(false);

const app = express();
app.use(express.json());

interface StockRow {
  id: number;
  slug: string;
  name: string;
  kind: StockItem['kind'];
  location: StockItem['location'];
  shelf: StockItem['shelf'];
  container_type: StockItem['containerType'];
  quantity: number;
  defrosting_qty: number;
  unit: string;
  pack_size_label: string;
  contents_note: string;
  accent_color: string;
  sprite_key: string;
  frozen_at: string | null;
}

interface RecipeRow {
  id: number;
  slug: string;
  title: string;
  kind: Recipe['kind'];
  is_favorite: number;
  cuisine: string;
  description: string;
  sprite_key: string;
  prep_minutes: number;
  defrost_note: string;
  servings: number;
  steps_json: string;
  tags_json: string;
}

interface IngredientRow {
  id: number;
  recipe_id: number;
  stock_item_id: number | null;
  component_slug: string | null;
  alt_group: string | null;
  name: string;
  amount_qty: number;
  amount_unit: string;
  is_optional: number;
  is_fresh_addon: number;
}

interface YieldRow {
  id: number;
  recipe_id: number;
  stock_item_id: number | null;
  yield_slug: string;
  yield_name: string;
  yield_qty: number;
  yield_unit: string;
  yield_location: StockLocation;
  yield_container_type: ContainerType;
  yield_accent_color: string;
}

function mapStockRow(row: StockRow, matchCountMap?: Map<number, number>): StockItem {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    kind: row.kind,
    location: row.location,
    shelf: row.shelf,
    containerType: row.container_type,
    quantity: row.quantity,
    defrostingQty: row.defrosting_qty,
    unit: row.unit,
    packSizeLabel: row.pack_size_label,
    contentsNote: row.contents_note,
    accentColor: row.accent_color,
    spriteKey: row.sprite_key,
    frozenAt: row.frozen_at,
    matchedRecipeCount: matchCountMap?.get(row.id) ?? 0,
  };
}

function getAllStockItems(): StockItem[] {
  const rows = db
    .prepare(
      `SELECT * FROM stock_items
       ORDER BY
         CASE shelf
           WHEN 'freezer_cubes' THEN 1
           WHEN 'freezer_packs' THEN 2
           ELSE 3
         END,
         id ASC`,
    )
    .all() as unknown as StockRow[];

  const matchCounts = db
    .prepare(
      `SELECT s.id as stock_id, COUNT(DISTINCT r.id) as cnt
       FROM stock_items s
       JOIN recipe_ingredients ri
         ON (ri.stock_item_id = s.id OR (ri.component_slug IS NOT NULL AND ri.component_slug = s.slug))
       JOIN recipes r ON r.id = ri.recipe_id
       WHERE r.kind = 'weeknight'
       GROUP BY s.id`,
    )
    .all() as unknown as Array<{ stock_id: number; cnt: number }>;

  const map = new Map<number, number>();
  for (const m of matchCounts) {
    map.set(m.stock_id, m.cnt);
  }

  return rows.map((r) => mapStockRow(r, map));
}

function getAllRecipes(): Recipe[] {
  const stockRows = db.prepare('SELECT * FROM stock_items').all() as unknown as StockRow[];
  const stockById = new Map<number, StockRow>();
  const stockBySlug = new Map<string, StockRow>();
  for (const s of stockRows) {
    stockById.set(s.id, s);
    stockBySlug.set(s.slug, s);
  }

  const recipeRows = db
    .prepare(
      `SELECT * FROM recipes
       ORDER BY
         is_favorite DESC,
         CASE kind WHEN 'weeknight' THEN 1 ELSE 2 END,
         id ASC`,
    )
    .all() as unknown as RecipeRow[];

  const recipeById = new Map<number, RecipeRow>();
  for (const r of recipeRows) recipeById.set(r.id, r);

  const ingRows = db.prepare('SELECT * FROM recipe_ingredients ORDER BY id ASC').all() as unknown as IngredientRow[];
  const yieldRows = db.prepare('SELECT * FROM recipe_yields ORDER BY id ASC').all() as unknown as YieldRow[];

  // Map component slug / stock_item_id -> producing batch cook recipe!
  const batchProducerBySlug = new Map<string, { id: number; title: string }>();
  const batchProducerByStockId = new Map<number, { id: number; title: string }>();

  const yieldsByRecipe = new Map<number, RecipeYield[]>();
  for (const row of yieldRows) {
    const stock =
      (row.stock_item_id ? stockById.get(row.stock_item_id) : undefined) ??
      (row.yield_slug ? stockBySlug.get(row.yield_slug) : undefined);

    const effectiveSlug = row.yield_slug || stock?.slug || '';
    const parentRecipe = recipeById.get(row.recipe_id);
    if (parentRecipe && parentRecipe.kind === 'batch_cook') {
      if (effectiveSlug && !batchProducerBySlug.has(effectiveSlug)) {
        batchProducerBySlug.set(effectiveSlug, { id: parentRecipe.id, title: parentRecipe.title });
      }
      if (stock && !batchProducerByStockId.has(stock.id)) {
        batchProducerByStockId.set(stock.id, { id: parentRecipe.id, title: parentRecipe.title });
      }
    }

    const item: RecipeYield = {
      id: row.id,
      recipeId: row.recipe_id,
      stockItemId: stock?.id ?? row.stock_item_id,
      yieldSlug: effectiveSlug,
      stockItemName: stock?.name ?? (row.yield_name || undefined),
      yieldName: row.yield_name || stock?.name || undefined,
      yieldQty: row.yield_qty,
      yieldUnit: row.yield_unit,
      yieldLocation: row.yield_location || 'freezer',
      yieldContainerType: row.yield_container_type || 'souper_cube',
      yieldAccentColor: row.yield_accent_color || '#C85A3B',
    };
    const arr = yieldsByRecipe.get(row.recipe_id) ?? [];
    arr.push(item);
    yieldsByRecipe.set(row.recipe_id, arr);
  }

  const ingByRecipe = new Map<number, RecipeIngredient[]>();
  for (const row of ingRows) {
    const stock =
      (row.stock_item_id ? stockById.get(row.stock_item_id) : undefined) ??
      (row.component_slug ? stockBySlug.get(row.component_slug) : undefined);

    const isBatchComponent = row.stock_item_id !== null || row.component_slug !== null;
    const available = stock ? stock.quantity : 0;
    const satisfied = isBatchComponent ? available >= row.amount_qty : true;

    const producer =
      (row.component_slug ? batchProducerBySlug.get(row.component_slug) : undefined) ??
      (stock ? batchProducerByStockId.get(stock.id) ?? batchProducerBySlug.get(stock.slug) : undefined) ??
      null;

    const item: RecipeIngredient = {
      id: row.id,
      recipeId: row.recipe_id,
      stockItemId: stock?.id ?? row.stock_item_id,
      componentSlug: row.component_slug ?? stock?.slug ?? null,
      altGroup: row.alt_group ?? null,
      name: row.name,
      amountQty: row.amount_qty,
      amountUnit: row.amount_unit,
      isOptional: Boolean(row.is_optional),
      isFreshAddon: Boolean(row.is_fresh_addon),
      isBatchComponent,
      stockItemName: stock?.name ?? null,
      stockAvailableQty: isBatchComponent ? available : undefined,
      stockDefrostingQty: stock ? stock.defrosting_qty : 0,
      stockSatisfied: isBatchComponent ? satisfied : undefined,
      sourceBatchRecipeId: producer?.id ?? null,
      sourceBatchRecipeTitle: producer?.title ?? null,
    };
    const arr = ingByRecipe.get(row.recipe_id) ?? [];
    arr.push(item);
    ingByRecipe.set(row.recipe_id, arr);
  }

  return recipeRows.map((row) => {
    const ingredients = ingByRecipe.get(row.id) ?? [];
    const yields = yieldsByRecipe.get(row.id) ?? [];
    const requiredComponents = ingredients.filter((i) => i.isBatchComponent && !i.isOptional);

    // Count standalone required components + OR-alternative groups (each group counts as 1 requirement, satisfied if ANY member is stocked!)
    const standalone = requiredComponents.filter((i) => !i.altGroup);
    const groups = new Map<string, RecipeIngredient[]>();
    for (const ing of requiredComponents) {
      if (!ing.altGroup) continue;
      const list = groups.get(ing.altGroup) ?? [];
      list.push(ing);
      groups.set(ing.altGroup, list);
    }

    const totalRequiredSlots = standalone.length + groups.size;
    let satisfiedSlots = standalone.filter((i) => i.stockSatisfied).length;
    for (const members of groups.values()) {
      if (members.some((m) => m.stockSatisfied)) satisfiedSlots++;
    }

    const hasDefrostingItem = ingredients.some(
      (i) => i.isBatchComponent && (i.stockDefrostingQty ?? 0) > 0,
    );

    return {
      id: row.id,
      slug: row.slug,
      title: row.title,
      kind: row.kind,
      isFavorite: Boolean(row.is_favorite),
      cuisine: row.cuisine || 'Comfort',
      description: row.description,
      spriteKey: row.sprite_key,
      prepMinutes: row.prep_minutes,
      defrostNote: row.defrost_note,
      servings: row.servings,
      steps: JSON.parse(row.steps_json) as string[],
      tags: JSON.parse(row.tags_json) as string[],
      ingredients,
      yields,
      stockedRequiredCount: totalRequiredSlots,
      stockedSatisfiedCount: satisfiedSlots,
      canMakeNow: totalRequiredSlots > 0 && satisfiedSlots === totalRequiredSlots,
      hasDefrostingItem,
    };
  });
}

function uniqueSlug(table: 'stock_items' | 'recipes', base: string): string {
  const s = slugify(base);
  const check = db.prepare(`SELECT id FROM ${table} WHERE slug = ?`);
  if (!check.get(s)) return s;
  let i = 2;
  while (check.get(`${s}-${i}`)) i++;
  return `${s}-${i}`;
}

// --- Stock Routes ---

app.get('/api/stock', (_req, res) => {
  res.json(getAllStockItems());
});

app.post('/api/stock', (req, res) => {
  const body = req.body as Partial<CreateStockInput>;
  if (!body.name || !body.name.trim()) {
    res.status(400).json({ error: 'Name is required' });
    return;
  }

  const location = body.location === 'fridge' ? 'fridge' : 'freezer';
  const defaultShelf =
    location === 'fridge'
      ? 'fridge_main'
      : body.containerType === 'souper_cube'
        ? 'freezer_cubes'
        : 'freezer_packs';
  const shelf = body.shelf ?? defaultShelf;
  const containerType = body.containerType ?? (location === 'fridge' ? 'container' : 'souper_cube');
  const slug = uniqueSlug('stock_items', body.name.trim());
  const today = new Date().toISOString().slice(0, 10);

  const info = db
    .prepare(
      `INSERT INTO stock_items (
        slug, name, kind, location, shelf, container_type,
        quantity, defrosting_qty, unit, pack_size_label, contents_note,
        accent_color, sprite_key, frozen_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      slug,
      body.name.trim(),
      body.kind ?? 'component',
      location,
      shelf,
      containerType,
      Math.max(0, Number(body.quantity ?? 1)),
      body.unit?.trim() || '1-cup block',
      body.packSizeLabel?.trim() || (containerType === 'souper_cube' ? '1-cup Souper Cube' : 'Pack'),
      body.contentsNote?.trim() || '',
      body.accentColor || '#C85A3B',
      body.spriteKey || 'batch-pot',
      body.frozenAt ?? today,
    );

  const created = getAllStockItems().find((s) => s.id === Number(info.lastInsertRowid));
  res.status(201).json(created);
});

app.patch('/api/stock/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM stock_items WHERE id = ?').get(id) as unknown as StockRow | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Stock item not found' });
    return;
  }

  const body = req.body as UpdateStockInput;
  const nextQuantity =
    body.quantity !== undefined ? Math.max(0, Number(body.quantity)) : existing.quantity;
  const nextLocation = body.location ?? existing.location;
  let nextDefrosting =
    body.defrostingQty !== undefined
      ? Math.max(0, Number(body.defrostingQty))
      : existing.defrosting_qty;

  if (nextLocation === 'fridge') {
    nextDefrosting = 0;
  } else if (nextDefrosting > nextQuantity) {
    nextDefrosting = nextQuantity;
  }

  db.prepare(
    `UPDATE stock_items SET
      name = ?,
      kind = ?,
      location = ?,
      shelf = ?,
      container_type = ?,
      quantity = ?,
      defrosting_qty = ?,
      unit = ?,
      pack_size_label = ?,
      contents_note = ?,
      accent_color = ?,
      sprite_key = ?,
      frozen_at = ?,
      updated_at = datetime('now')
     WHERE id = ?`,
  ).run(
    body.name?.trim() ?? existing.name,
    body.kind ?? existing.kind,
    nextLocation,
    body.shelf ?? existing.shelf,
    body.containerType ?? existing.container_type,
    nextQuantity,
    nextDefrosting,
    body.unit?.trim() ?? existing.unit,
    body.packSizeLabel?.trim() ?? existing.pack_size_label,
    body.contentsNote !== undefined ? body.contentsNote.trim() : existing.contents_note,
    body.accentColor ?? existing.accent_color,
    body.spriteKey ?? existing.sprite_key,
    body.frozenAt !== undefined ? body.frozenAt : existing.frozen_at,
    id,
  );

  const updated = getAllStockItems().find((s) => s.id === id);
  res.json(updated);
});

app.delete('/api/stock/:id', (req, res) => {
  const id = Number(req.params.id);
  const info = db.prepare('DELETE FROM stock_items WHERE id = ?').run(id);
  if (info.changes === 0) {
    res.status(404).json({ error: 'Stock item not found' });
    return;
  }
  res.json({ deleted: true, id });
});

// --- Recipe Routes ---

app.get('/api/recipes', (req, res) => {
  let recipes = getAllRecipes();
  const kind = req.query.kind as string | undefined;
  if (kind === 'weeknight' || kind === 'batch_cook') {
    recipes = recipes.filter((r) => r.kind === kind);
  }
  if (req.query.favorite === 'true') {
    recipes = recipes.filter((r) => r.isFavorite);
  }
  const stockIdsParam = req.query.stockIds as string | undefined;
  if (stockIdsParam) {
    const ids = stockIdsParam
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => !Number.isNaN(n) && n > 0);
    if (ids.length > 0) {
      recipes = recipes.filter((r) =>
        ids.every(
          (id) =>
            r.ingredients.some((ing) => ing.stockItemId === id) ||
            r.yields.some((y) => y.stockItemId === id),
        ),
      );
    }
  }
  res.json(recipes);
});

app.post('/api/recipes', (req, res) => {
  const body = req.body as Partial<CreateRecipeInput>;
  if (!body.title || !body.title.trim()) {
    res.status(400).json({ error: 'Recipe title is required' });
    return;
  }

  const slug = uniqueSlug('recipes', body.title.trim());
  const info = db
    .prepare(
      `INSERT INTO recipes (
        slug, title, kind, is_favorite, cuisine, description, sprite_key, prep_minutes, defrost_note, servings, steps_json, tags_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      slug,
      body.title.trim(),
      body.kind === 'batch_cook' ? 'batch_cook' : 'weeknight',
      body.isFavorite === false ? 0 : 1,
      body.cuisine?.trim() || 'Comfort',
      body.description?.trim() || '',
      body.spriteKey || 'adobo-bowl',
      Math.max(1, Number(body.prepMinutes ?? 15)),
      body.defrostNote?.trim() || 'Straight from frozen',
      Math.max(1, Number(body.servings ?? 1)),
      JSON.stringify(body.steps ?? []),
      JSON.stringify(body.tags ?? []),
    );

  const recipeId = Number(info.lastInsertRowid);
  const getStockSlug = db.prepare('SELECT slug FROM stock_items WHERE id = ?');
  const insertIng = db.prepare(
    `INSERT INTO recipe_ingredients (
      recipe_id, stock_item_id, component_slug, alt_group, name, amount_qty, amount_unit, is_optional, is_fresh_addon
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );

  for (const ing of body.ingredients ?? []) {
    if (!ing.name?.trim()) continue;
    let componentSlug = ing.componentSlug ?? null;
    if (!componentSlug && ing.stockItemId) {
      const row = getStockSlug.get(ing.stockItemId) as unknown as { slug: string } | undefined;
      componentSlug = row?.slug ?? null;
    }
    insertIng.run(
      recipeId,
      ing.stockItemId ?? null,
      componentSlug,
      ing.altGroup ?? null,
      ing.name.trim(),
      Math.max(0.25, Number(ing.amountQty ?? 1)),
      ing.amountUnit?.trim() || '1-cup block',
      ing.isOptional ? 1 : 0,
      ing.isFreshAddon ? 1 : 0,
    );
  }

  const insertYield = db.prepare(
    `INSERT INTO recipe_yields (
      recipe_id, stock_item_id, yield_slug, yield_name, yield_qty, yield_unit, yield_location, yield_container_type, yield_accent_color
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );

  for (const y of body.yields ?? []) {
    let yieldSlug = y.yieldSlug ?? '';
    if (!yieldSlug && y.stockItemId) {
      const row = getStockSlug.get(y.stockItemId) as unknown as { slug: string } | undefined;
      yieldSlug = row?.slug ?? '';
    }
    if (!yieldSlug && y.yieldName) {
      yieldSlug = slugify(y.yieldName);
    }
    insertYield.run(
      recipeId,
      y.stockItemId ?? null,
      yieldSlug,
      y.yieldName?.trim() || '',
      Math.max(1, Number(y.yieldQty ?? 1)),
      y.yieldUnit || '1-cup block',
      y.yieldLocation ?? 'freezer',
      y.yieldContainerType ?? 'souper_cube',
      y.yieldAccentColor ?? '#C85A3B',
    );
  }

  const created = getAllRecipes().find((r) => r.id === recipeId);
  res.status(201).json(created);
});

app.patch('/api/recipes/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM recipes WHERE id = ?').get(id) as unknown as RecipeRow | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Recipe not found' });
    return;
  }

  const body = req.body as UpdateRecipeInput;
  db.prepare(
    `UPDATE recipes SET
      is_favorite = ?,
      title = ?,
      cuisine = ?,
      description = ?
     WHERE id = ?`,
  ).run(
    body.isFavorite !== undefined ? (body.isFavorite ? 1 : 0) : existing.is_favorite,
    body.title?.trim() ?? existing.title,
    body.cuisine?.trim() ?? existing.cuisine,
    body.description !== undefined ? body.description.trim() : existing.description,
    id,
  );

  const updated = getAllRecipes().find((r) => r.id === id);
  res.json(updated);
});

app.delete('/api/recipes/:id', (req, res) => {
  const id = Number(req.params.id);
  const info = db.prepare('DELETE FROM recipes WHERE id = ?').run(id);
  if (info.changes === 0) {
    res.status(404).json({ error: 'Recipe not found' });
    return;
  }
  res.json({ deleted: true, id });
});

app.post('/api/recipes/:id/cook', (req, res) => {
  const id = Number(req.params.id);
  const recipe = getAllRecipes().find((r) => r.id === id);
  if (!recipe) {
    res.status(404).json({ error: 'Recipe not found' });
    return;
  }

  const multiplier = Math.max(1, Number(req.body?.multiplier ?? 1));
  const used: Array<{ stockItemId: number; name: string; deducted: number }> = [];

  const getStock = db.prepare('SELECT id, name, quantity, defrosting_qty, unit FROM stock_items WHERE id = ?');
  const updateStock = db.prepare(
    `UPDATE stock_items SET quantity = ?, defrosting_qty = ?, updated_at = datetime('now') WHERE id = ?`,
  );

  const consumedAltGroups = new Set<string>();

  for (const ing of recipe.ingredients) {
    if (!ing.stockItemId) continue;
    if (ing.altGroup && consumedAltGroups.has(ing.altGroup)) continue;

    const stock = getStock.get(ing.stockItemId) as unknown as
      | { id: number; name: string; quantity: number; defrosting_qty: number; unit: string }
      | undefined;
    if (!stock || stock.quantity <= 0) continue;

    // Reusable fridge condiments (e.g. a wedge of parmesan or a jar of capers) stay stocked after cooking a single meal
    if (stock.unit === 'jar' || stock.unit === 'wedge') {
      if (ing.altGroup) consumedAltGroups.add(ing.altGroup);
      continue;
    }

    const needed = ing.amountQty * multiplier;
    const deducted = Math.min(stock.quantity, needed);
    const nextQty = Math.max(0, Number((stock.quantity - deducted).toFixed(2)));
    const nextDefrosting = Math.min(nextQty, Math.max(0, Number((stock.defrosting_qty - deducted).toFixed(2))));

    updateStock.run(nextQty, nextDefrosting, stock.id);
    used.push({ stockItemId: stock.id, name: stock.name, deducted });
    if (ing.altGroup) consumedAltGroups.add(ing.altGroup);
  }

  db.prepare('INSERT INTO cook_logs (recipe_id, recipe_title, action) VALUES (?, ?, ?)').run(
    recipe.id,
    recipe.title,
    'cooked',
  );

  res.json({
    ok: true,
    used,
    stock: getAllStockItems(),
    recipes: getAllRecipes(),
  });
});

app.post('/api/recipes/:id/restock', (req, res) => {
  const id = Number(req.params.id);
  const recipe = getAllRecipes().find((r) => r.id === id);
  if (!recipe) {
    res.status(404).json({ error: 'Recipe not found' });
    return;
  }

  const today = new Date().toISOString().slice(0, 10);
  const added: Array<{ stockItemId: number; name: string; added: number; created?: boolean }> = [];
  const getStock = db.prepare('SELECT id, name, quantity FROM stock_items WHERE id = ?');
  const findStockBySlug = db.prepare('SELECT id, name, quantity FROM stock_items WHERE slug = ?');
  const findStockByName = db.prepare('SELECT id, name, quantity FROM stock_items WHERE lower(name) = lower(?)');
  const updateStock = db.prepare(
    `UPDATE stock_items SET quantity = ?, frozen_at = ?, updated_at = datetime('now') WHERE id = ?`,
  );
  const linkYield = db.prepare('UPDATE recipe_yields SET stock_item_id = ? WHERE id = ?');
  const linkIngsBySlug = db.prepare('UPDATE recipe_ingredients SET stock_item_id = ? WHERE component_slug = ?');
  const createStock = db.prepare(`
    INSERT INTO stock_items (
      slug, name, kind, location, shelf, container_type,
      quantity, defrosting_qty, unit, pack_size_label, contents_note,
      accent_color, sprite_key, frozen_at
    ) VALUES (?, ?, 'component', ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?)
  `);

  for (const y of recipe.yields) {
    let stock = y.stockItemId
      ? (getStock.get(y.stockItemId) as unknown as { id: number; name: string; quantity: number } | undefined)
      : undefined;

    if (!stock && y.yieldSlug) {
      stock = findStockBySlug.get(y.yieldSlug) as unknown as
        | { id: number; name: string; quantity: number }
        | undefined;
    }

    if (!stock && y.yieldName) {
      stock = findStockByName.get(y.yieldName) as unknown as
        | { id: number; name: string; quantity: number }
        | undefined;
    }

    if (stock) {
      const nextQty = Number((stock.quantity + y.yieldQty).toFixed(2));
      updateStock.run(nextQty, today, stock.id);
      if (!y.stockItemId) linkYield.run(stock.id, y.id);
      if (y.yieldSlug) linkIngsBySlug.run(stock.id, y.yieldSlug);
      added.push({ stockItemId: stock.id, name: stock.name, added: y.yieldQty });
    } else if (y.yieldName) {
      const location: StockLocation = y.yieldLocation === 'fridge' ? 'fridge' : 'freezer';
      const containerType = y.yieldContainerType ?? (location === 'fridge' ? 'container' : 'souper_cube');
      const shelf =
        location === 'fridge'
          ? 'fridge_main'
          : containerType === 'souper_cube'
            ? 'freezer_cubes'
            : 'freezer_packs';
      const packLabel =
        location === 'fridge'
          ? 'Fridge container'
          : containerType === 'souper_cube'
            ? '1-cup Souper Cube'
            : containerType === 'flat_pack'
              ? 'Flat freezer pack'
              : 'Flavor cube pack';
      // Preserve canonical yieldSlug so every weeknight recipe links automatically!
      const slug = y.yieldSlug ? y.yieldSlug : uniqueSlug('stock_items', y.yieldName);
      const created = createStock.run(
        slug,
        y.yieldName,
        location,
        shelf,
        containerType,
        y.yieldQty,
        y.yieldUnit || '1-cup block',
        packLabel,
        `Batch-cooked from ${recipe.title}`,
        y.yieldAccentColor ?? '#C85A3B',
        recipe.spriteKey,
        today,
      );
      const newStockId = Number(created.lastInsertRowid);
      linkYield.run(newStockId, y.id);
      if (y.yieldSlug) linkIngsBySlug.run(newStockId, y.yieldSlug);
      added.push({ stockItemId: newStockId, name: y.yieldName, added: y.yieldQty, created: true });
    }
  }

  db.prepare('INSERT INTO cook_logs (recipe_id, recipe_title, action) VALUES (?, ?, ?)').run(
    recipe.id,
    recipe.title,
    'restocked',
  );

  res.json({
    ok: true,
    added,
    stock: getAllStockItems(),
    recipes: getAllRecipes(),
  });
});

app.get('/api/logs', (_req, res) => {
  const rows = db
    .prepare('SELECT id, recipe_id, recipe_title, action, created_at FROM cook_logs ORDER BY id DESC LIMIT 12')
    .all() as unknown as Array<{
    id: number;
    recipe_id: number;
    recipe_title: string;
    action: 'cooked' | 'restocked';
    created_at: string;
  }>;
  const logs: CookLogEntry[] = rows.map((r) => ({
    id: r.id,
    recipeId: r.recipe_id,
    recipeTitle: r.recipe_title,
    action: r.action,
    createdAt: r.created_at,
  }));
  res.json(logs);
});

app.post('/api/reset-demo', (_req, res) => {
  seedInitialData(true);
  db.exec('DELETE FROM meal_plan_entries; DELETE FROM grocery_items;');
  res.json({
    ok: true,
    stock: getAllStockItems(),
    recipes: getAllRecipes(),
  });
});

// =========================================================================
// V2: WEEKLY MEAL PREP CALENDAR, PERISHABLE SYNERGY & GROCERY SHOPPING LIST
// =========================================================================

interface MealPlanRow {
  id: number;
  plan_date: string;
  slot: MealSlot;
  recipe_id: number;
  servings: number;
  status: 'planned' | 'cooked';
  notes: string;
}

interface GroceryRow {
  item_key: string;
  name: string;
  aisle: GroceryAisle;
  quantity_note: string;
  is_perishable: number;
  is_manual: number;
  is_checked: number;
}

function getWeekPlanSnapshot(weekStartInput?: string): WeekPlanResponse {
  const weekStart = getMondayOfWeek(weekStartInput);
  const weekEnd = addDays(weekStart, 6);

  const stock = getAllStockItems();
  const recipes = getAllRecipes();
  const recipeById = new Map(recipes.map((r) => [r.id, r]));

  const rows = db
    .prepare(
      `SELECT id, plan_date, slot, recipe_id, servings, status, notes
       FROM meal_plan_entries
       WHERE plan_date >= ? AND plan_date <= ?
       ORDER BY plan_date ASC,
         CASE slot WHEN 'lunch' THEN 1 WHEN 'dinner' THEN 2 ELSE 3 END,
         id ASC`,
    )
    .all(weekStart, weekEnd) as unknown as MealPlanRow[];

  const entries: MealPlanEntry[] = rows.map((r) => ({
    id: r.id,
    planDate: r.plan_date,
    slot: r.slot,
    recipeId: r.recipe_id,
    servings: r.servings,
    status: r.status,
    notes: r.notes,
    recipe: recipeById.get(r.recipe_id),
  }));

  const groceryRows = db
    .prepare(
      `SELECT item_key, name, aisle, quantity_note, is_perishable, is_manual, is_checked
       FROM grocery_items
       WHERE week_start = ?`,
    )
    .all(weekStart) as unknown as GroceryRow[];

  const analytics = buildWeekAnalytics(weekStart, entries, recipes, stock, groceryRows);

  return {
    weekStart,
    weekEnd,
    entries,
    ...analytics,
  };
}

app.get('/api/plan', (req, res) => {
  const weekStart = req.query.weekStart as string | undefined;
  res.json(getWeekPlanSnapshot(weekStart));
});

app.post('/api/plan', (req, res) => {
  const { planDate, slot, recipeId, servings, notes } = req.body as {
    planDate?: string;
    slot?: MealSlot;
    recipeId?: number;
    servings?: number;
    notes?: string;
  };
  if (!planDate || !recipeId) {
    res.status(400).json({ error: 'planDate and recipeId are required' });
    return;
  }
  const safeSlot: MealSlot =
    slot === 'lunch' || slot === 'batch_cook' ? slot : 'dinner';
  db.prepare(
    `INSERT INTO meal_plan_entries (plan_date, slot, recipe_id, servings, notes)
     VALUES (?, ?, ?, ?, ?)`,
  ).run(planDate, safeSlot, Number(recipeId), Math.max(1, Number(servings ?? 1)), notes?.trim() ?? '');

  res.status(201).json(getWeekPlanSnapshot(getMondayOfWeek(planDate)));
});

app.patch('/api/plan/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db
    .prepare('SELECT * FROM meal_plan_entries WHERE id = ?')
    .get(id) as unknown as MealPlanRow | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Plan entry not found' });
    return;
  }
  const { planDate, slot, status, notes } = req.body as {
    planDate?: string;
    slot?: MealSlot;
    status?: 'planned' | 'cooked';
    notes?: string;
  };
  const nextDate = planDate ?? existing.plan_date;
  db.prepare(
    `UPDATE meal_plan_entries SET plan_date = ?, slot = ?, status = ?, notes = ? WHERE id = ?`,
  ).run(
    nextDate,
    slot ?? existing.slot,
    status ?? existing.status,
    notes !== undefined ? notes : existing.notes,
    id,
  );

  res.json(getWeekPlanSnapshot(getMondayOfWeek(nextDate)));
});

app.post('/api/plan/:id/complete', (req, res) => {
  const id = Number(req.params.id);
  const existing = db
    .prepare('SELECT * FROM meal_plan_entries WHERE id = ?')
    .get(id) as unknown as MealPlanRow | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Plan entry not found' });
    return;
  }

  const recipe = getAllRecipes().find((r) => r.id === existing.recipe_id);
  const summaryParts: string[] = [];

  if (recipe && existing.status !== 'cooked') {
    if (recipe.kind === 'weeknight') {
      const getStock = db.prepare('SELECT id, name, quantity, defrosting_qty, unit FROM stock_items WHERE id = ?');
      const updateStock = db.prepare(
        `UPDATE stock_items SET quantity = ?, defrosting_qty = ?, updated_at = datetime('now') WHERE id = ?`,
      );
      const consumedAltGroups = new Set<string>();
      for (const ing of recipe.ingredients) {
        if (!ing.stockItemId) continue;
        if (ing.altGroup && consumedAltGroups.has(ing.altGroup)) continue;
        const stock = getStock.get(ing.stockItemId) as unknown as
          | { id: number; name: string; quantity: number; defrosting_qty: number; unit: string }
          | undefined;
        if (!stock || stock.quantity <= 0) continue;
        if (stock.unit === 'jar' || stock.unit === 'wedge') {
          if (ing.altGroup) consumedAltGroups.add(ing.altGroup);
          continue;
        }
        const deducted = Math.min(stock.quantity, ing.amountQty);
        const nextQty = Math.max(0, Number((stock.quantity - deducted).toFixed(2)));
        const nextDefrosting = Math.min(nextQty, Math.max(0, Number((stock.defrosting_qty - deducted).toFixed(2))));
        updateStock.run(nextQty, nextDefrosting, stock.id);
        summaryParts.push(`-${deducted} ${stock.name}`);
        if (ing.altGroup) consumedAltGroups.add(ing.altGroup);
      }
      db.prepare('INSERT INTO cook_logs (recipe_id, recipe_title, action) VALUES (?, ?, ?)').run(
        recipe.id,
        recipe.title,
        'cooked',
      );
    } else {
      // Batch cook completion -> restock freezer!
      const today = new Date().toISOString().slice(0, 10);
      const getStock = db.prepare('SELECT id, name, quantity FROM stock_items WHERE id = ?');
      const findStockBySlug = db.prepare('SELECT id, name, quantity FROM stock_items WHERE slug = ?');
      const updateStock = db.prepare(
        `UPDATE stock_items SET quantity = ?, frozen_at = ?, updated_at = datetime('now') WHERE id = ?`,
      );
      const linkYield = db.prepare('UPDATE recipe_yields SET stock_item_id = ? WHERE id = ?');
      const linkIngsBySlug = db.prepare('UPDATE recipe_ingredients SET stock_item_id = ? WHERE component_slug = ?');
      const createStock = db.prepare(`
        INSERT INTO stock_items (
          slug, name, kind, location, shelf, container_type,
          quantity, defrosting_qty, unit, pack_size_label, contents_note,
          accent_color, sprite_key, frozen_at
        ) VALUES (?, ?, 'component', ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?)
      `);
      for (const y of recipe.yields) {
        let stock = y.stockItemId
          ? (getStock.get(y.stockItemId) as unknown as { id: number; name: string; quantity: number } | undefined)
          : undefined;
        if (!stock && y.yieldSlug) {
          stock = findStockBySlug.get(y.yieldSlug) as unknown as
            | { id: number; name: string; quantity: number }
            | undefined;
        }
        if (stock) {
          updateStock.run(Number((stock.quantity + y.yieldQty).toFixed(2)), today, stock.id);
          summaryParts.push(`+${y.yieldQty} ${stock.name}`);
        } else if (y.yieldName) {
          const location: StockLocation = y.yieldLocation === 'fridge' ? 'fridge' : 'freezer';
          const containerType = y.yieldContainerType ?? (location === 'fridge' ? 'container' : 'souper_cube');
          const shelf =
            location === 'fridge'
              ? 'fridge_main'
              : containerType === 'souper_cube'
                ? 'freezer_cubes'
                : 'freezer_packs';
          const slug = y.yieldSlug || uniqueSlug('stock_items', y.yieldName);
          const created = createStock.run(
            slug,
            y.yieldName,
            location,
            shelf,
            containerType,
            y.yieldQty,
            y.yieldUnit || '1-cup block',
            location === 'fridge' ? 'Fridge container' : '1-cup Souper Cube',
            `Batch-cooked from ${recipe.title}`,
            y.yieldAccentColor ?? '#C85A3B',
            recipe.spriteKey,
            today,
          );
          const newId = Number(created.lastInsertRowid);
          linkYield.run(newId, y.id);
          if (y.yieldSlug) linkIngsBySlug.run(newId, y.yieldSlug);
          summaryParts.push(`+${y.yieldQty} ${y.yieldName}`);
        }
      }
      db.prepare('INSERT INTO cook_logs (recipe_id, recipe_title, action) VALUES (?, ?, ?)').run(
        recipe.id,
        recipe.title,
        'restocked',
      );
    }
  }

  db.prepare("UPDATE meal_plan_entries SET status = 'cooked' WHERE id = ?").run(id);

  res.json({
    ok: true,
    summary: summaryParts.join(', '),
    plan: getWeekPlanSnapshot(getMondayOfWeek(existing.plan_date)),
    stock: getAllStockItems(),
    recipes: getAllRecipes(),
  });
});

app.delete('/api/plan/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db
    .prepare('SELECT plan_date FROM meal_plan_entries WHERE id = ?')
    .get(id) as unknown as { plan_date: string } | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Plan entry not found' });
    return;
  }
  db.prepare('DELETE FROM meal_plan_entries WHERE id = ?').run(id);
  res.json(getWeekPlanSnapshot(getMondayOfWeek(existing.plan_date)));
});

app.post('/api/plan/suggest-week', (req, res) => {
  const { weekStart: rawStart, mode = 'balanced', replaceExisting = false } = req.body as {
    weekStart?: string;
    mode?: AutoPlanMode;
    replaceExisting?: boolean;
  };
  const weekStart = getMondayOfWeek(rawStart);
  const weekEnd = addDays(weekStart, 6);

  if (replaceExisting) {
    db.prepare(
      `DELETE FROM meal_plan_entries WHERE plan_date >= ? AND plan_date <= ? AND status = 'planned'`,
    ).run(weekStart, weekEnd);
  }

  const current = getWeekPlanSnapshot(weekStart);
  const recipes = getAllRecipes();
  const suggestions = generateSmartWeekPlan(weekStart, recipes, current.entries, mode);

  const insert = db.prepare(
    `INSERT INTO meal_plan_entries (plan_date, slot, recipe_id, servings, notes) VALUES (?, ?, ?, 1, '')`,
  );
  for (const s of suggestions) {
    insert.run(s.planDate, s.slot, s.recipeId);
  }

  res.json(getWeekPlanSnapshot(weekStart));
});

app.post('/api/plan/clear-week', (req, res) => {
  const weekStart = getMondayOfWeek((req.body as { weekStart?: string })?.weekStart);
  const weekEnd = addDays(weekStart, 6);
  db.prepare('DELETE FROM meal_plan_entries WHERE plan_date >= ? AND plan_date <= ?').run(
    weekStart,
    weekEnd,
  );
  res.json(getWeekPlanSnapshot(weekStart));
});

// --- Grocery Routes ---

app.post('/api/groceries/toggle', (req, res) => {
  const { weekStart: rawStart, key, name, aisle, isPerishable, isChecked } = req.body as {
    weekStart?: string;
    key?: string;
    name?: string;
    aisle?: GroceryAisle;
    isPerishable?: boolean;
    isChecked?: boolean;
  };
  if (!key || !name) {
    res.status(400).json({ error: 'key and name are required' });
    return;
  }
  const weekStart = getMondayOfWeek(rawStart);
  const existing = db
    .prepare('SELECT id FROM grocery_items WHERE week_start = ? AND item_key = ?')
    .get(weekStart, key) as unknown as { id: number } | undefined;

  if (existing) {
    db.prepare('UPDATE grocery_items SET is_checked = ? WHERE id = ?').run(isChecked ? 1 : 0, existing.id);
  } else {
    db.prepare(
      `INSERT INTO grocery_items (week_start, item_key, name, aisle, quantity_note, is_perishable, is_manual, is_checked)
       VALUES (?, ?, ?, ?, '', ?, 0, ?)`,
    ).run(weekStart, key, name, aisle || 'Pantry & Condiments', isPerishable ? 1 : 0, isChecked ? 1 : 0);
  }

  res.json(getWeekPlanSnapshot(weekStart));
});

app.post('/api/groceries/manual', (req, res) => {
  const { weekStart: rawStart, name, aisle, quantityNote } = req.body as {
    weekStart?: string;
    name?: string;
    aisle?: GroceryAisle;
    quantityNote?: string;
  };
  if (!name || !name.trim()) {
    res.status(400).json({ error: 'Item name is required' });
    return;
  }
  const weekStart = getMondayOfWeek(rawStart);
  const key = `manual:${Date.now()}-${slugify(name)}`;
  db.prepare(
    `INSERT INTO grocery_items (week_start, item_key, name, aisle, quantity_note, is_perishable, is_manual, is_checked)
     VALUES (?, ?, ?, ?, ?, 0, 1, 0)`,
  ).run(weekStart, key, name.trim(), aisle || 'Pantry & Condiments', quantityNote?.trim() || '');

  res.status(201).json(getWeekPlanSnapshot(weekStart));
});

app.delete('/api/groceries/manual', (req, res) => {
  const { weekStart: rawStart, key } = req.body as { weekStart?: string; key?: string };
  if (!key) {
    res.status(400).json({ error: 'key is required' });
    return;
  }
  const weekStart = getMondayOfWeek(rawStart);
  db.prepare('DELETE FROM grocery_items WHERE week_start = ? AND item_key = ? AND is_manual = 1').run(
    weekStart,
    key,
  );
  res.json(getWeekPlanSnapshot(weekStart));
});

// Production static serving
const DIST_DIR = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('/{*splat}', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      next();
      return;
    }
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

const PORT = Number(process.env.PORT ?? 3001);
const HOST = process.env.HOST ?? '0.0.0.0';
app.listen(PORT, HOST, () => {
  console.log(`FridgeNook running on http://${HOST}:${PORT}`);
});
