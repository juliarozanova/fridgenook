import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CalendarDays,
  Check,
  CheckCircle2,
  ChefHat,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Flame,
  Leaf,
  Plus,
  Search,
  ShoppingBasket,
  Snowflake,
  Sparkles,
  Star,
  Trash2,
  Wand2,
  X,
} from 'lucide-react';
import type {
  AutoPlanMode,
  MealPlanEntry,
  MealSlot,
  PerishableUsage,
  Recipe,
  StockItem,
  WeekPlanResponse,
} from '../../shared/types';
import { getSpriteSrc } from '../sprites';

interface MealPlannerProps {
  plan: WeekPlanResponse | null;
  recipes: Recipe[];
  stock: StockItem[];
  onChangeWeek: (weekStart: string) => void;
  onAddEntry: (planDate: string, slot: MealSlot, recipeId: number) => Promise<void>;
  onDeleteEntry: (entryId: number) => Promise<void>;
  onCompleteEntry: (entryId: number) => Promise<void>;
  onSuggestWeek: (mode: AutoPlanMode, replaceExisting: boolean) => Promise<void>;
  onClearWeek: () => Promise<void>;
  onThawStock: (stockItem: StockItem) => Promise<void>;
  onOpenRecipe: (recipeId: number) => void;
  onGoToGroceries: () => void;
}

