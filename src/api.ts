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
  getStock: () => request<StockItem[]>('/api/stock'),
  createStock: (data: CreateStockInput) =>
    request<StockItem>('/api/stock', { method: 'POST', body: JSON.stringify(data) }),
  updateStock: (id: number, data: UpdateStockInput) =>
    request<StockItem>(`/api/stock/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteStock: (id: number) =>
    request<{ deleted: boolean; id: number }>(`/api/stock/${id}`, { method: 'DELETE' }),

  getRecipes: () => request<Recipe[]>('/api/recipes'),
  createRecipe: (data: CreateRecipeInput) =>
    request<Recipe>('/api/recipes', { method: 'POST', body: JSON.stringify(data) }),
  updateRecipe: (id: number, data: UpdateRecipeInput) =>
    request<Recipe>(`/api/recipes/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteRecipe: (id: number) =>
    request<{ deleted: boolean; id: number }>(`/api/recipes/${id}`, { method: 'DELETE' }),
  cookRecipe: (id: number, multiplier = 1) =>
    request<{
      ok: boolean;
      used: Array<{ stockItemId: number; name: string; deducted: number }>;
      stock: StockItem[];
      recipes: Recipe[];
    }>(`/api/recipes/${id}/cook`, { method: 'POST', body: JSON.stringify({ multiplier }) }),
  restockFromBatch: (id: number) =>
    request<{
      ok: boolean;
      added: Array<{ stockItemId: number; name: string; added: number; created?: boolean }>;
      stock: StockItem[];
      recipes: Recipe[];
    }>(`/api/recipes/${id}/restock`, { method: 'POST' }),

  getLogs: () => request<CookLogEntry[]>('/api/logs'),
  resetDemo: () =>
    request<{ ok: boolean; stock: StockItem[]; recipes: Recipe[] }>('/api/reset-demo', {
      method: 'POST',
    }),

  // --- V2: Weekly Meal Prep Calendar & Smart Groceries ---
  getWeekPlan: (weekStart?: string) =>
    request<WeekPlanResponse>(
      weekStart ? `/api/plan?weekStart=${encodeURIComponent(weekStart)}` : '/api/plan',
    ),
  addPlanEntry: (data: { planDate: string; slot: MealSlot; recipeId: number; notes?: string }) =>
    request<WeekPlanResponse>('/api/plan', { method: 'POST', body: JSON.stringify(data) }),
  deletePlanEntry: (id: number) =>
    request<WeekPlanResponse>(`/api/plan/${id}`, { method: 'DELETE' }),
  completePlanEntry: (id: number) =>
    request<{
      ok: boolean;
      summary: string;
      plan: WeekPlanResponse;
      stock: StockItem[];
      recipes: Recipe[];
    }>(`/api/plan/${id}/complete`, { method: 'POST' }),
  suggestWeekPlan: (data: { weekStart: string; mode: AutoPlanMode; replaceExisting?: boolean }) =>
    request<WeekPlanResponse>('/api/plan/suggest-week', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  clearWeekPlan: (weekStart: string) =>
    request<WeekPlanResponse>('/api/plan/clear-week', {
      method: 'POST',
      body: JSON.stringify({ weekStart }),
    }),

  toggleGroceryItem: (data: {
    weekStart: string;
    key: string;
    name: string;
    aisle: GroceryAisle;
    isPerishable: boolean;
    isChecked: boolean;
  }) =>
    request<WeekPlanResponse>('/api/groceries/toggle', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  addManualGrocery: (data: {
    weekStart: string;
    name: string;
    aisle: GroceryAisle;
    quantityNote?: string;
  }) =>
    request<WeekPlanResponse>('/api/groceries/manual', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  deleteManualGrocery: (data: { weekStart: string; key: string }) =>
    request<WeekPlanResponse>('/api/groceries/manual', {
      method: 'DELETE',
      body: JSON.stringify(data),
    }),
};
