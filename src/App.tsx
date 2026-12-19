import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  RefreshCw,
  ShoppingBasket,
  Snowflake,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';
import type {
  AutoPlanMode,
  CreateRecipeInput,
  CreateStockInput,
  GroceryAisle,
  GroceryListItem,
  MealSlot,
  Recipe,
  RecipeKind,
  StockItem,
  StockLocation,
  UpdateStockInput,
  WeekPlanResponse,
} from '../shared/types';
import { api, IS_STATIC_MODE } from './api';
import { GroceryList } from './components/GroceryList';
import { IllustratedFridge } from './components/IllustratedFridge';
import { MealPlanner } from './components/MealPlanner';
import { RecipeBook } from './components/RecipeBook';
import { RecipeDetailModal } from './components/RecipeDetailModal';
import { RecipeMatcher } from './components/RecipeMatcher';
import { RecipeModal } from './components/RecipeModal';
import { StockModal } from './components/StockModal';
import { getSpriteSrc } from './sprites';

type PrimaryPage = 'fridge' | 'book' | 'planner' | 'groceries';

function addDaysLocal(dateStr: string, days: number): string {
  const d = new Date(dateStr + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export const App: React.FC = () => {
  const [stock, setStock] = useState<StockItem[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [weekPlan, setWeekPlan] = useState<WeekPlanResponse | null>(null);
  const [activeWeekStart, setActiveWeekStart] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Top-level navigation: Fridge & Matcher, Recipe Book, Weekly Planner, Groceries
  const [page, setPage] = useState<PrimaryPage>('fridge');

  // Interactive matcher state
  const [selectedStockIds, setSelectedStockIds] = useState<number[]>([]);
  const [hoveredStockId, setHoveredStockId] = useState<number | null>(null);
  const [hoveredRecipe, setHoveredRecipe] = useState<Recipe | null>(null);
  const [recipeTab, setRecipeTab] = useState<RecipeKind>('weeknight');

  // Mobile sub-tab inside the Fridge & Matcher page
  const [mobileView, setMobileView] = useState<'fridge' | 'recipes'>('fridge');

  // Modals (with recipe navigation history stack so jumping to a batch cook lets you go back!)
  const [recipeHistory, setRecipeHistory] = useState<number[]>([]);
  const activeRecipeId = recipeHistory.length > 0 ? recipeHistory[recipeHistory.length - 1] : null;
  const previousRecipeId = recipeHistory.length > 1 ? recipeHistory[recipeHistory.length - 2] : null;
  const openRecipe = (id: number) => setRecipeHistory([id]);
  const navigateToRecipe = (id: number) => setRecipeHistory((prev) => [...prev, id]);
  const goBackRecipe = () => setRecipeHistory((prev) => prev.slice(0, -1));
  const closeRecipeModal = () => setRecipeHistory([]);

  const [stockModalOpen, setStockModalOpen] = useState(false);
  const [editingStock, setEditingStock] = useState<StockItem | null>(null);
  const [defaultStockLocation, setDefaultStockLocation] = useState<StockLocation>('freezer');
  const [recipeModalOpen, setRecipeModalOpen] = useState(false);

  // Toast notification
  const [toast, setToast] = useState<string | null>(null);
  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3600);
    return () => clearTimeout(t);
  }, [toast]);

  const loadAll = useCallback(async (weekStartOverride?: string) => {
    try {
      setError(null);
      const targetWeek = weekStartOverride ?? activeWeekStart;
      const [s, r, p] = await Promise.all([
        api.getStock(),
        api.getRecipes(),
        api.getWeekPlan(targetWeek),
      ]);
      setStock(s);
      setRecipes(r);
      setWeekPlan(p);
      setActiveWeekStart(p.weekStart);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load kitchen data');
    } finally {
      setLoading(false);
    }
  }, [activeWeekStart]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleChangeWeek = async (nextWeekStart: string) => {
    setActiveWeekStart(nextWeekStart);
    const p = await api.getWeekPlan(nextWeekStart);
    setWeekPlan(p);
  };

  const highlightedStockIds = useMemo(() => {
    const ids = new Set<number>();
    if (!hoveredRecipe) return ids;
    for (const ing of hoveredRecipe.ingredients) {
      if (ing.stockItemId !== null) ids.add(ing.stockItemId);
    }
    for (const y of hoveredRecipe.yields) {
      if (y.stockItemId !== null) ids.add(y.stockItemId);
    }
    return ids;
  }, [hoveredRecipe]);

  const activeRecipe = useMemo(
    () => recipes.find((r) => r.id === activeRecipeId) ?? null,
    [recipes, activeRecipeId],
  );
  const previousRecipe = useMemo(
    () => recipes.find((r) => r.id === previousRecipeId) ?? null,
    [recipes, previousRecipeId],
  );

  const favCount = useMemo(() => recipes.filter((r) => r.isFavorite).length, [recipes]);

  const uncheckedGroceryCount = useMemo(
    () => (weekPlan?.groceries ?? []).filter((g) => !g.isChecked && !g.alreadyInStock).length,
    [weekPlan],
  );

  const mobileMatchedCount = useMemo(() => {
    const tabRecipes = recipes.filter(
      (r) =>
        r.kind === recipeTab &&
        (recipeTab === 'batch_cook' ||
          selectedStockIds.length > 0 ||
          r.isFavorite ||
          r.ingredients.some((i) => i.stockItemId !== null)),
    );
    if (selectedStockIds.length === 0) return tabRecipes.length;
    const exact = tabRecipes.filter((r) =>
      selectedStockIds.every(
        (id) =>
          r.ingredients.some((i) => i.stockItemId === id) ||
          r.yields.some((y) => y.stockItemId === id),
      ),
    );
    if (exact.length > 0) return exact.length;
    return tabRecipes.filter((r) =>
      selectedStockIds.some(
        (id) =>
          r.ingredients.some((i) => i.stockItemId === id) ||
          r.yields.some((y) => y.stockItemId === id),
      ),
    ).length;
  }, [recipes, recipeTab, selectedStockIds]);

  const handleToggleSelectStock = (id: number) => {
    setSelectedStockIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const runMutation = useCallback(
    async (fn: () => Promise<void>) => {
      try {
        await fn();
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Action failed');
      }
    },
    [showToast],
  );

  const handleAdjustQuantity = async (item: StockItem, delta: number) =>
    runMutation(async () => {
      const nextQty = Math.max(0, Number((item.quantity + delta).toFixed(2)));
      await api.updateStock(item.id, { quantity: nextQty });
      await loadAll();
    });

  const handleToggleDefrost = async (item: StockItem, delta: number) =>
    runMutation(async () => {
      const nextDefrost = Math.max(
        0,
        Math.min(item.quantity, Number((item.defrostingQty + delta).toFixed(2))),
      );
      await api.updateStock(item.id, { defrostingQty: nextDefrost });
      await loadAll();
      if (delta > 0) {
        showToast(`Moved 1× ${item.name} to the Fridge Defrosting Shelf!`);
      } else {
        showToast(`Returned 1× ${item.name} back to the Freezer.`);
      }
    });

  const handleCreateStock = async (input: CreateStockInput) =>
    runMutation(async () => {
      const created = await api.createStock(input);
      await loadAll();
      showToast(`Added ${created.name} to your ${created.location}!`);
    });

  const handleUpdateStock = async (id: number, input: UpdateStockInput) =>
    runMutation(async () => {
      const updated = await api.updateStock(id, input);
      await loadAll();
      showToast(`Updated ${updated.name}.`);
    });

  const handleDeleteStock = async (id: number) =>
    runMutation(async () => {
      await api.deleteStock(id);
      setSelectedStockIds((prev) => prev.filter((x) => x !== id));
      await loadAll();
      showToast('Removed pack from stock.');
    });

  const handleCreateRecipe = async (input: CreateRecipeInput) =>
    runMutation(async () => {
      const created = await api.createRecipe(input);
      await loadAll();
      setRecipeTab(created.kind);
      showToast(`Saved "${created.title}" to your Recipe Book!`);
    });

  const handleToggleFavorite = async (recipe: Recipe) => {
    if (IS_STATIC_MODE) {
      showToast('Read-only phone view — edit favourites on your computer!');
      return;
    }
    const nextFav = !recipe.isFavorite;
    setRecipes((prev) =>
      prev.map((r) => (r.id === recipe.id ? { ...r, isFavorite: nextFav } : r)),
    );
    try {
      await api.updateRecipe(recipe.id, { isFavorite: nextFav });
      showToast(
        nextFav
          ? `★ Added "${recipe.title}" to Favourites!`
          : `Removed "${recipe.title}" from Favourites.`,
      );
    } catch {
      await loadAll();
    }
  };

  const handleCookRecipe = async (recipe: Recipe) =>
    runMutation(async () => {
      const result = await api.cookRecipe(recipe.id);
      setStock(result.stock);
      setRecipes(result.recipes);
      if (activeWeekStart) {
        setWeekPlan(await api.getWeekPlan(activeWeekStart));
      }
      closeRecipeModal();
      const summary = result.used.map((u) => `-${u.deducted} ${u.name}`).join(', ');
      showToast(summary ? `Cooked ${recipe.title}! (${summary})` : `Cooked ${recipe.title}!`);
    });

  const handleRestockBatch = async (recipe: Recipe) =>
    runMutation(async () => {
      const result = await api.restockFromBatch(recipe.id);
      setStock(result.stock);
      setRecipes(result.recipes);
      if (activeWeekStart) {
        setWeekPlan(await api.getWeekPlan(activeWeekStart));
      }
      if (recipeHistory.length > 1) {
        goBackRecipe();
      } else {
        closeRecipeModal();
      }
      const summary = result.added
        .map((a) => `+${a.added} ${a.name}${a.created ? ' (new pack!)' : ''}`)
        .join(', ');
      showToast(summary ? `Freezer stocked! (${summary})` : `Restocked from ${recipe.title}!`);
    });

  const handleDeleteRecipe = async (recipe: Recipe) =>
    runMutation(async () => {
      await api.deleteRecipe(recipe.id);
      closeRecipeModal();
      await loadAll();
      showToast(`Deleted "${recipe.title}".`);
    });

  const handleSurpriseMe = () => {
    const candidates = recipes.filter((r) => r.kind === 'weeknight' && r.canMakeNow);
    if (candidates.length === 0) return;
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    openRecipe(pick.id);
    showToast(`Freezer Roulette picked: ${pick.title}!`);
  };

  const handleResetDemo = async () => {
    const res = await api.resetDemo();
    setStock(res.stock);
    setRecipes(res.recipes);
    setSelectedStockIds([]);
    const p = await api.getWeekPlan(activeWeekStart);
    setWeekPlan(p);
    showToast('Reset to your starter stock & Recipe Book!');
  };

  // --- V2 Planner & Grocery Handlers ---
  const handleAddPlanEntry = async (planDate: string, slot: MealSlot, recipeId: number) =>
    runMutation(async () => {
      const p = await api.addPlanEntry({ planDate, slot, recipeId });
      setWeekPlan(p);
      setActiveWeekStart(p.weekStart);
      const r = recipes.find((x) => x.id === recipeId);
      showToast(`Scheduled "${r?.title ?? 'meal'}" on your weekly plan!`);
    });

  const handleScheduleRecipeToNextOpenSlot = async (recipe: Recipe) =>
    runMutation(async () => {
      if (!weekPlan) return;
      let targetDate = weekPlan.weekStart;
      let slot: MealSlot = recipe.kind === 'batch_cook' ? 'batch_cook' : 'dinner';

      if (recipe.kind === 'batch_cook') {
        const sun = addDaysLocal(weekPlan.weekStart, 6);
        const sat = addDaysLocal(weekPlan.weekStart, 5);
        const hasSun = weekPlan.entries.some((e) => e.planDate === sun && e.slot === 'batch_cook');
        targetDate = hasSun ? sat : sun;
      } else {
        let found = false;
        for (let i = 0; i < 7; i++) {
          const d = addDaysLocal(weekPlan.weekStart, i);
          if (!weekPlan.entries.some((e) => e.planDate === d && e.slot === 'dinner')) {
            targetDate = d;
            found = true;
            break;
          }
        }
        if (!found) {
          slot = 'lunch';
        }
      }

      const p = await api.addPlanEntry({ planDate: targetDate, slot, recipeId: recipe.id });
      setWeekPlan(p);
      setActiveWeekStart(p.weekStart);
      showToast(`Scheduled "${recipe.title}" on your weekly plan!`);
      closeRecipeModal();
    });

  const handleDeletePlanEntry = async (entryId: number) =>
    runMutation(async () => {
      const p = await api.deletePlanEntry(entryId);
      setWeekPlan(p);
      showToast('Removed from weekly plan.');
    });

  const handleCompletePlanEntry = async (entryId: number) =>
    runMutation(async () => {
      const res = await api.completePlanEntry(entryId);
      setWeekPlan(res.plan);
      setStock(res.stock);
      setRecipes(res.recipes);
      showToast(res.summary ? `Done! (${res.summary})` : 'Marked complete!');
    });

  const handleSuggestWeek = async (mode: AutoPlanMode, replaceExisting: boolean) =>
    runMutation(async () => {
      if (!weekPlan) return;
      const p = await api.suggestWeekPlan({
        weekStart: weekPlan.weekStart,
        mode,
        replaceExisting,
      });
      setWeekPlan(p);
      showToast(
        `Planned ${p.variety.uniqueRecipes} varied meals across ${p.variety.uniqueCuisines} cuisines (${p.variety.sharedPerishablesCount} shared perishables)!`,
      );
    });

  const handleClearWeek = async () =>
    runMutation(async () => {
      if (!weekPlan) return;
      const p = await api.clearWeekPlan(weekPlan.weekStart);
      setWeekPlan(p);
      showToast('Cleared this week’s meal plan.');
    });

  const handleToggleGrocery = async (item: GroceryListItem) =>
    runMutation(async () => {
      if (!weekPlan) return;
      const p = await api.toggleGroceryItem({
        weekStart: weekPlan.weekStart,
        key: item.key,
        name: item.name,
        aisle: item.aisle,
        isPerishable: item.isPerishable,
        isChecked: !item.isChecked,
      });
      setWeekPlan(p);
    });

  const handleAddManualGrocery = async (name: string, aisle: GroceryAisle, quantityNote?: string) =>
    runMutation(async () => {
      if (!weekPlan) return;
      const p = await api.addManualGrocery({
        weekStart: weekPlan.weekStart,
        name,
        aisle,
        quantityNote,
      });
      setWeekPlan(p);
      showToast(`Added "${name}" to your grocery list.`);
    });

  const handleDeleteManualGrocery = async (key: string) =>
    runMutation(async () => {
      if (!weekPlan) return;
      const p = await api.deleteManualGrocery({ weekStart: weekPlan.weekStart, key });
      setWeekPlan(p);
    });

  return (
    <div
      className={[
        'flex flex-col',
        page === 'fridge' ? 'min-h-screen lg:h-screen lg:overflow-hidden' : 'min-h-screen',
      ].join(' ')}
    >
      {/* Top Cozy Kitchen Nav */}
      <header className="sticky top-0 z-30 border-b-[2.5px] border-[#44332A] bg-[#FFF8EE]/95 backdrop-blur-sm">
        <div className="mx-auto max-w-[1380px] px-3 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
          {/* Brand */}
          <button
            type="button"
            onClick={() => setPage('fridge')}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-[14px] bg-[#D3ECE0] border-2 border-[#44332A] ink-shadow-sm overflow-hidden">
              <img
                src={getSpriteSrc('hot-pot')}
                alt="FridgeNook"
                className="pixel-art h-8 w-8 object-contain"
              />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold leading-none text-[#44332A] tracking-tight">
                FridgeNook
              </h1>
              <p className="font-hand text-[15px] font-bold leading-none text-[#7B6254] mt-0.5">
                freezer stock, planner &amp; groceries
              </p>
            </div>
          </button>

          {/* Primary 4-Page Nav */}
          <nav className="order-3 md:order-2 w-full md:w-auto flex items-center justify-between sm:justify-center gap-1.5 sm:gap-2 overflow-x-auto pb-0.5 md:pb-0">
            <button
              type="button"
              onClick={() => setPage('fridge')}
              className={[
                'inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-xs font-extrabold transition cursor-pointer shrink-0',
                page === 'fridge'
                  ? 'bg-[#D3ECE0] border-[#44332A] text-[#44332A] ink-shadow-sm'
                  : 'bg-[#FFFDF8] border-[#D5C3B0] text-[#755E52] hover:border-[#44332A] hover:text-[#44332A]',
              ].join(' ')}
            >
              <Snowflake className="w-3.5 h-3.5 text-[#3B7C9C]" />
              <span>Fridge</span>
            </button>

            <button
              type="button"
              onClick={() => setPage('book')}
              className={[
                'inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-xs font-extrabold transition cursor-pointer shrink-0',
                page === 'book'
                  ? 'bg-[#FEF0B2] border-[#44332A] text-[#44332A] ink-shadow-sm'
                  : 'bg-[#FFFDF8] border-[#D5C3B0] text-[#755E52] hover:border-[#44332A] hover:text-[#44332A]',
              ].join(' ')}
            >
              <BookOpen className="w-3.5 h-3.5 text-[#A56A10]" />
              <span>Recipes</span>
              <span className="hidden sm:inline rounded-full bg-[#44332A]/10 px-1.5 py-0.5 text-[10px]">
                {recipes.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setPage('planner')}
              className={[
                'inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-xs font-extrabold transition cursor-pointer shrink-0',
                page === 'planner'
                  ? 'bg-[#FFE3D3] border-[#44332A] text-[#44332A] ink-shadow-sm'
                  : 'bg-[#FFFDF8] border-[#D5C3B0] text-[#755E52] hover:border-[#44332A] hover:text-[#44332A]',
              ].join(' ')}
            >
              <CalendarDays className="w-3.5 h-3.5 text-[#C85A3B]" />
              <span>Planner</span>
              {(weekPlan?.entries.length ?? 0) > 0 && (
                <span className="rounded-full bg-[#44332A]/10 px-1.5 py-0.5 text-[10px]">
                  {weekPlan?.entries.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setPage('groceries')}
              className={[
                'inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-xs font-extrabold transition cursor-pointer shrink-0',
                page === 'groceries'
                  ? 'bg-[#E3F4E8] border-[#44332A] text-[#44332A] ink-shadow-sm'
                  : 'bg-[#FFFDF8] border-[#D5C3B0] text-[#755E52] hover:border-[#44332A] hover:text-[#44332A]',
              ].join(' ')}
            >
              <ShoppingBasket className="w-3.5 h-3.5 text-[#438056]" />
              <span>Groceries</span>
              {uncheckedGroceryCount > 0 && (
                <span className="rounded-full bg-[#5C946E] text-white px-1.5 py-0.5 text-[10px] leading-none">
                  {uncheckedGroceryCount}
                </span>
              )}
            </button>
          </nav>

          {/* Right Quick Reset (or Static Snapshot badge on GitHub Pages) */}
          {IS_STATIC_MODE ? (
            <span
              className="order-2 md:order-3 inline-flex items-center gap-1.5 rounded-full bg-[#F5EBDC] border-2 border-[#44332A]/70 px-3 py-1.5 text-[11px] font-extrabold text-[#5E493D]"
              title="Read-only GitHub Pages snapshot (grocery checkoffs save locally on your phone!)"
            >
              Read-only view
            </span>
          ) : (
            <button
              type="button"
              onClick={handleResetDemo}
              className="order-2 md:order-3 inline-flex items-center gap-1.5 rounded-full bg-[#FFFDF8] hover:bg-[#F5EBDC] border-2 border-[#44332A] px-2.5 sm:px-3 py-1.5 text-xs font-extrabold text-[#5E493D] ink-shadow-sm transition cursor-pointer"
              title={`Restore starter stock & ${favCount} favourites`}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Reset Starter</span>
            </button>
          )}
        </div>

        {/* Mobile Sub-Switcher when on Fridge & Matcher page (< lg) */}
        {page === 'fridge' && (
          <div className="lg:hidden border-t border-dashed border-[#DFCEBC] px-3 py-2 bg-[#FFFDF8]">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMobileView('fridge')}
                className={[
                  'inline-flex items-center justify-center gap-1.5 rounded-full border-2 py-1.5 text-xs font-extrabold transition cursor-pointer',
                  mobileView === 'fridge'
                    ? 'bg-[#D3ECE0] border-[#44332A] text-[#44332A] ink-shadow-sm'
                    : 'bg-[#FAF3E8] border-[#D8C7B5] text-[#755E52]',
                ].join(' ')}
              >
                <Snowflake className="w-3.5 h-3.5" />
                Fridge &amp; Freezer ({stock.length})
              </button>
              <button
                type="button"
                onClick={() => setMobileView('recipes')}
                className={[
                  'inline-flex items-center justify-center gap-1.5 rounded-full border-2 py-1.5 text-xs font-extrabold transition cursor-pointer',
                  mobileView === 'recipes'
                    ? 'bg-[#FEF0B2] border-[#44332A] text-[#44332A] ink-shadow-sm'
                    : 'bg-[#FAF3E8] border-[#D8C7B5] text-[#755E52]',
                ].join(' ')}
              >
                <UtensilsCrossed className="w-3.5 h-3.5" />
                Matched Meals ({mobileMatchedCount})
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main
        className={[
          'mx-auto w-full max-w-[1380px] flex-1 px-3 sm:px-6',
          page === 'fridge'
            ? 'py-4 lg:py-4 pb-20 lg:pb-4 lg:min-h-0 lg:overflow-hidden flex flex-col'
            : 'py-4 sm:py-6 pb-20 lg:pb-8',
        ].join(' ')}
      >
        {loading ? (
          <div className="hand-card p-10 text-center">
            <img
              src={getSpriteSrc('batch-pot')}
              alt=""
              className="mx-auto h-16 w-16 pixel-art animate-bounce"
            />
            <p className="mt-3 font-display text-lg font-bold text-[#44332A]">
              Opening your kitchen...
            </p>
          </div>
        ) : error ? (
          <div className="hand-card p-6 text-center text-[#9A3C29]">
            <p className="font-display text-lg font-bold">Could not load kitchen stock</p>
            <p className="mt-1 text-sm font-semibold">{error}</p>
            <button
              type="button"
              onClick={() => loadAll()}
              className="mt-3 rounded-full bg-[#D96B43] text-white border-2 border-[#44332A] px-4 py-1.5 text-xs font-extrabold cursor-pointer"
            >
              Try Again
            </button>
          </div>
        ) : page === 'book' ? (
          <RecipeBook
            recipes={recipes}
            onSelectRecipe={(r) => openRecipe(r.id)}
            onToggleFavorite={handleToggleFavorite}
            onQuickCook={handleCookRecipe}
            onQuickRestock={handleRestockBatch}
            onAddRecipe={() => setRecipeModalOpen(true)}
          />
        ) : page === 'planner' ? (
          <MealPlanner
            plan={weekPlan}
            recipes={recipes}
            stock={stock}
            onChangeWeek={handleChangeWeek}
            onAddEntry={handleAddPlanEntry}
            onDeleteEntry={handleDeletePlanEntry}
            onCompleteEntry={handleCompletePlanEntry}
            onSuggestWeek={handleSuggestWeek}
            onClearWeek={handleClearWeek}
            onThawStock={(st) => handleToggleDefrost(st, 1)}
            onOpenRecipe={(id) => openRecipe(id)}
            onGoToGroceries={() => setPage('groceries')}
          />
        ) : page === 'groceries' ? (
          <GroceryList
            plan={weekPlan}
            onChangeWeek={handleChangeWeek}
            onToggleItem={handleToggleGrocery}
            onAddManual={handleAddManualGrocery}
            onDeleteManual={handleDeleteManualGrocery}
            onGoToPlanner={() => setPage('planner')}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start lg:items-stretch lg:flex-1 lg:min-h-0">
            {/* LEFT-HAND SIDE: Soft Hand-Drawn Illustrated Fridge & Freezer */}
            <section
              className={[
                'lg:col-span-5 lg:h-full lg:overflow-y-auto lg:px-1 lg:pr-3 lg:pt-0.5 lg:pb-6',
                mobileView === 'fridge' ? 'block' : 'hidden lg:block',
              ].join(' ')}
            >
              <IllustratedFridge
                stock={stock}
                selectedIds={selectedStockIds}
                hoveredId={hoveredStockId}
                highlightedStockIds={highlightedStockIds}
                onHoverStart={setHoveredStockId}
                onHoverEnd={() => setHoveredStockId(null)}
                onToggleSelect={handleToggleSelectStock}
                onClearSelection={() => setSelectedStockIds([])}
                onAdjustQuantity={handleAdjustQuantity}
                onToggleDefrost={handleToggleDefrost}
                onEditStock={(item) => {
                  setEditingStock(item);
                  setDefaultStockLocation(item.location);
                  setStockModalOpen(true);
                }}
                onAddStock={(loc = 'freezer') => {
                  setEditingStock(null);
                  setDefaultStockLocation(loc);
                  setStockModalOpen(true);
                }}
              />
            </section>

            {/* RIGHT-HAND SIDE: Pixel-Art Recipe Matcher */}
            <section
              className={[
                'lg:col-span-7 lg:h-full lg:overflow-y-auto lg:px-1 lg:pr-3 lg:pt-0.5 lg:pb-6',
                mobileView === 'recipes' ? 'block' : 'hidden lg:block',
              ].join(' ')}
            >
              <RecipeMatcher
                recipes={recipes}
                stock={stock}
                recipeTab={recipeTab}
                onChangeTab={setRecipeTab}
                selectedStockIds={selectedStockIds}
                hoveredStockId={hoveredStockId}
                onRemoveSelectedStock={(id) =>
                  setSelectedStockIds((prev) => prev.filter((x) => x !== id))
                }
                onClearSelection={() => setSelectedStockIds([])}
                onHoverRecipe={setHoveredRecipe}
                onSelectRecipe={(r) => openRecipe(r.id)}
                onToggleFavorite={handleToggleFavorite}
                onQuickCook={handleCookRecipe}
                onQuickRestock={handleRestockBatch}
                onAddRecipe={() => setRecipeModalOpen(true)}
                onSurpriseMe={handleSurpriseMe}
              />
            </section>
          </div>
        )}
      </main>

      {/* Mobile Floating "View Matched Meals" Pill when packs are pinned in Fridge view */}
      {page === 'fridge' && mobileView === 'fridge' && selectedStockIds.length > 0 && (
        <div className="lg:hidden fixed bottom-4 inset-x-4 z-40 flex justify-center pointer-events-none">
          <button
            type="button"
            onClick={() => setMobileView('recipes')}
            className="pointer-events-auto animate-pop inline-flex items-center gap-2 rounded-full bg-[#D96B43] text-white border-[2.5px] border-[#44332A] px-5 py-2.5 text-sm font-extrabold ink-shadow cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>
              View {mobileMatchedCount} matching {mobileMatchedCount === 1 ? 'meal' : 'meals'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-4 sm:right-6 z-50 animate-pop">
          <div className="inline-flex items-center gap-2 rounded-2xl bg-[#44332A] text-[#FFFDF8] border-2 border-[#FFF8EE] px-4 py-2.5 text-xs sm:text-sm font-extrabold shadow-lg max-w-sm">
            <CheckCircle2 className="w-4 h-4 text-[#9BE0B0] shrink-0" />
            <span>{toast}</span>
          </div>
        </div>
      )}

      {/* Modals */}
      <RecipeDetailModal
        recipe={activeRecipe}
        allRecipes={recipes}
        previousRecipe={previousRecipe}
        onBack={goBackRecipe}
        onNavigateToRecipe={navigateToRecipe}
        onClose={closeRecipeModal}
        onToggleFavorite={handleToggleFavorite}
        onCook={handleCookRecipe}
        onRestock={handleRestockBatch}
        onScheduleToWeek={handleScheduleRecipeToNextOpenSlot}
        onDelete={handleDeleteRecipe}
      />

      <StockModal
        open={stockModalOpen}
        editingItem={editingStock}
        defaultLocation={defaultStockLocation}
        onClose={() => setStockModalOpen(false)}
        onCreate={handleCreateStock}
        onUpdate={handleUpdateStock}
        onDelete={handleDeleteStock}
      />

      <RecipeModal
        open={recipeModalOpen}
        defaultKind={recipeTab}
        stock={stock}
        onClose={() => setRecipeModalOpen(false)}
        onCreate={handleCreateRecipe}
      />
    </div>
  );
};

export default App;
