import fs from 'node:fs';
import path from 'node:path';
import { db, initSchema } from '../server/db.ts';
import { addDays, buildWeekAnalytics, getMondayOfWeek } from '../server/planner.ts';
import { seedInitialData } from '../server/seed.ts';
import type {
  ContainerType,
  GroceryAisle,
  MealPlanEntry,
  MealSlot,
  Recipe,
  RecipeIngredient,
  RecipeYield,
  StockItem,
  StockLocation,
  WeekPlanResponse,
} from '../shared/types.ts';

const OUT_PATH = path.resolve(process.cwd(), 'public/snapshot.json');
const ifMissing = process.argv.includes('--if-missing');

if (ifMissing && fs.existsSync(OUT_PATH)) {
  console.log(`Snapshot already exists at ${OUT_PATH}, keeping committed snapshot.`);
  process.exit(0);
}

initSchema();
seedInitialData(false);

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

const stockRows = db
  .prepare(
    `SELECT * FROM stock_items
     ORDER BY CASE shelf WHEN 'freezer_cubes' THEN 1 WHEN 'freezer_packs' THEN 2 ELSE 3 END, id ASC`,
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

const matchMap = new Map(matchCounts.map((m) => [m.stock_id, m.cnt]));

const stock: StockItem[] = stockRows.map((row) => ({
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
  matchedRecipeCount: matchMap.get(row.id) ?? 0,
}));

const stockById = new Map(stockRows.map((s) => [s.id, s]));
const stockBySlug = new Map(stockRows.map((s) => [s.slug, s]));

const recipeRows = db
  .prepare(
    `SELECT * FROM recipes ORDER BY is_favorite DESC, CASE kind WHEN 'weeknight' THEN 1 ELSE 2 END, id ASC`,
  )
  .all() as unknown as RecipeRow[];

const recipeByIdRow = new Map(recipeRows.map((r) => [r.id, r]));
const ingRows = db.prepare('SELECT * FROM recipe_ingredients ORDER BY id ASC').all() as unknown as IngredientRow[];
const yieldRows = db.prepare('SELECT * FROM recipe_yields ORDER BY id ASC').all() as unknown as YieldRow[];

const batchProducerBySlug = new Map<string, { id: number; title: string }>();
const batchProducerByStockId = new Map<number, { id: number; title: string }>();
const yieldsByRecipe = new Map<number, RecipeYield[]>();

for (const row of yieldRows) {
  const st =
    (row.stock_item_id ? stockById.get(row.stock_item_id) : undefined) ??
    (row.yield_slug ? stockBySlug.get(row.yield_slug) : undefined);
  const effectiveSlug = row.yield_slug || st?.slug || '';
  const parent = recipeByIdRow.get(row.recipe_id);
  if (parent && parent.kind === 'batch_cook') {
    if (effectiveSlug && !batchProducerBySlug.has(effectiveSlug)) {
      batchProducerBySlug.set(effectiveSlug, { id: parent.id, title: parent.title });
    }
    if (st && !batchProducerByStockId.has(st.id)) {
      batchProducerByStockId.set(st.id, { id: parent.id, title: parent.title });
    }
  }
  const arr = yieldsByRecipe.get(row.recipe_id) ?? [];
  arr.push({
    id: row.id,
    recipeId: row.recipe_id,
    stockItemId: st?.id ?? row.stock_item_id,
    yieldSlug: effectiveSlug,
    stockItemName: st?.name ?? (row.yield_name || undefined),
    yieldName: row.yield_name || st?.name || undefined,
    yieldQty: row.yield_qty,
    yieldUnit: row.yield_unit,
    yieldLocation: row.yield_location || 'freezer',
    yieldContainerType: row.yield_container_type || 'souper_cube',
    yieldAccentColor: row.yield_accent_color || '#C85A3B',
  });
  yieldsByRecipe.set(row.recipe_id, arr);
}

const ingByRecipe = new Map<number, RecipeIngredient[]>();
for (const row of ingRows) {
  const st =
    (row.stock_item_id ? stockById.get(row.stock_item_id) : undefined) ??
    (row.component_slug ? stockBySlug.get(row.component_slug) : undefined);
  const isBatchComponent = row.stock_item_id !== null || row.component_slug !== null;
  const available = st ? st.quantity : 0;
  const satisfied = isBatchComponent ? available >= row.amount_qty : true;
  const producer =
    (row.component_slug ? batchProducerBySlug.get(row.component_slug) : undefined) ??
    (st ? batchProducerByStockId.get(st.id) ?? batchProducerBySlug.get(st.slug) : undefined) ??
    null;

  const arr = ingByRecipe.get(row.recipe_id) ?? [];
  arr.push({
    id: row.id,
    recipeId: row.recipe_id,
    stockItemId: st?.id ?? row.stock_item_id,
    componentSlug: row.component_slug ?? st?.slug ?? null,
    altGroup: row.alt_group ?? null,
    name: row.name,
    amountQty: row.amount_qty,
    amountUnit: row.amount_unit,
    isOptional: Boolean(row.is_optional),
    isFreshAddon: Boolean(row.is_fresh_addon),
    isBatchComponent,
    stockItemName: st?.name ?? null,
    stockAvailableQty: isBatchComponent ? available : undefined,
    stockDefrostingQty: st ? st.defrosting_qty : 0,
    stockSatisfied: isBatchComponent ? satisfied : undefined,
    sourceBatchRecipeId: producer?.id ?? null,
    sourceBatchRecipeTitle: producer?.title ?? null,
  });
  ingByRecipe.set(row.recipe_id, arr);
}

const recipes: Recipe[] = recipeRows.map((row) => {
  const ingredients = ingByRecipe.get(row.id) ?? [];
  const yields = yieldsByRecipe.get(row.id) ?? [];
  const required = ingredients.filter((i) => i.isBatchComponent && !i.isOptional);
  const standalone = required.filter((i) => !i.altGroup);
  const groups = new Map<string, RecipeIngredient[]>();
  for (const ing of required) {
    if (!ing.altGroup) continue;
    const list = groups.get(ing.altGroup) ?? [];
    list.push(ing);
    groups.set(ing.altGroup, list);
  }
  const totalSlots = standalone.length + groups.size;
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
    stockedRequiredCount: totalSlots,
    stockedSatisfiedCount: satisfiedSlots,
    canMakeNow: totalSlots > 0 && satisfiedSlots === totalSlots,
    hasDefrostingItem,
  };
});