const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function addDaysLocal(dateStr: string, days: number): string {
  const d = new Date(dateStr + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function formatShortDate(dateStr: string): string {
  const d = new Date(dateStr + 'T12:00:00Z');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export const MealPlanner: React.FC<MealPlannerProps> = ({
  plan,
  recipes,
  stock,
  onChangeWeek,
  onAddEntry,
  onDeleteEntry,
  onCompleteEntry,
  onSuggestWeek,
  onClearWeek,
  onThawStock,
  onOpenRecipe,
  onGoToGroceries,
}) => {
  const [autoMode, setAutoMode] = useState<AutoPlanMode>('balanced');
  const [busyAuto, setBusyAuto] = useState(false);
  const [focusedPerishableKey, setFocusedPerishableKey] = useState<string | null>(null);

  // Recipe picker modal state
  const [pickerTarget, setPickerTarget] = useState<{
    planDate: string;
    slot: MealSlot;
  } | null>(null);
  const [pickerSearch, setPickerSearch] = useState('');
  const [pickerFilter, setPickerFilter] = useState<'all' | 'favorites' | 'ready'>('all');

  const stockById = useMemo(() => new Map(stock.map((s) => [s.id, s])), [stock]);

  const weekDays = useMemo(() => {
    if (!plan) return [];
    return Array.from({ length: 7 }, (_, i) => ({
      date: addDaysLocal(plan.weekStart, i),
      dayLabel: DAY_NAMES[i],
      isWeekend: i >= 5,
    }));
  }, [plan]);

  const focusedPerishable: PerishableUsage | null = useMemo(() => {
    if (!plan || !focusedPerishableKey) return null;
    return plan.perishables.find((p) => p.key === focusedPerishableKey) ?? null;
  }, [plan, focusedPerishableKey]);

  const uncheckedGroceryCount = useMemo(() => {
    if (!plan) return 0;
    return plan.groceries.filter((g) => !g.isChecked && !g.alreadyInStock).length;
  }, [plan]);

  // Quick helper: find first open dinner day (or Sunday for batch cook) when adding a zero-waste pairing!
  const pickSmartDateForPairing = (kind: Recipe['kind']): { date: string; slot: MealSlot } => {
    if (!plan) return { date: todayIso(), slot: kind === 'batch_cook' ? 'batch_cook' : 'dinner' };
    if (kind === 'batch_cook') {
      const sun = addDaysLocal(plan.weekStart, 6);
      const sat = addDaysLocal(plan.weekStart, 5);
      const hasSunBatch = plan.entries.some((e) => e.planDate === sun && e.slot === 'batch_cook');
      return { date: hasSunBatch ? sat : sun, slot: 'batch_cook' };
    }
    for (let i = 0; i < 7; i++) {
      const d = addDaysLocal(plan.weekStart, i);
      const hasDinner = plan.entries.some((e) => e.planDate === d && e.slot === 'dinner');
      if (!hasDinner) return { date: d, slot: 'dinner' };
    }
    return { date: addDaysLocal(plan.weekStart, 0), slot: 'lunch' };
  };

  // Recipes matching the picker modal
  const pickerRecipes = useMemo(() => {
    if (!pickerTarget) return [];
    const wantBatch = pickerTarget.slot === 'batch_cook';
    const q = pickerSearch.trim().toLowerCase();

    // Map recipes that reuse an active perishable this week for a nice bonus badge!
    const activePerishableNamesByRecipe = new Map<number, string[]>();
    if (plan) {
      for (const p of plan.perishables) {
        for (const sug of p.suggestedPairings) {
          const list = activePerishableNamesByRecipe.get(sug.recipeId) ?? [];
          list.push(p.label);
          activePerishableNamesByRecipe.set(sug.recipeId, list);
        }
      }
    }

    return recipes
      .filter((r) => {
        if (wantBatch && r.kind !== 'batch_cook') return false;
        if (!wantBatch && r.kind !== 'weeknight') return false;
        if (pickerFilter === 'favorites' && !r.isFavorite) return false;
        if (pickerFilter === 'ready' && !r.canMakeNow) return false;
        if (q) {
          const hay = [r.title, r.cuisine, ...r.tags, ...r.ingredients.map((i) => i.name)]
            .join(' ')
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .map((r) => ({
        recipe: r,
        sharedPerishables: activePerishableNamesByRecipe.get(r.id) ?? [],
      }))
      .sort((a, b) => {
        // Bubble up recipes that reuse perishables already in this week, then ready-now & favourites!
        if (b.sharedPerishables.length !== a.sharedPerishables.length) {
          return b.sharedPerishables.length - a.sharedPerishables.length;
        }
        if (a.recipe.canMakeNow !== b.recipe.canMakeNow) return a.recipe.canMakeNow ? -1 : 1;
        if (a.recipe.isFavorite !== b.recipe.isFavorite) return a.recipe.isFavorite ? -1 : 1;
        return a.recipe.prepMinutes - b.recipe.prepMinutes;
      });
  }, [pickerTarget, pickerSearch, pickerFilter, recipes, plan]);

  if (!plan) {
    return (
      <div className="hand-card p-10 text-center">
        <p className="font-display text-lg font-bold text-[#44332A]">Loading your weekly calendar...</p>
      </div>
    );
  }

  const today = todayIso();

  return (
    <div className="flex flex-col gap-5">
      {/* Top Planner Header & Smart Auto-Plan Toolbar */}
      <div className="relative rounded-[26px] border-[3px] border-[#44332A] bg-gradient-to-br from-[#FFFDF7] via-[#FFF6E6] to-[#EAF5EE] p-4 sm:p-5 shadow-[5px_5px_0px_rgba(68,51,42,0.88)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Week Navigation */}
          <div className="flex items-center gap-2.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[15px] bg-[#D3ECE0] border-2 border-[#44332A] ink-shadow-sm">
              <CalendarDays className="w-5 h-5 text-[#2E623F]" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onChangeWeek(addDaysLocal(plan.weekStart, -7))}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-white hover:bg-[#F5EBDC] border-[1.5px] border-[#44332A] cursor-pointer"
                  aria-label="Previous week"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#44332A]">
                  {formatShortDate(plan.weekStart)} – {formatShortDate(plan.weekEnd)}
                </h2>
                <button
                  type="button"
                  onClick={() => onChangeWeek(addDaysLocal(plan.weekStart, 7))}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-white hover:bg-[#F5EBDC] border-[1.5px] border-[#44332A] cursor-pointer"
                  aria-label="Next week"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              <p className="font-hand text-[17px] font-bold text-[#755E52] leading-tight mt-0.5">
                Varied weeknight dinners + zero-waste perishable pairing + weekend batch prep!
              </p>
            </div>
          </div>

          {/* Right: Smart Auto-Plan & Jump to Groceries */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={autoMode}
              onChange={(e) => setAutoMode(e.target.value as AutoPlanMode)}
              className="rounded-full border-2 border-[#44332A] bg-white px-3 py-1.5 text-xs font-extrabold text-[#44332A] cursor-pointer"
              aria-label="Auto-plan style"
            >
              <option value="balanced">Balanced &amp; Low-Waste</option>
              <option value="freezer_first">Eat Down My Freezer</option>
              <option value="russian_cozy">Russian Comfort Week</option>
            </select>

            <button
              type="button"
              disabled={busyAuto}
              onClick={async () => {
                setBusyAuto(true);
                try {
                  await onSuggestWeek(autoMode, plan.entries.length >= 5);
                } finally {
                  setBusyAuto(false);
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#D96B43] hover:bg-[#c55b34] disabled:opacity-50 text-white border-2 border-[#44332A] px-3.5 py-1.5 text-xs font-extrabold ink-shadow-sm cursor-pointer"
            >
              <Wand2 className="w-3.5 h-3.5" />
              {busyAuto
                ? 'Planning...'
                : plan.entries.length >= 5
                  ? 'Re-Roll Smart Week'
                  : 'Smart Fill Week'}
            </button>

            <button
              type="button"
              onClick={onGoToGroceries}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF0B2] hover:bg-[#FCE386] border-2 border-[#44332A] px-3.5 py-1.5 text-xs font-extrabold text-[#44332A] ink-shadow-sm cursor-pointer"
            >
              <ShoppingBasket className="w-3.5 h-3.5" />
              Grocery List
              {uncheckedGroceryCount > 0 && (
                <span className="rounded-full bg-[#44332A] text-white px-1.5 py-0.5 text-[10px] leading-none">
                  {uncheckedGroceryCount}
                </span>
              )}
            </button>

            {plan.entries.length > 0 && (
              <button
                type="button"
                onClick={onClearWeek}
                className="inline-flex items-center gap-1 rounded-full bg-white hover:bg-[#FDECE8] border-[1.5px] border-[#D6C4B2] px-2.5 py-1.5 text-xs font-extrabold text-[#9A3C29] cursor-pointer"
                title="Clear all planned meals this week"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Variety & Zero-Waste Perishable Synergy Bar */}
        <div className="mt-4 pt-3 border-t-2 border-dashed border-[#D6C5B2] flex flex-col gap-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FFFDF8] border-[1.5px] border-[#44332A] px-2.5 py-0.5 text-[#44332A]">
                <Leaf className="w-3.5 h-3.5 text-[#5C946E]" />
                Zero-Waste Perishable Tracker
              </span>
              {plan.variety.uniqueRecipes > 0 && (
                <span className="rounded-full bg-[#E1F3E6] border border-[#5C946E] px-2.5 py-0.5 text-[#2D623E]">
                  {plan.variety.uniqueRecipes} varied meals · {plan.variety.uniqueCuisines}{' '}
                  {plan.variety.uniqueCuisines === 1 ? 'cuisine' : 'cuisines'}
                </span>
              )}
              {plan.variety.sharedPerishablesCount > 0 && (
                <span className="rounded-full bg-[#FEF0B2] border border-[#C69C2D] px-2.5 py-0.5 text-[#6E4D08]">
                  ✨ {plan.variety.sharedPerishablesCount} perishables reused 2+ times
                </span>
              )}
            </div>

            {plan.perishables.length > 0 && (
              <span className="text-[11px] font-bold text-[#7A6457]">
                Click any perishable chip to pair another dish &amp; prevent waste!
              </span>
            )}
          </div>

          {plan.perishables.length === 0 ? (
            <p className="text-xs font-bold text-[#755E52]">
              No meals planned for this week yet — tap <strong>Smart Fill Week</strong> for a varied, low-waste plan or click <strong>+ Add</strong> on any day below!
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {plan.perishables.map((p) => {
                const isShared = p.count >= 2;
                const isFocused = focusedPerishableKey === p.key;
                return (
                  <button
                    key={p.key}
                    type="button"
                    onClick={() =>
                      setFocusedPerishableKey((prev) => (prev === p.key ? null : p.key))
                    }
                    className={[
                      'inline-flex items-center gap-1.5 rounded-full border-[1.5px] px-2.5 py-1 text-[11px] font-extrabold transition cursor-pointer',
                      isFocused
                        ? 'bg-[#44332A] border-[#44332A] text-white'
                        : isShared
                          ? 'bg-[#DFF2E5] hover:bg-[#cdebd7] border-[#4D855E] text-[#245534]'
                          : 'bg-[#FFF3E0] hover:bg-[#FFE3BA] border-[#D98243] text-[#8F4314]',
                    ].join(' ')}
                  >
                    {isShared ? (
                      <CheckCircle2 className="w-3 h-3 shrink-0" />
                    ) : (
                      <AlertCircle className="w-3 h-3 shrink-0" />
                    )}
                    <span>{p.label}</span>
                    <span
                      className={[
                        'rounded-full px-1.5 py-[1px] text-[10px] leading-none',
                        isFocused
                          ? 'bg-white/20 text-white'
                          : isShared
                            ? 'bg-white/80 text-[#245534]'
                            : 'bg-white/80 text-[#8F4314]',
                      ].join(' ')}
                    >
                      {p.count}×
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Expanded Perishable Pairing Drawer */}
          {focusedPerishable && (
            <div className="animate-pop mt-1 rounded-[18px] bg-[#FFFDF8] border-2 border-[#44332A] p-3.5 ink-shadow-sm">
              <div className="flex items-start justify-between gap-2 mb-2.5">
                <div>
                  <h4 className="font-display text-sm font-bold text-[#44332A]">
                    {focusedPerishable.label} — used {focusedPerishable.count}× this week
                  </h4>
                  <p className="text-xs font-bold text-[#755E52] mt-0.5">
                    Currently in:{' '}
                    {focusedPerishable.usedBy.map((u) => u.recipeTitle).join(', ')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setFocusedPerishableKey(null)}
                  className="p-1 rounded-full hover:bg-[#F5EBDC] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {focusedPerishable.suggestedPairings.length === 0 ? (
                <p className="text-xs font-bold text-[#7A6457]">
                  You&apos;ve already planned every recipe in your book that uses {focusedPerishable.label}!
                </p>
              ) : (
                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#5C946E] mb-2">
                    Pair with another meal or weekend batch cook to use it all up:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                    {focusedPerishable.suggestedPairings.map((sug) => {
                      const target = pickSmartDateForPairing(sug.kind);
                      return (
                        <div
                          key={sug.recipeId}
                          className="flex items-center justify-between gap-2 rounded-xl border-[1.5px] border-[#44332A] bg-[#FFF9F0] p-2"
                        >
                          <button
                            type="button"
                            onClick={() => onOpenRecipe(sug.recipeId)}
                            className="flex items-center gap-2 min-w-0 text-left cursor-pointer"
                          >
                            <img
                              src={getSpriteSrc(sug.spriteKey)}
                              alt=""
                              className="pixel-art w-10 h-10 shrink-0 object-contain"
                            />
                            <div className="min-w-0">
                              <div className="text-xs font-extrabold text-[#44332A] truncate">
                                {sug.title}
                              </div>
                              <div className="text-[10px] font-bold text-[#7A6457]">
                                {sug.kind === 'batch_cook' ? 'Batch Cook' : sug.cuisine}
                                {sug.canMakeNow ? ' · Ready!' : ''}
                              </div>
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={async () => {
                              await onAddEntry(target.date, target.slot, sug.recipeId);
                            }}
                            className="shrink-0 inline-flex items-center gap-0.5 rounded-full bg-[#5C946E] hover:bg-[#4b7d5b] text-white border border-[#44332A] px-2 py-1 text-[10.5px] font-extrabold cursor-pointer"
                            title={`Add to ${formatShortDate(target.date)} (${target.slot})`}
                          >
                            <Plus className="w-3 h-3" />
                            Add
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 7-Day Weekly Calendar Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3">
        {weekDays.map(({ date, dayLabel, isWeekend }) => {
          const dayEntries = plan.entries.filter((e) => e.planDate === date);
          const dayReminders = plan.defrostReminders.filter((r) => r.remindDate === date);
          const isToday = date === today;

          return (
            <div
              key={date}
              className={[
                'flex flex-col rounded-[20px] border-[2.5px] border-[#44332A] p-2.5 min-h-[250px] transition-all',
                isToday
                  ? 'bg-[#FFFDF5] ring-2 ring-[#F6C95E] shadow-[4px_4px_0px_#D96B43]'
                  : isWeekend
                    ? 'bg-[#F2FAF5] shadow-[3px_3px_0px_rgba(68,51,42,0.8)]'
                    : 'bg-[#FFFDF8] shadow-[3px_3px_0px_rgba(68,51,42,0.8)]',
              ].join(' ')}
            >
              {/* Day Header */}
              <div className="flex items-center justify-between gap-1 pb-2 mb-2 border-b border-dashed border-[#DECDBB]">
                <div className="flex items-center gap-1.5">
                  <span className="font-display text-sm font-bold text-[#44332A]">{dayLabel}</span>
                  <span className="text-[11px] font-bold text-[#8A7162]">
                    {formatShortDate(date)}
                  </span>
                </div>
                {isToday ? (
                  <span className="rounded-full bg-[#FEF0B2] border border-[#44332A] px-1.5 py-0.5 text-[9.5px] font-extrabold text-[#44332A]">
                    Today
                  </span>
                ) : isWeekend ? (
                  <span className="rounded-full bg-[#D7EFE0] border border-[#5C946E] px-1.5 py-0.5 text-[9.5px] font-extrabold text-[#2D623E]">
                    Batch
                  </span>
                ) : null}
              </div>

              {/* Tonight's Auto Defrost Reminders for Tomorrow! */}
              {dayReminders.length > 0 && (
                <div className="mb-2 space-y-1.5">
                  {dayReminders.map((rem) => {
                    const st = stockById.get(rem.stockItemId);
                    return (
                      <div
                        key={`${rem.entryId}-${rem.stockItemId}`}
                        className="rounded-xl bg-[#E8F5FC] border-[1.5px] border-[#6BA7C7] p-1.5 text-[10.5px]"
                      >
                        <div className="flex items-start gap-1 font-extrabold text-[#235670]">
                          <Snowflake className="w-3 h-3 mt-0.5 shrink-0" />
                          <span className="leading-tight">
                            Thaw {rem.amountQty}× {rem.stockItemName} for tomorrow
                          </span>
                        </div>
                        {rem.alreadyDefrosting ? (
                          <span className="mt-1 inline-flex items-center gap-0.5 text-[10px] font-extrabold text-[#2D623E]">
                            <Check className="w-3 h-3" /> Already in fridge!
                          </span>
                        ) : st && st.quantity - st.defrostingQty > 0 ? (
                          <button
                            type="button"
                            onClick={() => onThawStock(st)}
                            className="mt-1 inline-flex items-center gap-1 rounded-full bg-white hover:bg-[#DFF2FF] border border-[#44332A] px-2 py-0.5 text-[10px] font-extrabold text-[#235670] cursor-pointer"
                          >
                            <Droplets className="w-2.5 h-2.5" />
                            Move to Fridge
                          </button>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Planned Meals & Batch Cooks */}
              <div className="flex-1 flex flex-col gap-2">
                {dayEntries.map((entry) => (
                  <CalendarEntryCard
                    key={entry.id}
                    entry={entry}
                    onOpen={() => onOpenRecipe(entry.recipeId)}
                    onComplete={() => onCompleteEntry(entry.id)}
                    onDelete={() => onDeleteEntry(entry.id)}
                  />
                ))}

                {dayEntries.length === 0 && (
                  <div className="flex-1 flex items-center justify-center text-center px-1">
                    <span className="font-hand text-[16px] font-bold text-[#B39E8D]">
                      {isWeekend ? 'Weekend batch prep?' : 'Open night'}
                    </span>
                  </div>
                )}
              </div>

              {/* Day Footer Add Buttons */}
              <div className="mt-2 pt-2 border-t border-dashed border-[#E7D8C7] flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setPickerSearch('');
                    setPickerFilter('all');
                    setPickerTarget({ planDate: date, slot: 'dinner' });
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-0.5 rounded-full bg-[#FFF4E6] hover:bg-[#FCE3C7] border-[1.5px] border-[#44332A]/70 py-1 text-[10.5px] font-extrabold text-[#44332A] cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  Meal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPickerSearch('');
                    setPickerFilter('all');
                    setPickerTarget({ planDate: date, slot: 'batch_cook' });
                  }}
                  className="inline-flex items-center justify-center gap-0.5 rounded-full bg-[#E3F4E8] hover:bg-[#ccebd5] border-[1.5px] border-[#44332A]/70 px-2 py-1 text-[10.5px] font-extrabold text-[#2D623E] cursor-pointer"
                  title="Schedule a batch cook"
                >
                  <ChefHat className="w-3 h-3" />
                  Batch
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recipe Picker Modal */}
      {pickerTarget && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#33241C]/45 backdrop-blur-[2px] p-0 sm:p-4"
          onClick={() => setPickerTarget(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-pop relative w-full sm:max-w-2xl max-h-[88vh] flex flex-col rounded-t-[26px] sm:rounded-[26px] bg-[#FFFDF8] border-[3px] border-[#44332A] shadow-[6px_6px_0px_rgba(68,51,42,0.9)] p-5"
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="font-display text-lg font-bold text-[#44332A]">
                  Add {pickerTarget.slot === 'batch_cook' ? 'Batch Cook' : 'Meal'} for{' '}
                  {formatShortDate(pickerTarget.planDate)}
                </h3>
                <p className="text-xs font-bold text-[#755E52]">
                  Recipes that reuse perishables already in your week float to the top!
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPickerTarget(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F5EBDC] border-2 border-[#44332A] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Slot switch + Search + Quick Filters */}
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <div className="inline-flex rounded-full bg-[#F5EBDC] p-0.5 border-[1.5px] border-[#44332A]">
                {(['lunch', 'dinner', 'batch_cook'] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setPickerTarget({ ...pickerTarget, slot: s })}
                    className={[
                      'rounded-full px-2.5 py-1 text-[11px] font-extrabold capitalize cursor-pointer',
                      pickerTarget.slot === s
                        ? 'bg-[#FFFDF8] text-[#44332A] border border-[#44332A]'
                        : 'text-[#755E52]',
                    ].join(' ')}
                  >
                    {s === 'batch_cook' ? 'Batch Cook' : s}
                  </button>
                ))}
              </div>

              <div className="relative flex-1 min-w-[160px]">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#8A7162]" />
                <input
                  type="text"
                  value={pickerSearch}
                  onChange={(e) => setPickerSearch(e.target.value)}
                  placeholder="Search dish, cuisine, ingredient..."
                  className="w-full rounded-full border-2 border-[#44332A] bg-white pl-8 pr-3 py-1 text-xs font-bold"
                />
              </div>

              {pickerTarget.slot !== 'batch_cook' && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      setPickerFilter((f) => (f === 'favorites' ? 'all' : 'favorites'))
                    }
                    className={[
                      'inline-flex items-center gap-1 rounded-full border-[1.5px] px-2.5 py-1 text-[11px] font-extrabold cursor-pointer',
                      pickerFilter === 'favorites'
                        ? 'bg-[#FEF0B2] border-[#44332A] text-[#44332A]'
                        : 'bg-white border-[#D6C5B2] text-[#755E52]',
                    ].join(' ')}
                  >
                    <Star className="w-3 h-3" /> Favs
                  </button>
                  <button
                    type="button"
                    onClick={() => setPickerFilter((f) => (f === 'ready' ? 'all' : 'ready'))}
                    className={[
                      'inline-flex items-center gap-1 rounded-full border-[1.5px] px-2.5 py-1 text-[11px] font-extrabold cursor-pointer',
                      pickerFilter === 'ready'
                        ? 'bg-[#DFF2E5] border-[#4D855E] text-[#265736]'
                        : 'bg-white border-[#D6C5B2] text-[#755E52]',
                    ].join(' ')}
                  >
                    <CheckCircle2 className="w-3 h-3" /> Ready
                  </button>
                </div>
              )}
            </div>

            {/* Scrollable Recipe List */}
            <div className="flex-1 overflow-y-auto pr-1 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {pickerRecipes.map(({ recipe, sharedPerishables }) => (
                <button
                  key={recipe.id}
                  type="button"
                  onClick={async () => {
                    await onAddEntry(pickerTarget.planDate, pickerTarget.slot, recipe.id);
                    setPickerTarget(null);
                  }}
                  className="flex items-center gap-2.5 rounded-2xl border-2 border-[#44332A]/75 hover:border-[#44332A] bg-white hover:bg-[#FFF9EE] p-2.5 text-left transition cursor-pointer"
                >
                  <img
                    src={getSpriteSrc(recipe.spriteKey)}
                    alt=""
                    className="pixel-art h-12 w-12 shrink-0 object-contain"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1">
                      {recipe.isFavorite && (
                        <Star className="w-3 h-3 fill-[#F2B125] text-[#44332A] shrink-0" />
                      )}
                      <span className="font-display text-xs font-bold text-[#44332A] truncate">
                        {recipe.title}
                      </span>
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1 text-[10px] font-bold text-[#755E52]">
                      <span>{recipe.cuisine}</span>
                      <span>· {recipe.prepMinutes}m</span>
                      {recipe.kind === 'weeknight' && recipe.canMakeNow && (
                        <span className="text-[#2D623E]">· Ready</span>
                      )}
                    </div>
                    {sharedPerishables.length > 0 && (
                      <div className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#E1F3E6] border border-[#5C946E] px-1.5 py-[1px] text-[9.5px] font-extrabold text-[#265736] max-w-full truncate">
                        <Sparkles className="w-2.5 h-2.5 shrink-0" />
                        <span className="truncate">
                          Reuses {sharedPerishables.slice(0, 2).join(', ')}
                        </span>
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const CalendarEntryCard: React.FC<{
  entry: MealPlanEntry;
  onOpen: () => void;
  onComplete: () => void;
  onDelete: () => void;
}> = ({ entry, onOpen, onComplete, onDelete }) => {
  const recipe = entry.recipe;
  if (!recipe) return null;
  const isBatch = entry.slot === 'batch_cook' || recipe.kind === 'batch_cook';
  const isDone = entry.status === 'cooked';

  return (
    <div
      className={[
        'group relative rounded-[14px] border-2 border-[#44332A] p-2 transition-all',
        isDone
          ? 'bg-[#EEF7F0] opacity-80'
          : isBatch
            ? 'bg-[#E9F5FC] shadow-[2px_2px_0_rgba(68,51,42,0.65)]'
            : 'bg-white shadow-[2px_2px_0_rgba(68,51,42,0.65)]',
      ].join(' ')}
    >
      <div className="flex items-start gap-2">
        <button
          type="button"
          onClick={onOpen}
          className="shrink-0 flex h-11 w-11 items-center justify-center rounded-xl border border-[#44332A]/40 bg-[#FFF7EA] cursor-pointer"
        >
          <img
            src={getSpriteSrc(recipe.spriteKey)}
            alt={recipe.title}
            className="pixel-art h-9 w-9 object-contain"
          />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-1">
            <span
              className={[
                'text-[9.5px] font-extrabold uppercase tracking-wider',
                isBatch ? 'text-[#255A75]' : 'text-[#A06034]',
              ].join(' ')}
            >
              {isBatch ? 'Batch Cook' : entry.slot}
            </span>
            <button
              type="button"
              onClick={onDelete}
              className="opacity-65 hover:opacity-100 text-[#9A3C29] cursor-pointer"
              aria-label="Remove from calendar"
            >
              <X className="w-3 h-3" />
            </button>
          </div>

          <button
            type="button"
            onClick={onOpen}
            className={[
              'block text-left font-display text-xs font-bold leading-snug text-[#44332A] hover:text-[#D96B43] line-clamp-2 cursor-pointer',
              isDone ? 'line-through decoration-[#5C946E]' : '',
            ].join(' ')}
          >
            {recipe.title}
          </button>
        </div>
      </div>

      {/* Quick Complete Button */}
      <div className="mt-1.5 pt-1.5 border-t border-dashed border-[#E4D5C4] flex items-center justify-between gap-1">
        <span className="text-[10px] font-bold text-[#7A6457] truncate">
          {recipe.cuisine} · {recipe.prepMinutes}m
        </span>

        {isDone ? (
          <span className="inline-flex items-center gap-0.5 text-[10px] font-extrabold text-[#2D623E]">
            <CheckCircle2 className="w-3 h-3" />
            {isBatch ? 'Stocked' : 'Cooked'}
          </span>
        ) : (
          <button
            type="button"
            onClick={onComplete}
            className={[
              'inline-flex items-center gap-0.5 rounded-full border border-[#44332A] px-2 py-0.5 text-[10px] font-extrabold text-white cursor-pointer',
              isBatch
                ? 'bg-[#5C946E] hover:bg-[#4b7d5b]'
                : 'bg-[#D96B43] hover:bg-[#c55b34]',
            ].join(' ')}
            title={
              isBatch
                ? 'Mark batch done & stock freezer!'
                : 'Mark cooked & deduct used stock!'
            }
          >
            {isBatch ? <Check className="w-2.5 h-2.5" /> : <Flame className="w-2.5 h-2.5" />}
            {isBatch ? 'Stock' : 'Cook'}
          </button>
        )}
      </div>
    </div>
  );
};
