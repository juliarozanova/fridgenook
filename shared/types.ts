export type StockKind = 'component' | 'full_meal' | 'fresh';
export type StockLocation = 'freezer' | 'fridge';
export type StockShelf = 'freezer_cubes' | 'freezer_packs' | 'fridge_main';
export type ContainerType = 'souper_cube' | 'flat_pack' | 'ice_cube_bag' | 'container';
export type RecipeKind = 'weeknight' | 'batch_cook';

export interface StockItem {
  id: number;
  slug: string;
  name: string;
  kind: StockKind;
  location: StockLocation;
  shelf: StockShelf;
  containerType: ContainerType;
  quantity: number;
  defrostingQty: number;
  unit: string;
  packSizeLabel: string;
  contentsNote: string;
  accentColor: string;
  spriteKey: string;
  frozenAt: string | null;
  matchedRecipeCount?: number;
}

export interface RecipeIngredient {
  id: number;
  recipeId: number;
  stockItemId: number | null;
  componentSlug: string | null;
  altGroup: string | null;
  name: string;
  amountQty: number;
  amountUnit: string;
  isOptional: boolean;
  isFreshAddon: boolean;
  // Enriched from live stock & batch cook graph when returned by API
  isBatchComponent: boolean;
  stockItemName?: string | null;
  stockAvailableQty?: number;
  stockDefrostingQty?: number;
  stockSatisfied?: boolean;
  sourceBatchRecipeId?: number | null;
  sourceBatchRecipeTitle?: string | null;
}

export interface RecipeYield {
  id: number;
  recipeId: number;
  stockItemId: number | null;
  yieldSlug: string;
  stockItemName?: string;
  yieldName?: string;
  yieldQty: number;
  yieldUnit: string;
  yieldLocation?: StockLocation;
  yieldContainerType?: ContainerType;
  yieldAccentColor?: string;
}

export interface Recipe {
  id: number;
  slug: string;
  title: string;
  kind: RecipeKind;
  isFavorite: boolean;
  cuisine: string;
  description: string;
  spriteKey: string;
  prepMinutes: number;
  defrostNote: string;
  servings: number;
  steps: string[];
  tags: string[];
  ingredients: RecipeIngredient[];
  yields: RecipeYield[];
  // Computed live against stock
  stockedRequiredCount: number;
  stockedSatisfiedCount: number;
  canMakeNow: boolean;
  hasDefrostingItem: boolean;
}

export interface CookLogEntry {
  id: number;
  recipeId: number;
  recipeTitle: string;
  action: 'cooked' | 'restocked';
  createdAt: string;
}

export interface CreateStockInput {
  name: string;
  kind: StockKind;
  location: StockLocation;
  shelf: StockShelf;
  containerType: ContainerType;
  quantity: number;
  unit: string;
  packSizeLabel: string;
  contentsNote: string;
  accentColor: string;
  spriteKey?: string;
  frozenAt?: string | null;
}

export interface UpdateStockInput {
  name?: string;
  kind?: StockKind;
  location?: StockLocation;
  shelf?: StockShelf;
  containerType?: ContainerType;
  quantity?: number;
  defrostingQty?: number;
  unit?: string;
  packSizeLabel?: string;
  contentsNote?: string;
  accentColor?: string;
  spriteKey?: string;
  frozenAt?: string | null;
}

export interface CreateRecipeInput {
  title: string;
  kind: RecipeKind;
  isFavorite?: boolean;
  cuisine?: string;
  description: string;
  spriteKey: string;
  prepMinutes: number;
  defrostNote: string;
  servings: number;
  steps: string[];
  tags: string[];
  ingredients: Array<{
    stockItemId: number | null;
    componentSlug?: string | null;
    altGroup?: string | null;
    name: string;
    amountQty: number;
    amountUnit: string;
    isOptional?: boolean;
    isFreshAddon?: boolean;
  }>;
  yields?: Array<{
    stockItemId: number | null;
    yieldSlug?: string;
    yieldName?: string;
    yieldQty: number;
    yieldUnit: string;
    yieldLocation?: StockLocation;
    yieldContainerType?: ContainerType;
    yieldAccentColor?: string;
  }>;
}

export interface UpdateRecipeInput {
  isFavorite?: boolean;
  title?: string;
  cuisine?: string;
  description?: string;
}

// --- V2: Weekly Meal Prep Calendar, Perishable Synergy & Groceries ---

export type MealSlot = 'lunch' | 'dinner' | 'batch_cook';
export type MealPlanStatus = 'planned' | 'cooked';
export type GroceryAisle =
  | 'Produce'
  | 'Dairy & Eggs'
  | 'Meat & Fish'
  | 'Bakery & Grains'
  | 'Pantry & Condiments'
  | 'Chilled & Other';

export interface MealPlanEntry {
  id: number;
  planDate: string; // YYYY-MM-DD
  slot: MealSlot;
  recipeId: number;
  servings: number;
  status: MealPlanStatus;
  notes: string;
  recipe?: Recipe;
}

export interface PerishableUsage {
  key: string;
  label: string;
  aisle: GroceryAisle;
  count: number;
  usedBy: Array<{
    entryId: number;
    recipeId: number;
    recipeTitle: string;
    recipeKind: RecipeKind;
    planDate: string;
    slot: MealSlot;
  }>;
  suggestedPairings: Array<{
    recipeId: number;
    title: string;
    kind: RecipeKind;
    spriteKey: string;
    cuisine: string;
    canMakeNow: boolean;
    isFavorite: boolean;
  }>;
}

export interface DefrostReminder {
  remindDate: string;
  targetDate: string;
  entryId: number;
  recipeId: number;
  recipeTitle: string;
  stockItemId: number;
  stockItemName: string;
  amountQty: number;
  alreadyDefrosting: boolean;
}

export interface GroceryListItem {
  key: string;
  name: string;
  aisle: GroceryAisle;
  isPerishable: boolean;
  isManual: boolean;
  isChecked: boolean;
  alreadyInStock: boolean;
  stockNote?: string;
  quantityNotes: string[];
  usedBy: Array<{
    recipeId: number;
    recipeTitle: string;
    recipeKind: RecipeKind;
    planDate?: string;
  }>;
  perishableUseCount: number;
}

export interface WeekVarietySummary {
  uniqueRecipes: number;
  uniqueCuisines: number;
  cuisines: string[];
  sharedPerishablesCount: number;
  singleUsePerishablesCount: number;
}

export interface WeekPlanResponse {
  weekStart: string;
  weekEnd: string;
  entries: MealPlanEntry[];
  perishables: PerishableUsage[];
  defrostReminders: DefrostReminder[];
  variety: WeekVarietySummary;
  groceries: GroceryListItem[];
}

export type AutoPlanMode = 'balanced' | 'freezer_first' | 'russian_cozy';

