import React, { useState } from 'react';
import {
  CheckCircle2,
  ChefHat,
  Clock,
  Dices,
  Flame,
  PackagePlus,
  Plus,
  Snowflake,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import type { Recipe, RecipeKind, StockItem } from '../../shared/types';
import { getSpriteSrc } from '../sprites';

interface RecipeMatcherProps {
  recipes: Recipe[];
  stock: StockItem[];
  recipeTab: RecipeKind;
  onChangeTab: (tab: RecipeKind) => void;
  selectedStockIds: number[];
  hoveredStockId: number | null;
  onRemoveSelectedStock: (id: number) => void;
  onClearSelection: () => void;
  onHoverRecipe: (recipe: Recipe | null) => void;
  onSelectRecipe: (recipe: Recipe) => void;
  onToggleFavorite: (recipe: Recipe) => void;
  onQuickCook: (recipe: Recipe) => void;
  onQuickRestock: (recipe: Recipe) => void;
  onAddRecipe: () => void;
  onSurpriseMe: () => void;
}

export const RecipeMatcher: React.FC<RecipeMatcherProps> = ({
  recipes,
  stock,
  recipeTab,
  onChangeTab,
  selectedStockIds,
  hoveredStockId,
  onRemoveSelectedStock,
  onClearSelection,
  onHoverRecipe,
  onSelectRecipe,
  onToggleFavorite,
  onQuickCook,
  onQuickRestock,
  onAddRecipe,
  onSurpriseMe,
}) => {
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const stockById = new Map(stock.map((s) => [s.id, s]));

  // Active filter ids: pinned selections take priority, otherwise live hover preview!
  const isPinnedMode = selectedStockIds.length > 0;
  const activeFilterIds = isPinnedMode
    ? selectedStockIds
    : hoveredStockId !== null
      ? [hoveredStockId]
      : [];

  // In the Fridge Matcher, show recipes matching the active tab & optional favoritesOnly filter.
  // When no fridge item is selected, keep the focus on recipes linked to current stock (or batch cooks).
  const tabRecipes = recipes.filter((r) => {
    if (r.kind !== recipeTab) return false;
    if (favoritesOnly && !r.isFavorite) return false;
    if (recipeTab === 'weeknight' && activeFilterIds.length === 0) {
      // Only show recipes that link to at least one item in your current stock (or are favourited)
      const usesAnyCurrentStock = r.ingredients.some((i) => i.stockItemId !== null);
      if (!usesAnyCurrentStock && !r.isFavorite) return false;
    }
    return true;
  });

  const recipeUsesStock = (r: Recipe, id: number) =>
    r.ingredients.some((i) => i.stockItemId === id) || r.yields.some((y) => y.stockItemId === id);

  let matchedRecipes = tabRecipes;
  let isFallbackAnyMatch = false;

  if (activeFilterIds.length > 0) {
    const exactMatches = tabRecipes.filter((r) =>
      activeFilterIds.every((id) => recipeUsesStock(r, id)),
    );
    if (exactMatches.length > 0) {
      matchedRecipes = exactMatches;
    } else if (activeFilterIds.length > 1) {
      const anyMatches = tabRecipes.filter((r) =>
        activeFilterIds.some((id) => recipeUsesStock(r, id)),
      );
      matchedRecipes = anyMatches;
      isFallbackAnyMatch = true;
    } else {
      matchedRecipes = [];
    }
  }

  // Sort: defrosting -> favourites -> makeable-now -> quickest prep
  const sortedRecipes = [...matchedRecipes].sort((a, b) => {
    if (a.hasDefrostingItem !== b.hasDefrostingItem) return a.hasDefrostingItem ? -1 : 1;
    if (a.isFavorite !== b.isFavorite) return a.isFavorite ? -1 : 1;
    if (a.canMakeNow !== b.canMakeNow) return a.canMakeNow ? -1 : 1;
    return a.prepMinutes - b.prepMinutes;
  });

  const weeknightMatchedTotal = recipes.filter(
    (r) =>
      r.kind === 'weeknight' &&
      (r.isFavorite || r.ingredients.some((i) => i.stockItemId !== null)),
  ).length;
  const batchCount = recipes.filter((r) => r.kind === 'batch_cook').length;
  const readyWeeknightCount = recipes.filter((r) => r.kind === 'weeknight' && r.canMakeNow).length;

  return (
    <div className="flex flex-col gap-3.5">
      {/* Header Controls Card */}
      <div className="hand-card p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {/* Kind Switcher */}
          <div className="inline-flex rounded-full bg-[#F5EBDC] p-1 border-2 border-[#44332A]">
            <button
              type="button"
              onClick={() => onChangeTab('weeknight')}
              className={[
                'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-extrabold transition cursor-pointer',
                recipeTab === 'weeknight'
                  ? 'bg-[#FFFDF8] text-[#44332A] border border-[#44332A] shadow-[1.5px_1.5px_0_rgba(68,51,42,0.7)]'
                  : 'text-[#755E52] hover:text-[#44332A]',
              ].join(' ')}
            >
              <Flame className="w-3.5 h-3.5 text-[#D96B43]" />
              Weeknight Meals
              <span className="rounded-full bg-[#F8E9C4] px-1.5 py-0.5 text-[10px]">
                {weeknightMatchedTotal}
              </span>
            </button>
            <button
              type="button"
              onClick={() => onChangeTab('batch_cook')}
              className={[
                'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-extrabold transition cursor-pointer',
                recipeTab === 'batch_cook'
                  ? 'bg-[#FFFDF8] text-[#44332A] border border-[#44332A] shadow-[1.5px_1.5px_0_rgba(68,51,42,0.7)]'
                  : 'text-[#755E52] hover:text-[#44332A]',
              ].join(' ')}
            >
              <ChefHat className="w-3.5 h-3.5 text-[#5C946E]" />
              Batch Cooks
              <span className="rounded-full bg-[#DDF0E3] px-1.5 py-0.5 text-[10px]">
                {batchCount}
              </span>
            </button>
          </div>

          {/* Right Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setFavoritesOnly((v) => !v)}
              className={[
                'inline-flex items-center gap-1 rounded-full border-2 px-3 py-1.5 text-xs font-extrabold transition cursor-pointer',
                favoritesOnly
                  ? 'bg-[#FEF0B2] border-[#44332A] text-[#44332A] ink-shadow-sm'
                  : 'bg-[#FFFDF8] border-[#D6C5B2] text-[#755E52] hover:border-[#44332A]',
              ].join(' ')}
              title="Toggle showing only favourite recipes"
            >
              <Star
                className={[
                  'w-3.5 h-3.5',
                  favoritesOnly ? 'fill-[#F2B125] text-[#44332A]' : 'text-[#A08A7B]',
                ].join(' ')}
              />
              Favourites
            </button>

            {recipeTab === 'weeknight' && readyWeeknightCount > 0 && (
              <button
                type="button"
                onClick={onSurpriseMe}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF0B2] hover:bg-[#FCE386] active:translate-y-[1px] border-2 border-[#44332A] px-3 py-1.5 text-xs font-extrabold text-[#44332A] ink-shadow-sm transition cursor-pointer"
                title="Pick a random ready-to-cook meal from your stock!"
              >
                <Dices className="w-3.5 h-3.5" />
                Surprise Me
              </button>
            )}
            <button
              type="button"
              onClick={onAddRecipe}
              className="inline-flex items-center gap-1 rounded-full bg-[#5C946E] hover:bg-[#4e805e] active:translate-y-[1px] text-white border-2 border-[#44332A] px-3 py-1.5 text-xs font-extrabold ink-shadow-sm transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 stroke-[3]" />
              New Recipe
            </button>
          </div>
        </div>

        {/* Active Match Status Banner */}
        <div className="mt-3 pt-2.5 border-t border-dashed border-[#DFCEBC] flex flex-wrap items-center justify-between gap-2">
          {activeFilterIds.length > 0 ? (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#755E52]">
                <Sparkles className="w-3.5 h-3.5 text-[#D96B43]" />
                {isPinnedMode ? 'Pinned filter:' : 'Previewing:'}
              </span>
              {activeFilterIds.map((id) => {
                const s = stockById.get(id);
                if (!s) return null;
                return (
                  <span
                    key={id}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF2E4] border-[1.5px] border-[#44332A] px-2.5 py-0.5 text-xs font-extrabold text-[#44332A]"
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-[#44332A]"
                      style={{ backgroundColor: s.accentColor }}
                    />
                    {s.name}
                    {isPinnedMode && (
                      <button
                        type="button"
                        onClick={() => onRemoveSelectedStock(id)}
                        className="ml-0.5 hover:text-[#D96B43] cursor-pointer"
                        aria-label={`Remove ${s.name} filter`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </span>
                );
              })}
              {isPinnedMode && (
                <button
                  type="button"
                  onClick={onClearSelection}
                  className="text-xs font-extrabold text-[#D96B43] hover:underline ml-1 cursor-pointer"
                >
                  Clear all
                </button>
              )}
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#755E52]">
              {recipeTab === 'weeknight' ? (
                <>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E1F3E6] border border-[#5C946E] px-2.5 py-0.5 text-[#356344] font-extrabold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {readyWeeknightCount} meals ready from your stock
                  </span>
                  <span className="hidden sm:inline">
                    Favourites pinned first · Hover or click any pack to filter!
                  </span>
                </>
              ) : (
                <span>
                  Weekend batch recipes restock (or add new!) Souper Cubes straight into your freezer!
                </span>
              )}
            </div>
          )}

          <span className="text-xs font-extrabold text-[#8A7162]">
            {sortedRecipes.length} {sortedRecipes.length === 1 ? 'recipe' : 'recipes'}
          </span>
        </div>

        {isFallbackAnyMatch && (
          <div className="mt-2 rounded-xl bg-[#FEF6DB] border border-[#D8B659] px-3 py-1.5 text-xs font-bold text-[#7A5B14]">
            No single recipe uses all selected packs together — showing recipes that use at least one of them!
          </div>
        )}
      </div>

      {/* Recipe Cards Grid */}
      {sortedRecipes.length === 0 ? (
        <div className="hand-card p-8 text-center flex flex-col items-center gap-3">
          <img
            src={getSpriteSrc('batch-pot')}
            alt=""
            className="w-20 h-20 pixel-art opacity-85"
          />
          <div>
            <h3 className="font-display text-lg font-bold text-[#44332A]">
              No matching {favoritesOnly ? 'favourite ' : ''}
              {recipeTab === 'weeknight' ? 'weeknight meals' : 'batch cooks'} yet
            </h3>
            <p className="mt-1 text-sm font-semibold text-[#755E52] max-w-sm">
              {favoritesOnly
                ? 'Try turning off the Favourites filter to see suggested meal ideas too!'
                : 'Try switching tabs or adding a new recipe using this stocked item!'}
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {favoritesOnly && (
              <button
                type="button"
                onClick={() => setFavoritesOnly(false)}
                className="rounded-full bg-[#FEF0B2] border-2 border-[#44332A] px-4 py-1.5 text-xs font-extrabold text-[#44332A] ink-shadow-sm cursor-pointer"
              >
                Include Suggested Recipes
              </button>
            )}
            {isPinnedMode && (
              <button
                type="button"
                onClick={onClearSelection}
                className="rounded-full bg-[#FFFDF8] hover:bg-[#F5EBDC] border-2 border-[#44332A] px-4 py-1.5 text-xs font-extrabold text-[#44332A] ink-shadow-sm cursor-pointer"
              >
                Show all recipes
              </button>
            )}
            <button
              type="button"
              onClick={onAddRecipe}
              className="rounded-full bg-[#D96B43] hover:bg-[#c85d36] text-white border-2 border-[#44332A] px-4 py-1.5 text-xs font-extrabold ink-shadow-sm cursor-pointer"
            >
              + Create Recipe
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-3.5">
          {sortedRecipes.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              activeFilterIds={activeFilterIds}
              onHoverRecipe={onHoverRecipe}
              onSelect={() => onSelectRecipe(recipe)}
              onToggleFavorite={() => onToggleFavorite(recipe)}
              onQuickCook={() => onQuickCook(recipe)}
              onQuickRestock={() => onQuickRestock(recipe)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const RecipeCard: React.FC<{
  recipe: Recipe;
  activeFilterIds: number[];
  onHoverRecipe: (recipe: Recipe | null) => void;
  onSelect: () => void;
  onToggleFavorite: () => void;
  onQuickCook: () => void;
  onQuickRestock: () => void;
}> = ({
  recipe,
  activeFilterIds,
  onHoverRecipe,
  onSelect,
  onToggleFavorite,
  onQuickCook,
  onQuickRestock,
}) => {
  const isBatch = recipe.kind === 'batch_cook';
  const batchComponents = recipe.ingredients.filter((i) => i.isBatchComponent);
  const freshIngredients = recipe.ingredients.filter((i) => !i.isBatchComponent);

  // Group OR-substitutes into compact chips so cards stay clean and clear
  const chipItems: Array<
    | { type: 'single'; item: (typeof batchComponents)[number] }
    | { type: 'or_group'; group: string; items: typeof batchComponents }
  > = [];
  const seenChipGroups = new Set<string>();
  for (const ing of batchComponents) {
    if (!ing.altGroup) {
      chipItems.push({ type: 'single', item: ing });
    } else if (!seenChipGroups.has(ing.altGroup)) {
      seenChipGroups.add(ing.altGroup);
      chipItems.push({
        type: 'or_group',
        group: ing.altGroup,
        items: batchComponents.filter((x) => x.altGroup === ing.altGroup),
      });
    }
  }

  return (
    <article
      onMouseEnter={() => onHoverRecipe(recipe)}
      onMouseLeave={() => onHoverRecipe(null)}
      className="hand-card hover-bob animate-pop group relative flex flex-col justify-between p-3.5 transition-all hover:-translate-y-0.5 hover:shadow-[5px_5px_0px_rgba(68,51,42,0.88)]"
    >
      {/* Top-right Favourite Star */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggleFavorite();
        }}
        title={recipe.isFavorite ? 'Remove from Favourites' : 'Add to Favourites'}
        aria-label={recipe.isFavorite ? 'Remove from Favourites' : 'Add to Favourites'}
        className={[
          'absolute right-3 top-3 z-20 flex h-7 w-7 items-center justify-center rounded-full border-[1.5px] transition cursor-pointer active:scale-95',
          recipe.isFavorite
            ? 'bg-[#FEF0B2] border-[#44332A] text-[#D8920A] shadow-[1px_1px_0_rgba(68,51,42,0.7)]'
            : 'bg-white/85 border-[#D6C5B2] text-[#B8A392] hover:border-[#44332A] hover:text-[#D8920A]',
        ].join(' ')}
      >
        <Star
          className={[
            'w-3.5 h-3.5',
            recipe.isFavorite ? 'fill-[#F2B125] text-[#44332A]' : '',
          ].join(' ')}
        />
      </button>

      {/* Top section: Pixel Sprite + Title & Meta */}
      <div
        role="button"
        tabIndex={0}
        onClick={onSelect}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect();
          }
        }}
        className="flex gap-3.5 pr-7 cursor-pointer text-left focus:outline-none"
      >
        {/* Cozy Pixel Art Dish Coaster */}
        <div className="relative shrink-0">
          <div className="flex h-[84px] w-[84px] sm:h-[90px] sm:w-[90px] items-center justify-center rounded-[18px] border-2 border-[#44332A] bg-gradient-to-br from-[#FFF6E5] via-[#FFFDF8] to-[#F7E8D0] shadow-[inset_0_2px_0_rgba(255,255,255,0.9)] overflow-hidden">
            <div className="absolute inset-1.5 rounded-[13px] border border-dashed border-[#D8C2A8]/80 pointer-events-none" />
            <img
              src={getSpriteSrc(recipe.spriteKey)}
              alt={recipe.title}
              className="sprite-img pixel-art relative z-10 h-[74px] w-[74px] sm:h-[80px] sm:w-[80px] object-contain drop-shadow-[0_2px_1px_rgba(68,51,42,0.18)]"
            />
          </div>

          {!isBatch && recipe.hasDefrostingItem && (
            <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 whitespace-nowrap inline-flex items-center gap-0.5 rounded-full bg-[#DFF2FF] border-[1.5px] border-[#44332A] px-2 py-0.5 text-[10px] font-extrabold text-[#255b7a] shadow-[1px_1px_0_rgba(68,51,42,0.65)]">
              <Snowflake className="w-2.5 h-2.5" />
              Thawing!
            </span>
          )}
        </div>

        {/* Title & Badges */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-1 mb-1">
            {!isBatch ? (
              recipe.canMakeNow ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#DFF2E5] border border-[#4D855E] px-2 py-0.5 text-[10px] font-extrabold text-[#2D623E]">
                  <CheckCircle2 className="w-3 h-3" />
                  Ready now
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FCE6E0] border border-[#C96B56] px-2 py-0.5 text-[10px] font-extrabold text-[#9A3C29]">
                  {recipe.stockedSatisfiedCount}/{recipe.stockedRequiredCount} in stock
                </span>
              )
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F3FB] border border-[#5B98B8] px-2 py-0.5 text-[10px] font-extrabold text-[#255A75]">
                <ChefHat className="w-3 h-3" />
                Batch Cook
              </span>
            )}

            {!recipe.isFavorite && (
              <span className="rounded-full bg-[#F3EBF9] border border-[#BDA6D6] px-1.5 py-0.5 text-[9.5px] font-extrabold text-[#674A8A]">
                Suggested
              </span>
            )}

            <span className="inline-flex items-center gap-0.5 rounded-full bg-[#F6EFE6] border border-[#44332A]/20 px-1.5 py-0.5 text-[10px] font-bold text-[#6E5649]">
              <Clock className="w-2.5 h-2.5" />
              {recipe.prepMinutes}m
            </span>
          </div>

          <h3 className="font-display text-[16.5px] font-bold leading-snug text-[#44332A] group-hover:text-[#D96B43] transition-colors">
            {recipe.title}
          </h3>

          <p className="mt-1 text-xs font-semibold text-[#755E52] line-clamp-2 leading-relaxed">
            {recipe.description}
          </p>
        </div>
      </div>

      {/* Ingredient / Yield Chips */}
      <div className="mt-3 pt-2.5 border-t border-dashed border-[#E4D5C4] flex flex-col gap-2">
        {!isBatch ? (
          <div className="flex flex-wrap gap-1.5">
            {chipItems.map((entry) => {
              if (entry.type === 'single') {
                const ing = entry.item;
                const isHighlighted =
                  ing.stockItemId !== null && activeFilterIds.includes(ing.stockItemId);
                return (
                  <span
                    key={ing.id}
                    className={[
                      'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-extrabold border',
                      isHighlighted
                        ? 'bg-[#FFE5B8] border-[#D96B43] text-[#44332A] ring-1 ring-[#D96B43]/50'
                        : ing.stockSatisfied
                          ? 'bg-[#EDF7F0] border-[#6FA37F] text-[#2F6140]'
                          : 'bg-[#FFF3EA] border-dashed border-[#D98875] text-[#9E4532]',
                    ].join(' ')}
                    title={
                      ing.stockSatisfied
                        ? 'In stock!'
                        : ing.sourceBatchRecipeTitle
                          ? `Not in stock — batch recipe: ${ing.sourceBatchRecipeTitle}`
                          : 'Not in stock'
                    }
                  >
                    <span>
                      {ing.amountQty}× {ing.name}
                      {!ing.stockSatisfied && ' (0)'}
                    </span>
                  </span>
                );
              }

              const anySatisfied = entry.items.some((i) => i.stockSatisfied);
              const anyHighlighted = entry.items.some(
                (i) => i.stockItemId !== null && activeFilterIds.includes(i.stockItemId),
              );
              const label = entry.items.map((i) => i.name).join(' or ');
              return (
                <span
                  key={`or-${entry.group}`}
                  className={[
                    'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-extrabold border',
                    anyHighlighted
                      ? 'bg-[#FFE5B8] border-[#D96B43] text-[#44332A] ring-1 ring-[#D96B43]/50'
                      : anySatisfied
                        ? 'bg-[#EDF7F0] border-[#6FA37F] text-[#2F6140]'
                        : 'bg-[#FFF3EA] border-dashed border-[#D98875] text-[#9E4532]',
                  ].join(' ')}
                  title={`Either works: ${label}`}
                >
                  <span>
                    {label}
                    {!anySatisfied && ' (0)'}
                  </span>
                </span>
              );
            })}
            {freshIngredients.slice(0, 2).map((ing) => (
              <span
                key={ing.id}
                className="inline-flex items-center rounded-full bg-[#FAF5EE] border border-[#D8C8B8] px-2 py-0.5 text-[10.5px] font-bold text-[#856E60]"
              >
                + {ing.name}
              </span>
            ))}
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-extrabold text-[#5C946E]">Yields:</span>
            {recipe.yields.map((y) => (
              <span
                key={y.id}
                className="inline-flex items-center gap-1 rounded-full bg-[#E1F3E6] border border-[#5C946E] px-2.5 py-0.5 text-[11px] font-extrabold text-[#2E623F]"
              >
                +{y.yieldQty} {y.stockItemName || y.yieldName || y.yieldUnit}
              </span>
            ))}
          </div>
        )}

        {/* Footer actions */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <span className="text-[11px] font-bold text-[#8A7162] truncate">
            {recipe.defrostNote}
          </span>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onSelect}
              className="rounded-full bg-[#FFFDF8] hover:bg-[#F5EBDC] border-[1.5px] border-[#44332A] px-2.5 py-1 text-[11px] font-extrabold text-[#44332A] transition cursor-pointer"
            >
              Details
            </button>

            {!isBatch ? (
              <button
                type="button"
                onClick={onQuickCook}
                disabled={!recipe.canMakeNow}
                className="inline-flex items-center gap-1 rounded-full bg-[#D96B43] hover:bg-[#c55b34] disabled:bg-[#DECFC2] disabled:text-[#8E7A6D] disabled:border-[#9E8B7E] text-white border-[1.5px] border-[#44332A] px-2.5 py-1 text-[11px] font-extrabold shadow-[1.5px_1.5px_0_rgba(68,51,42,0.75)] disabled:shadow-none transition cursor-pointer disabled:cursor-not-allowed"
              >
                <Flame className="w-3 h-3" />
                Cook
              </button>
            ) : (
              <button
                type="button"
                onClick={onQuickRestock}
                className="inline-flex items-center gap-1 rounded-full bg-[#5C946E] hover:bg-[#4c7e5c] text-white border-[1.5px] border-[#44332A] px-2.5 py-1 text-[11px] font-extrabold shadow-[1.5px_1.5px_0_rgba(68,51,42,0.75)] transition cursor-pointer"
              >
                <PackagePlus className="w-3 h-3" />
                Restock
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};
