import React, { useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarPlus,
  CheckCircle2,
  ChefHat,
  Clock,
  Flame,
  PackagePlus,
  Snowflake,
  Star,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import type { Recipe } from '../../shared/types';
import { getSpriteSrc } from '../sprites';

interface RecipeDetailModalProps {
  recipe: Recipe | null;
  allRecipes: Recipe[];
  previousRecipe: Recipe | null;
  onBack: () => void;
  onNavigateToRecipe: (recipeId: number) => void;
  onClose: () => void;
  onToggleFavorite: (recipe: Recipe) => void;
  onCook: (recipe: Recipe) => void;
  onRestock: (recipe: Recipe) => void;
  onScheduleToWeek?: (recipe: Recipe) => void;
  onDelete: (recipe: Recipe) => void;
}

export const RecipeDetailModal: React.FC<RecipeDetailModalProps> = ({
  recipe,
  allRecipes,
  previousRecipe,
  onBack,
  onNavigateToRecipe,
  onClose,
  onToggleFavorite,
  onCook,
  onRestock,
  onScheduleToWeek,
  onDelete,
}) => {
  useEffect(() => {
    if (!recipe) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [recipe, onClose]);

  const mealsPoweredByBatch = useMemo(() => {
    if (!recipe || recipe.kind !== 'batch_cook') return [];
    const yieldSlugs = new Set(recipe.yields.map((y) => y.yieldSlug).filter(Boolean));
    const yieldStockIds = new Set(
      recipe.yields.map((y) => y.stockItemId).filter((x): x is number => x !== null),
    );
    return allRecipes.filter(
      (r) =>
        r.kind === 'weeknight' &&
        r.ingredients.some(
          (ing) =>
            (ing.componentSlug && yieldSlugs.has(ing.componentSlug)) ||
            (ing.stockItemId !== null && yieldStockIds.has(ing.stockItemId)),
        ),
    );
  }, [recipe, allRecipes]);

  if (!recipe) return null;

  const isBatch = recipe.kind === 'batch_cook';
  const batchComponents = recipe.ingredients.filter((i) => i.isBatchComponent);
  const freshIngredients = recipe.ingredients.filter((i) => !i.isBatchComponent);

  // Group OR-substitutes together while preserving ingredient order
  const componentBlocks: Array<
    | { type: 'single'; item: (typeof batchComponents)[number] }
    | { type: 'or_group'; group: string; items: typeof batchComponents }
  > = [];
  const seenGroups = new Set<string>();
  for (const ing of batchComponents) {
    if (!ing.altGroup) {
      componentBlocks.push({ type: 'single', item: ing });
    } else if (!seenGroups.has(ing.altGroup)) {
      seenGroups.add(ing.altGroup);
      componentBlocks.push({
        type: 'or_group',
        group: ing.altGroup,
        items: batchComponents.filter((x) => x.altGroup === ing.altGroup),
      });
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#33241C]/45 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-pop relative w-full sm:max-w-2xl max-h-[90vh] overflow-y-auto rounded-t-[26px] sm:rounded-[26px] bg-[#FFFDF8] border-[3px] border-[#44332A] shadow-[6px_6px_0px_rgba(68,51,42,0.9)] p-5 sm:p-6"
      >
        {/* Top bar: optional Back breadcrumb + Favourite Star + Close */}
        <div className="mb-3 flex items-center justify-between gap-2 min-w-0">
          <div className="min-w-0">
            {previousRecipe && (
              <button
                type="button"
                onClick={onBack}
                className="max-w-full inline-flex items-center gap-1 rounded-full bg-[#F5EBDC] hover:bg-[#EBDAC3] border-[1.5px] border-[#44332A] px-2.5 py-1 text-[11px] font-extrabold text-[#44332A] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Back to {previousRecipe.title}</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleFavorite(recipe)}
              className={[
                'inline-flex items-center gap-1 rounded-full border-2 px-3 py-1 text-xs font-extrabold transition cursor-pointer',
                recipe.isFavorite
                  ? 'bg-[#FEF0B2] border-[#44332A] text-[#44332A] ink-shadow-sm'
                  : 'bg-[#FFFDF8] hover:bg-[#FEF6DB] border-[#44332A] text-[#755E52]',
              ].join(' ')}
            >
              <Star
                className={[
                  'w-3.5 h-3.5',
                  recipe.isFavorite ? 'fill-[#F2B125] text-[#44332A]' : '',
                ].join(' ')}
              />
              {recipe.isFavorite ? 'Favourite' : 'Star'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F5EBDC] hover:bg-[#EBDAC3] border-2 border-[#44332A] text-[#44332A] cursor-pointer"
              aria-label="Close recipe details"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Top header with crisp large pixel art dish */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
          <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-[22px] border-[2.5px] border-[#44332A] bg-gradient-to-br from-[#FFF4E0] to-[#F7E5CA] ink-shadow-sm">
            <img
              src={getSpriteSrc(recipe.spriteKey)}
              alt={recipe.title}
              className="pixel-art h-24 w-24 object-contain"
            />
          </div>

          <div className="text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 mb-1.5">
              {!isBatch ? (
                recipe.canMakeNow ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#DFF2E5] border border-[#4D855E] px-2.5 py-0.5 text-xs font-extrabold text-[#2D623E]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Ready from stock
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FCE6E0] border border-[#C96B56] px-2.5 py-0.5 text-xs font-extrabold text-[#9A3C29]">
                    {recipe.stockedSatisfiedCount}/{recipe.stockedRequiredCount} blocks stocked
                  </span>
                )
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F3FB] border border-[#5B98B8] px-2.5 py-0.5 text-xs font-extrabold text-[#255A75]">
                  <ChefHat className="w-3.5 h-3.5" />
                  Weekend Batch Cook
                </span>
              )}
              <span className="rounded-full bg-[#F6EFE6] border border-[#44332A]/25 px-2.5 py-0.5 text-xs font-extrabold text-[#6E5649]">
                {recipe.cuisine}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#F6EFE6] border border-[#44332A]/25 px-2.5 py-0.5 text-xs font-bold text-[#6E5649]">
                <Clock className="w-3.5 h-3.5" />
                {recipe.prepMinutes} mins
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#F6EFE6] border border-[#44332A]/25 px-2.5 py-0.5 text-xs font-bold text-[#6E5649]">
                <Users className="w-3.5 h-3.5" />
                {recipe.servings} {recipe.servings === 1 ? 'serving' : 'servings'}
              </span>
            </div>

            <h2 className="font-display text-2xl font-bold text-[#44332A] leading-tight">
              {recipe.title}
            </h2>
            <p className="mt-1.5 text-sm font-semibold text-[#6E5649] leading-relaxed">
              {recipe.description}
            </p>
          </div>
        </div>

        {/* Defrost note callout */}
        <div className="mt-4 flex items-center gap-2 rounded-[14px] bg-[#EBF6FB] border-2 border-[#7FB4CE] px-3.5 py-2 text-xs font-extrabold text-[#295A73]">
          <Snowflake className="w-4 h-4 shrink-0 text-[#4B8BA8]" />
          <span>{recipe.defrostNote}</span>
        </div>

        {/* Ingredients */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {batchComponents.length > 0 && (
            <div className="min-w-0 overflow-hidden rounded-[16px] bg-[#F5FBF7] border-2 border-[#94C4A3] p-3">
              <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#356344] mb-2">
                From Your Fridge / Freezer
              </h3>
              <ul className="space-y-2.5">
                {componentBlocks.map((block) => {
                  if (block.type === 'single') {
                    const ing = block.item;
                    return (
                      <li key={ing.id} className="min-w-0 flex flex-col gap-1">
                        <div className="flex items-start justify-between gap-2 text-xs font-bold min-w-0">
                          <span className="text-[#44332A] min-w-0 break-words">
                            {ing.amountQty} × {ing.name}
                            {ing.isOptional && (
                              <span className="ml-1 text-[10.5px] font-semibold text-[#8A7162]">
                                (optional)
                              </span>
                            )}
                          </span>
                          <span
                            className={[
                              'shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-extrabold whitespace-nowrap',
                              ing.stockSatisfied
                                ? 'bg-[#D7F0DF] text-[#265736]'
                                : 'bg-[#FBDCD5] text-[#9A3A26]',
                            ].join(' ')}
                          >
                            {ing.stockSatisfied
                              ? `${ing.stockAvailableQty ?? 0} on hand`
                              : '0 in freezer'}
                          </span>
                        </div>

                        {ing.sourceBatchRecipeId && ing.sourceBatchRecipeTitle && (
                          <button
                            type="button"
                            onClick={() => onNavigateToRecipe(ing.sourceBatchRecipeId!)}
                            title={ing.sourceBatchRecipeTitle}
                            className={[
                              'self-start max-w-full min-w-0 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-extrabold transition cursor-pointer',
                              ing.stockSatisfied
                                ? 'bg-white/80 hover:bg-[#E6F3FB] border-[#B6CBBF] text-[#4C725A]'
                                : 'bg-[#FFF3E0] hover:bg-[#FFE3BA] border-[#D98243] text-[#964215]',
                            ].join(' ')}
                          >
                            <ChefHat className="w-3 h-3 shrink-0" />
                            <span className="truncate min-w-0">
                              {ing.stockSatisfied ? 'Batch:' : 'Make batch:'}{' '}
                              {ing.sourceBatchRecipeTitle}
                            </span>
                            <ArrowUpRight className="w-3 h-3 shrink-0" />
                          </button>
                        )}
                      </li>
                    );
                  }

                  const groupSatisfied = block.items.some((i) => i.stockSatisfied);
                  return (
                    <li
                      key={`group-${block.group}`}
                      className={[
                        'min-w-0 rounded-xl border border-dashed p-2 space-y-1.5',
                        groupSatisfied
                          ? 'bg-white/75 border-[#89BA98]'
                          : 'bg-[#FFF5EE] border-[#D98875]',
                      ].join(' ')}
                    >
                      {block.items.map((ing, idx) => (
                        <React.Fragment key={ing.id}>
                          {idx > 0 && (
                            <div className="flex items-center gap-2 py-0.5">
                              <div className="h-[1px] flex-1 bg-[#D2E4D7]" />
                              <span className="rounded-full bg-[#FEF0B2] border border-[#C6A246] px-1.5 py-[1px] text-[9.5px] font-extrabold uppercase tracking-wider text-[#6E4E0D]">
                                or
                              </span>
                              <div className="h-[1px] flex-1 bg-[#D2E4D7]" />
                            </div>
                          )}
                          <div className="min-w-0 flex flex-col gap-1">
                            <div className="flex items-start justify-between gap-2 text-xs font-bold min-w-0">
                              <span className="text-[#44332A] min-w-0 break-words">
                                {ing.amountQty} × {ing.name}
                              </span>
                              <span
                                className={[
                                  'shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold whitespace-nowrap',
                                  ing.stockSatisfied
                                    ? 'bg-[#D7F0DF] text-[#265736]'
                                    : groupSatisfied
                                      ? 'bg-[#EFE8DF] text-[#7A6457]'
                                      : 'bg-[#FBDCD5] text-[#9A3A26]',
                                ].join(' ')}
                              >
                                {ing.stockSatisfied
                                  ? `${ing.stockAvailableQty ?? 0} on hand`
                                  : '0 in freezer'}
                              </span>
                            </div>

                            {ing.sourceBatchRecipeId && ing.sourceBatchRecipeTitle && (
                              <button
                                type="button"
                                onClick={() => onNavigateToRecipe(ing.sourceBatchRecipeId!)}
                                title={ing.sourceBatchRecipeTitle}
                                className={[
                                  'self-start max-w-full min-w-0 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-extrabold transition cursor-pointer',
                                  groupSatisfied
                                    ? 'bg-white/90 hover:bg-[#E6F3FB] border-[#B6CBBF] text-[#4C725A]'
                                    : 'bg-[#FFF3E0] hover:bg-[#FFE3BA] border-[#D98243] text-[#964215]',
                                ].join(' ')}
                              >
                                <ChefHat className="w-3 h-3 shrink-0" />
                                <span className="truncate min-w-0">
                                  Batch: {ing.sourceBatchRecipeTitle}
                                </span>
                                <ArrowUpRight className="w-3 h-3 shrink-0" />
                              </button>
                            )}
                          </div>
                        </React.Fragment>
                      ))}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {freshIngredients.length > 0 && (
            <div
              className={[
                'min-w-0 overflow-hidden rounded-[16px] bg-[#FFF8EC] border-2 border-[#E2CCA9] p-3',
                batchComponents.length === 0 ? 'sm:col-span-2' : '',
              ].join(' ')}
            >
              <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#7A5B36] mb-2">
                {isBatch ? 'Shopping Ingredients' : 'Fresh & Pantry Add-ons'}
              </h3>
              <ul className="space-y-1.5">
                {freshIngredients.map((ing) => (
                  <li key={ing.id} className="flex items-center justify-between gap-2 text-xs font-bold text-[#5A473C]">
                    <span>
                      • {ing.name}
                      {ing.isOptional && (
                        <span className="ml-1 text-[10.5px] font-semibold text-[#967E6F]">(optional)</span>
                      )}
                    </span>
                    <span className="shrink-0 text-[11px] text-[#876F60]">
                      {ing.amountQty} {ing.amountUnit}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Batch Cook Yields + Meals Powered by This Batch */}
        {isBatch && recipe.yields.length > 0 && (
          <div className="mt-3 rounded-[16px] bg-[#E8F6EE] border-2 border-[#5C946E] p-3 space-y-2.5">
            <div>
              <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#2E623F] mb-1.5">
                Stocks Your {recipe.yields.every((y) => y.yieldLocation === 'fridge') ? 'Fridge' : 'Freezer'} With
              </h3>
              <div className="flex flex-wrap gap-2">
                {recipe.yields.map((y) => (
                  <span
                    key={y.id}
                    className="inline-flex items-center gap-1 rounded-full bg-white border-[1.5px] border-[#44332A] px-3 py-1 text-xs font-extrabold text-[#2E623F]"
                  >
                    +{y.yieldQty} {y.stockItemName || y.yieldName || y.yieldUnit} ({y.yieldUnit})
                  </span>
                ))}
              </div>
            </div>

            {mealsPoweredByBatch.length > 0 && (
              <div className="pt-2 border-t border-dashed border-[#96C7A6]">
                <h4 className="font-display text-[11px] font-bold uppercase tracking-wider text-[#3B6F4C] mb-1.5">
                  Weeknight Meals You Can Make With This Batch
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {mealsPoweredByBatch.map((meal) => (
                    <button
                      key={meal.id}
                      type="button"
                      onClick={() => onNavigateToRecipe(meal.id)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFDF8] hover:bg-[#FEF0B2] border-[1.5px] border-[#44332A] pl-1.5 pr-2.5 py-0.5 text-[11px] font-extrabold text-[#44332A] transition cursor-pointer"
                    >
                      <img
                        src={getSpriteSrc(meal.spriteKey)}
                        alt=""
                        className="pixel-art w-5 h-5 object-contain"
                      />
                      <span>{meal.title}</span>
                      <ArrowUpRight className="w-3 h-3 text-[#8A7162]" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Quick Steps */}
        {recipe.steps.length > 0 && (
          <div className="mt-4">
            <h3 className="font-display text-sm font-bold text-[#44332A] mb-2">
              {isBatch ? 'Batch Prep Steps' : 'Quick Assembly Steps'}
            </h3>
            <ol className="space-y-2">
              {recipe.steps.map((step, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm font-semibold text-[#544035]">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FEF0B2] border-[1.5px] border-[#44332A] text-xs font-extrabold text-[#44332A]">
                    {idx + 1}
                  </span>
                  <span className="pt-0.5 leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        )}

        {/* Bottom Actions */}
        <div className="mt-6 pt-4 border-t-2 border-dashed border-[#E4D5C4] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onDelete(recipe)}
            className="inline-flex items-center gap-1.5 rounded-full hover:bg-[#FDECE8] px-3 py-1.5 text-xs font-extrabold text-[#9A3C29] cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {onScheduleToWeek && (
              <button
                type="button"
                onClick={() => onScheduleToWeek(recipe)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F5FC] hover:bg-[#d5ecf9] border-2 border-[#44332A] px-3.5 py-2 text-xs font-extrabold text-[#235670] cursor-pointer"
              >
                <CalendarPlus className="w-3.5 h-3.5" />
                Add to Week
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-full bg-[#FFFDF8] hover:bg-[#F5EBDC] border-2 border-[#44332A] px-4 py-2 text-xs font-extrabold text-[#44332A] cursor-pointer"
            >
              Close
            </button>
            {!isBatch ? (
              <button
                type="button"
                onClick={() => onCook(recipe)}
                disabled={!recipe.canMakeNow}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#D96B43] hover:bg-[#c55b34] disabled:bg-[#DECFC2] disabled:text-[#8E7A6D] text-white border-2 border-[#44332A] px-5 py-2 text-xs font-extrabold ink-shadow-sm cursor-pointer disabled:cursor-not-allowed"
              >
                <Flame className="w-4 h-4" />
                I Cooked This! (-Stock)
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onRestock(recipe)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#5C946E] hover:bg-[#4b7d5b] text-white border-2 border-[#44332A] px-5 py-2 text-xs font-extrabold ink-shadow-sm cursor-pointer"
              >
                <PackagePlus className="w-4 h-4" />
                Batch Done! Stock {recipe.yields.every((y) => y.yieldLocation === 'fridge') ? 'Fridge' : 'Freezer'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