// Export all weeks that have planned entries (plus current week)
const currentWeekStart = getMondayOfWeek();
const allPlanRows = db
  .prepare('SELECT id, plan_date, slot, recipe_id, servings, status, notes FROM meal_plan_entries ORDER BY plan_date ASC, id ASC')
  .all() as unknown as MealPlanRow[];

const weekStarts = new Set<string>([currentWeekStart]);
for (const row of allPlanRows) {
  weekStarts.add(getMondayOfWeek(row.plan_date));
}

const recipeById = new Map(recipes.map((r) => [r.id, r]));
const weeks: Record<string, WeekPlanResponse> = {};

for (const ws of weekStarts) {
  const we = addDays(ws, 6);
  const entries: MealPlanEntry[] = allPlanRows
    .filter((r) => r.plan_date >= ws && r.plan_date <= we)
    .map((r) => ({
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
       FROM grocery_items WHERE week_start = ?`,
    )
    .all(ws) as unknown as GroceryRow[];

  const analytics = buildWeekAnalytics(ws, entries, recipes, stock, groceryRows);
  weeks[ws] = {
    weekStart: ws,
    weekEnd: we,
    entries,
    ...analytics,
  };
}

const snapshot = {
  exportedAt: new Date().toISOString(),
  defaultWeekStart: currentWeekStart,
  stock,
  recipes,
  weeks,
};

fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, JSON.stringify(snapshot, null, 2));
console.log(
  `Exported snapshot to ${OUT_PATH}: ${stock.length} stock items, ${recipes.length} recipes, ${Object.keys(weeks).length} week(s).`,
);
