import type {
  AutoPlanMode,
  CookLogEntry,
  CreateRecipeInput,
  CreateStockInput,
  GroceryAisle,
  MealSlot,
  Recipe,
  StockItem,
  UpdateRecipeInput,
  UpdateStockInput,
  WeekPlanResponse,
} from '../shared/types';

export const IS_STATIC_MODE = import.meta.env.VITE_STATIC_MODE === 'true';

interface StaticSnapshot {
  exportedAt: string;
  defaultWeekStart: string;
  stock: StockItem[];
  recipes: Recipe[];
  weeks: Record<string, WeekPlanResponse>;
}

let cachedSnapshotPromise: Promise<StaticSnapshot> | null = null;

function loadSnapshot(): Promise<StaticSnapshot> {
  if (!cachedSnapshotPromise) {
    const url = `${import.meta.env.BASE_URL}snapshot.json`;
    cachedSnapshotPromise = fetch(url).then((res) => {
      if (!res.ok) throw new Error(`Failed to load static snapshot (${res.status})`);
      return res.json() as Promise<StaticSnapshot>;
    });
  }
  return cachedSnapshotPromise;
}

function addDaysIso(dateStr: string, days: number): string {
  const d = new Date(dateStr + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function getLocalCheckedMap(weekStart: string): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(`fridgenook:checked:${weekStart}`);
    return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

function setLocalChecked(weekStart: string, key: string, checked: boolean): void {
  try {
    const map = getLocalCheckedMap(weekStart);
    map[key] = checked;
    localStorage.setItem(`fridgenook:checked:${weekStart}`, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors in private browsing
  }
}

function applyLocalChecks(plan: WeekPlanResponse): WeekPlanResponse {
  const checkedMap = getLocalCheckedMap(plan.weekStart);
  return {
    ...plan,
    groceries: plan.groceries.map((g) => ({
      ...g,
      isChecked: keyInMap(checkedMap, g.key) ? checkedMap[g.key] : g.isChecked,
    })),
  };
}

function keyInMap(map: Record<string, boolean>, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(map, key);
}

function emptyWeekPlan(weekStart: string): WeekPlanResponse {
  return {
    weekStart,
    weekEnd: addDaysIso(weekStart, 6),
    entries: [],
    perishables: [],
    defrostReminders: [],
    variety: {
      uniqueRecipes: 0,
      uniqueCuisines: 0,
      cuisines: [],
      sharedPerishablesCount: 0,
      singleUsePerishablesCount: 0,
    },
    groceries: [],
  };
}

function readOnlyError(): never {
  throw new Error('Read-only phone view — make edits on your computer & run npm run publish:pages to sync!');
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options?.headers ?? {}) },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  getStock: async () => {
    if (IS_STATIC_MODE) return (await loadSnapshot()).stock;
    return request<StockItem[]>('/api/stock');
  },
  createStock: async (data: CreateStockInput) => {
    if (IS_STATIC_MODE) readOnlyError();
    return request<StockItem>('/api/stock', { method: 'POST', body: JSON.stringify(data) });
  },
  updateStock: async (id: number, data: UpdateStockInput) => {
    if (IS_STATIC_MODE) readOnlyError();
    return request<StockItem>(`/api/stock/${id}`, { method: 'PATCH', body: JSON.stringify(data) });
  },
  deleteStock: async (id: number) => {
    if (IS_STATIC_MODE) readOnlyError();
    return request<{ deleted: boolean; id: number }>(`/api/stock/${id}`, { method: 'DELETE' });
  },

  getRecipes: async () => {
    if (IS_STATIC_MODE) return (await loadSnapshot()).recipes;
    return request<Recipe[]>('/api/recipes');
  },
  createRecipe: async (data: CreateRecipeInput) => {
    if (IS_STATIC_MODE) readOnlyError();
    return request<Recipe>('/api/recipes', { method: 'POST', body: JSON.stringify(data) });
  },
  updateRecipe: async (id: number, data: UpdateRecipeInput) => {
    if (IS_STATIC_MODE) readOnlyError();
    return request<Recipe>(`/api/recipes/${id}`, { method: 'PATCH', body: JSON.stringify(data) });
  },
  deleteRecipe: async (id: number) => {
    if (IS_STATIC_MODE) readOnlyError();
    return request<{ deleted: boolean; id: number }>(`/api/recipes/${id}`, { method: 'DELETE' });
  },
  cookRecipe: async (id: number, multiplier = 1) => {
    if (IS_STATIC_MODE) readOnlyError();
    return request<{
      ok: boolean;
      used: Array<{ stockItemId: number; name: string; deducted: number }>;
      stock: StockItem[];
      recipes: Recipe[];
    }>(`/api/recipes/${id}/cook`, { method: 'POST', body: JSON.stringify({ multiplier }) });
  },
  restockFromBatch: async (id: number) => {
    if (IS_STATIC_MODE) readOnlyError();
    return request<{
      ok: boolean;
      added: Array<{ stockItemId: number; name: string; added: number; created?: boolean }>;
      stock: StockItem[];
      recipes: Recipe[];
    }>(`/api/recipes/${id}/restock`, { method: 'POST' });
  },

  getLogs: async () => {
    if (IS_STATIC_MODE) return [] as CookLogEntry[];
    return request<CookLogEntry[]>('/api/logs');
  },
  resetDemo: async () => {
    if (IS_STATIC_MODE) readOnlyError();
    return request<{ ok: boolean; stock: StockItem[]; recipes: Recipe[] }>('/api/reset-demo', {
      method: 'POST',
    });
  },

  // --- V2: Weekly Meal Prep Calendar & Smart Groceries ---
  getWeekPlan: async (weekStart?: string) => {
    if (IS_STATIC_MODE) {
      const snap = await loadSnapshot();
      const target = weekStart || snap.defaultWeekStart;
      const base = snap.weeks[target] ?? emptyWeekPlan(target);
      return applyLocalChecks(base);
    }
    return request<WeekPlanResponse>(
      weekStart ? `/api/plan?weekStart=${encodeURIComponent(weekStart)}` : '/api/plan',
    );
  },
  addPlanEntry: async (data: { planDate: string; slot: MealSlot; recipeId: number; notes?: string }) => {
    if (IS_STATIC_MODE) readOnlyError();
    return request<WeekPlanResponse>('/api/plan', { method: 'POST', body: JSON.stringify(data) });
  },
  deletePlanEntry: async (id: number) => {
    if (IS_STATIC_MODE) readOnlyError();
    return request<WeekPlanResponse>(`/api/plan/${id}`, { method: 'DELETE' });
  },
  completePlanEntry: async (id: number) => {
    if (IS_STATIC_MODE) readOnlyError();
    return request<{
      ok: boolean;
      summary: string;
      plan: WeekPlanResponse;
      stock: StockItem[];
      recipes: Recipe[];
    }>(`/api/plan/${id}/complete`, { method: 'POST' });
  },
  suggestWeekPlan: async (data: { weekStart: string; mode: AutoPlanMode; replaceExisting?: boolean }) => {
    if (IS_STATIC_MODE) readOnlyError();
    return request<WeekPlanResponse>('/api/plan/suggest-week', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  clearWeekPlan: async (weekStart: string) => {
    if (IS_STATIC_MODE) readOnlyError();
    return request<WeekPlanResponse>('/api/plan/clear-week', {
      method: 'POST',
      body: JSON.stringify({ weekStart }),
    });
  },

  // Grocery checkoffs work EVEN on the static phone view via localStorage!
  toggleGroceryItem: async (data: {
    weekStart: string;
    key: string;
    name: string;
    aisle: GroceryAisle;
    isPerishable: boolean;
    isChecked: boolean;
  }) => {
    if (IS_STATIC_MODE) {
      setLocalChecked(data.weekStart, data.key, data.isChecked);
      const snap = await loadSnapshot();
      const base = snap.weeks[data.weekStart] ?? emptyWeekPlan(data.weekStart);
      return applyLocalChecks(base);
    }
    return request<WeekPlanResponse>('/api/groceries/toggle', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  addManualGrocery: async (data: {
    weekStart: string;
    name: string;
    aisle: GroceryAisle;
    quantityNote?: string;
  }) => {
    if (IS_STATIC_MODE) readOnlyError();
    return request<WeekPlanResponse>('/api/groceries/manual', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  deleteManualGrocery: async (data: { weekStart: string; key: string }) => {
    if (IS_STATIC_MODE) readOnlyError();
    return request<WeekPlanResponse>('/api/groceries/manual', {
      method: 'DELETE',
      body: JSON.stringify(data),
    });
  },
};
