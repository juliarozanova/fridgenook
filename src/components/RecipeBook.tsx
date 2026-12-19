import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChefHat,
  Clock,
  Flame,
  PackagePlus,
  Plus,
  Search,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import type { Recipe } from '../../shared/types';
import { getSpriteSrc } from '../sprites';

type BookShelfFilter = 'all' | 'favorites' | 'suggested' | 'weeknight' | 'batch_cook';

interface RecipeBookProps {
  recipes: Recipe[];
  onSelectRecipe: (recipe: Recipe) => void;
  onToggleFavorite: (recipe: Recipe) => void;
  onQuickCook: (recipe: Recipe) => void;
  onQuickRestock: (recipe: Recipe) => void;
  onAddRecipe: () => void;
}

export const RecipeBook: React.FC<RecipeBookProps> = ({
  recipes,
  onSelectRecipe,
  onToggleFavorite,
  onQuickCook,
  onQuickRestock,
  onAddRecipe,
}) => {
  const [shelf, setShelf] = useState<BookShelfFilter>('all');
  const [cuisineFilter, setCuisineFilter] = useState<string>('All');
  const [readyOnly, setReadyOnly] = useState(false);
  const [query, setQuery] = useState('');

  const favCount = useMemo(() => recipes.filter((r) => r.isFavorite).length, [recipes]);
  const suggestedCount = useMemo(() => recipes.filter((r) => !r.isFavorite).length, [recipes]);
  const weeknightCount = useMemo(() => recipes.filter((r) => r.kind === 'weeknight').length, [recipes]);
  const batchCount = useMemo(() => recipes.filter((r) => r.kind === 'batch_cook').length, [recipes]);

  const cuisines = useMemo(() => {
    const set = new Set<string>();
    for (const r of recipes) {
      if (r.cuisine) set.add(r.cuisine);
    }
    return ['All', ...Array.from(set).sort()];
  }, [recipes]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return recipes.filter((r) => {
      if (shelf === 'favorites' && !r.isFavorite) return false;
      if (shelf === 'suggested' && r.isFavorite) return false;
      if (shelf === 'weeknight' && r.kind !== 'weeknight') return false;
      if (shelf === 'batch_cook' && r.kind !== 'batch_cook') return false;
      if (cuisineFilter !== 'All' && r.cuisine !== cuisineFilter) return false;
      if (readyOnly && (r.kind !== 'weeknight' || !r.canMakeNow)) return false;
      if (q) {
        const hay = [
          r.title,
          r.description,
          r.cuisine,
          ...r.tags,
          ...r.ingredients.map((i) => i.name),
          ...r.yields.map((y) => y.stockItemName || y.yieldName || ''),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [recipes, shelf, cuisineFilter, readyOnly, query]);

  const favoriteSection = useMemo(
    () => filtered.filter((r) => r.isFavorite),
    [filtered],
  );
  const suggestedSection = useMemo(
    () => filtered.filter((r) => !r.isFavorite),
    [filtered],
  );

  const showGroupedSections = shelf === 'all' || shelf === 'weeknight' || shelf === 'batch_cook';

  const hasActiveSearchOrSubfilter = query.trim() !== '' || cuisineFilter !== 'All' || readyOnly;

  return (
    <div className="flex flex-col gap-5">
      {/* Cozy Illustrated Recipe Book Cover / Header */}
      <div className="relative rounded-[26px] border-[3px] border-[#44332A] bg-gradient-to-br from-[#FFFDF7] via-[#FFF6E6] to-[#F8EAD3] p-4 sm:p-6 shadow-[5px_5px_0px_rgba(68,51,42,0.88)] overflow-hidden">
        {/* Cute stitched spine accent along left side */}
        <div className="pointer-events-none absolute left-2.5 top-4 bottom-4 w-0 border-l-2 border-dashed border-[#C7AE94]" />

        <div className="pl-3 sm:pl-4 flex flex-col gap-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[16px] bg-[#FEF0B2] border-2 border-[#44332A] ink-shadow-sm">
                <BookOpen className="w-6 h-6 text-[#8C5B10]" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-2xl font-bold text-[#44332A] leading-tight">
                    My Kitchen Recipe Book
                  </h2>
                  <span className="rounded-full bg-[#FFE9A8] border-[1.5px] border-[#44332A] px-2.5 py-0.5 text-xs font-extrabold text-[#6E490A]">
                    ★ {favCount} Favourites
                  </span>
                  <span className="rounded-full bg-[#E1F3E6] border-[1.5px] border-[#44332A] px-2.5 py-0.5 text-xs font-extrabold text-[#2D623E]">
                    +{suggestedCount} Suggested Ideas
                  </span>
                </div>
                <p className="mt-1 font-hand text-[19px] font-bold text-[#755E52] leading-snug">
                  Star your go-to favourites or explore new Souper Cube &amp; flat-pack meal prep ideas!
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onAddRecipe}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#5C946E] hover:bg-[#4d7f5d] active:translate-y-[1px] text-white border-2 border-[#44332A] px-4 py-2 text-xs font-extrabold ink-shadow-sm transition cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              Write New Recipe
            </button>
          </div>

          {/* Bookmark Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: 'All Recipes', count: recipes.length, bg: 'bg-[#FFFDF8]' },
                { id: 'favorites', label: '★ Favourites', count: favCount, bg: 'bg-[#FEF0B2]' },
                { id: 'suggested', label: '✨ Suggested Ideas', count: suggestedCount, bg: 'bg-[#E5F4EC]' },
                { id: 'weeknight', label: 'Weeknight Meals', count: weeknightCount, bg: 'bg-[#FFE7DC]' },
                { id: 'batch_cook', label: 'Weekend Batch Cooks', count: batchCount, bg: 'bg-[#E6F3FB]' },
              ] as const
            ).map((tab) => {
              const active = shelf === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setShelf(tab.id)}
                  className={[
                    'inline-flex items-center gap-1.5 rounded-full border-2 px-3.5 py-1.5 text-xs font-extrabold transition cursor-pointer',
                    active
                      ? `${tab.bg} border-[#44332A] text-[#44332A] ink-shadow-sm -translate-y-0.5`
                      : 'bg-white/70 border-[#D5C3B0] text-[#755E52] hover:border-[#44332A]/60 hover:text-[#44332A]',
                  ].join(' ')}
                >
                  <span>{tab.label}</span>
                  <span className="rounded-full bg-[#44332A]/10 px-1.5 py-0.5 text-[10.5px]">
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search & Cuisine Filter Bar */}
          <div className="flex flex-col md:flex-row md:items-center gap-2.5 pt-2 border-t border-dashed border-[#D9C5AF]">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8A7162]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search salmon, curry, Souper Cube, noodles, dumpling..."
                className="w-full rounded-full border-2 border-[#44332A] bg-white pl-9 pr-8 py-1.5 text-xs font-bold text-[#44332A] placeholder:text-[#A38E80] focus:outline-none focus:ring-2 focus:ring-[#D96B43]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8A7162] hover:text-[#44332A] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {cuisines.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCuisineFilter(c)}
                  className={[
                    'rounded-full border-[1.5px] px-2.5 py-1 text-[11px] font-extrabold transition cursor-pointer',
                    cuisineFilter === c
                      ? 'bg-[#44332A] border-[#44332A] text-[#FFFDF8]'
                      : 'bg-white/85 border-[#D6C4B0] text-[#6E5649] hover:border-[#44332A]',
                  ].join(' ')}
                >
                  {c}
                </button>
              ))}

              <button
                type="button"
                onClick={() => setReadyOnly((v) => !v)}
                className={[
                  'inline-flex items-center gap-1 rounded-full border-[1.5px] px-2.5 py-1 text-[11px] font-extrabold transition cursor-pointer',
                  readyOnly
                    ? 'bg-[#DFF2E5] border-[#3F7A52] text-[#245534]'
                    : 'bg-white/85 border-[#D6C4B0] text-[#6E5649] hover:border-[#5C946E]',
                ].join(' ')}
              >
                <CheckCircle2 className="w-3 h-3" />
                Ready from stock
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Empty state */}
      {filtered.length === 0 ? (
        <div className="hand-card p-10 text-center flex flex-col items-center gap-3">
          <img src={getSpriteSrc('batch-pot')} alt="" className="w-20 h-20 pixel-art opacity-85" />
          <h3 className="font-display text-lg font-bold text-[#44332A]">
            No recipes match those filters
          </h3>
          <p className="text-xs font-bold text-[#755E52]">
            Try clearing your search or switching bookmark tabs to browse the whole cookbook!
          </p>
          {hasActiveSearchOrSubfilter && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCuisineFilter('All');
                setReadyOnly(false);
              }}
              className="rounded-full bg-[#D96B43] text-white border-2 border-[#44332A] px-4 py-1.5 text-xs font-extrabold ink-shadow-sm cursor-pointer"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : showGroupedSections ? (
        <div className="flex flex-col gap-6">
          {/* Section 1: Favourites */}
          {favoriteSection.length > 0 && (
            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2 px-1">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF0B2] border-2 border-[#44332A] px-3 py-1 font-display text-sm font-bold text-[#44332A] ink-shadow-sm">
                    <Star className="w-4 h-4 fill-[#E8A317] text-[#44332A]" />
                    Your Favourites
                  </span>
                  <span className="text-xs font-extrabold text-[#755E52]">
                    {favoriteSection.length} {favoriteSection.length === 1 ? 'recipe' : 'recipes'}
                  </span>
                </div>
                <span className="hidden sm:inline font-hand text-[17px] font-bold text-[#8A7162]">
                  your tried-and-true rotation
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {favoriteSection.map((recipe) => (
                  <CookbookCard
                    key={recipe.id}
                    recipe={recipe}
                    onSelect={() => onSelectRecipe(recipe)}
                    onToggleFavorite={() => onToggleFavorite(recipe)}
                    onQuickCook={() => onQuickCook(recipe)}
                    onQuickRestock={() => onQuickRestock(recipe)}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Section 2: Suggested Meal Prep & Batch Cook Ideas */}
          {suggestedSection.length > 0 && (
            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2 px-1">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E1F3E6] border-2 border-[#44332A] px-3 py-1 font-display text-sm font-bold text-[#44332A] ink-shadow-sm">
                    <Sparkles className="w-4 h-4 text-[#438056]" />
                    Suggested Meal Prep &amp; Batch Ideas
                  </span>
                  <span className="text-xs font-extrabold text-[#755E52]">
                    {suggestedSection.length} {suggestedSection.length === 1 ? 'idea' : 'ideas'}
                  </span>
                </div>
                <span className="hidden sm:inline font-hand text-[17px] font-bold text-[#8A7162]">
                  tap ★ to promote any idea to your favourites!
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {suggestedSection.map((recipe) => (
                  <CookbookCard
                    key={recipe.id}
                    recipe={recipe}
                    onSelect={() => onSelectRecipe(recipe)}
                    onToggleFavorite={() => onToggleFavorite(recipe)}
                    onQuickCook={() => onQuickCook(recipe)}
                    onQuickRestock={() => onQuickRestock(recipe)}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((recipe) => (
            <CookbookCard
              key={recipe.id}
              recipe={recipe}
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

const CookbookCard: React.FC<{
  recipe: Recipe;
  onSelect: () => void;
  onToggleFavorite: () => void;
  onQuickCook: () => void;
  onQuickRestock: () => void;
}> = ({ recipe, onSelect, onToggleFavorite, onQuickCook, onQuickRestock }) => {
  const isBatch = recipe.kind === 'batch_cook';
  const batchComponents = recipe.ingredients.filter((i) => i.isBatchComponent);

  return (
    <article
      className={[
        'hand-card hover-bob animate-pop relative flex flex-col justify-between p-4 transition-all hover:-translate-y-0.5 hover:shadow-[5px_5px_0px_rgba(68,51,42,0.88)]',
        recipe.isFavorite ? 'bg-[#FFFDF7]' : 'bg-[#FFFEFB]',
      ].join(' ')}
    >
      {/* Top-right Favourite Star Toggle */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggleFavorite();
        }}
        title={recipe.isFavorite ? 'Remove from Favourites' : 'Add to Favourites'}
        aria-label={recipe.isFavorite ? 'Remove from Favourites' : 'Add to Favourites'}
        className={[
          'absolute right-3 top-3 z-20 flex h-8 w-8 items-center justify-center rounded-full border-2 transition cursor-pointer active:scale-95',
          recipe.isFavorite
            ? 'bg-[#FEF0B2] border-[#44332A] text-[#D8920A] shadow-[1.5px_1.5px_0_rgba(68,51,42,0.75)]'
            : 'bg-white/90 border-[#D5C3B0] text-[#B39E8D] hover:border-[#44332A] hover:text-[#D8920A]',
        ].join(' ')}
      >
        <Star className={['w-4 h-4', recipe.isFavorite ? 'fill-[#F2B125] text-[#44332A]' : ''].join(' ')} />
      </button>

      {/* Main Clickable Area */}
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
        className="flex gap-3.5 pr-8 cursor-pointer text-left focus:outline-none"
      >
        {/* Pixel Art Sprite Coaster */}
        <div className="relative shrink-0">
          <div className="flex h-[84px] w-[84px] items-center justify-center rounded-[18px] border-2 border-[#44332A] bg-gradient-to-br from-[#FFF5E2] via-[#FFFDF8] to-[#F6E6CC] overflow-hidden">
            <div className="absolute inset-1.5 rounded-[12px] border border-dashed border-[#D8C2A8]/80 pointer-events-none" />
            <img
              src={getSpriteSrc(recipe.spriteKey)}
              alt={recipe.title}
              className="sprite-img pixel-art relative z-10 h-[74px] w-[74px] object-contain"
            />
          </div>
        </div>

        {/* Badges + Title */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-1 mb-1">
            {isBatch ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F3FB] border border-[#5B98B8] px-2 py-0.5 text-[10px] font-extrabold text-[#255A75]">
                <ChefHat className="w-2.5 h-2.5" />
                Batch Cook
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FFE9DF] border border-[#D97A58] px-2 py-0.5 text-[10px] font-extrabold text-[#9A3F20]">
                <Flame className="w-2.5 h-2.5" />
                Weeknight
              </span>
            )}
            <span className="rounded-full bg-[#F5EFE6] border border-[#44332A]/20 px-2 py-0.5 text-[10px] font-extrabold text-[#6E5649]">
              {recipe.cuisine}
            </span>
            <span className="inline-flex items-center gap-0.5 text-[10.5px] font-bold text-[#8A7162]">
              <Clock className="w-2.5 h-2.5" />
              {recipe.prepMinutes}m
            </span>
          </div>

          <h3 className="font-display text-[16.5px] font-bold leading-snug text-[#44332A] hover:text-[#D96B43] transition-colors">
            {recipe.title}
          </h3>
          <p className="mt-1 text-xs font-semibold text-[#755E52] line-clamp-2 leading-relaxed">
            {recipe.description}
          </p>
        </div>
      </div>

      {/* Bottom Metadata & Actions */}
      <div className="mt-3 pt-2.5 border-t border-dashed border-[#E4D5C4] flex flex-col gap-2">
        {!isBatch ? (
          <div className="flex flex-wrap items-center gap-1.5">
            {recipe.canMakeNow ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#DFF2E5] border border-[#4D855E] px-2 py-0.5 text-[10.5px] font-extrabold text-[#2D623E]">
                <CheckCircle2 className="w-3 h-3" />
                Ready from stock
              </span>
            ) : batchComponents.length > 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FCE6E0] border border-[#C96B56] px-2 py-0.5 text-[10.5px] font-extrabold text-[#9A3C29]">
                {recipe.stockedSatisfiedCount}/{recipe.stockedRequiredCount} blocks stocked
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#F5EFE6] border border-[#C9B6A2] px-2 py-0.5 text-[10.5px] font-bold text-[#7A6355]">
                Needs batch prep first
              </span>
            )}
            {batchComponents.slice(0, 2).map((ing) => (
              <span
                key={ing.id}
                className={[
                  'rounded-full border px-2 py-0.5 text-[10.5px] font-bold',
                  ing.stockSatisfied
                    ? 'bg-[#EDF7F0] border-[#86B896] text-[#2F6140]'
                    : 'bg-[#FFF5EC] border-dashed border-[#D98875] text-[#9A422B]',
                ].join(' ')}
              >
                {ing.name}
              </span>
            ))}
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10.5px] font-extrabold text-[#4D855E]">Makes:</span>
            {recipe.yields.map((y) => (
              <span
                key={y.id}
                className="rounded-full bg-[#E4F4E9] border border-[#6BA67E] px-2 py-0.5 text-[10.5px] font-extrabold text-[#2D623E]"
              >
                +{y.yieldQty} {y.stockItemName || y.yieldName || y.yieldUnit}
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <div className="flex flex-wrap gap-1">
            {recipe.tags.slice(0, 2).map((t) => (
              <span key={t} className="text-[10.5px] font-bold text-[#947C6D]">
                #{t}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onSelect}
              className="rounded-full bg-[#FFFDF8] hover:bg-[#F5EBDC] border-[1.5px] border-[#44332A] px-2.5 py-1 text-[11px] font-extrabold text-[#44332A] cursor-pointer"
            >
              Read
            </button>

            {isBatch ? (
              <button
                type="button"
                onClick={onQuickRestock}
                className="inline-flex items-center gap-1 rounded-full bg-[#5C946E] hover:bg-[#4b7d5b] text-white border-[1.5px] border-[#44332A] px-2.5 py-1 text-[11px] font-extrabold shadow-[1.5px_1.5px_0_rgba(68,51,42,0.75)] cursor-pointer"
                title="Add yielded blocks straight into your freezer!"
              >
                <PackagePlus className="w-3 h-3" />
                Stock Freezer
              </button>
            ) : (
              recipe.canMakeNow && (
                <button
                  type="button"
                  onClick={onQuickCook}
                  className="inline-flex items-center gap-1 rounded-full bg-[#D96B43] hover:bg-[#c55b34] text-white border-[1.5px] border-[#44332A] px-2.5 py-1 text-[11px] font-extrabold shadow-[1.5px_1.5px_0_rgba(68,51,42,0.75)] cursor-pointer"
                >
                  <Flame className="w-3 h-3" />
                  Cook
                </button>
              )
            )}
          </div>
        </div>
      </div>
    </article>
  );
};
