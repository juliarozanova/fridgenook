import React, { useMemo, useState } from 'react';
import {
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Leaf,
  Plus,
  ShoppingBasket,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { GroceryAisle, GroceryListItem, WeekPlanResponse } from '../../shared/types';

interface GroceryListProps {
  plan: WeekPlanResponse | null;
  onChangeWeek: (weekStart: string) => void;
  onToggleItem: (item: GroceryListItem) => Promise<void>;
  onAddManual: (name: string, aisle: GroceryAisle, quantityNote?: string) => Promise<void>;
  onDeleteManual: (key: string) => Promise<void>;
  onGoToPlanner: () => void;
}

const AISLES: GroceryAisle[] = [
  'Produce',
  'Dairy & Eggs',
  'Meat & Fish',
  'Chilled & Other',
  'Bakery & Grains',
  'Pantry & Condiments',
];

const AISLE_ACCENTS: Record<GroceryAisle, { bg: string; border: string; text: string }> = {
  Produce: { bg: 'bg-[#E5F4E8]', border: 'border-[#5C946E]', text: 'text-[#265736]' },
  'Dairy & Eggs': { bg: 'bg-[#FFF5D6]', border: 'border-[#CFA03A]', text: 'text-[#73510A]' },
  'Meat & Fish': { bg: 'bg-[#FDEAE5]', border: 'border-[#C96B56]', text: 'text-[#8C3220]' },
  'Chilled & Other': { bg: 'bg-[#E6F4FC]', border: 'border-[#5B98B8]', text: 'text-[#215470]' },
  'Bakery & Grains': { bg: 'bg-[#F8ECDC]', border: 'border-[#B98E5C]', text: 'text-[#6E4D24]' },
  'Pantry & Condiments': { bg: 'bg-[#F4EFF8]', border: 'border-[#967DB3]', text: 'text-[#4E3869]' },
};

function addDaysLocal(dateStr: string, days: number): string {
  const d = new Date(dateStr + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function formatShortDate(dateStr: string): string {
  const d = new Date(dateStr + 'T12:00:00Z');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
}

export const GroceryList: React.FC<GroceryListProps> = ({
  plan,
  onChangeWeek,
  onToggleItem,
  onAddManual,
  onDeleteManual,
  onGoToPlanner,
}) => {
  const [newName, setNewName] = useState('');
  const [newAisle, setNewAisle] = useState<GroceryAisle>('Produce');
  const [newQty, setNewQty] = useState('');
  const [adding, setAdding] = useState(false);

  const toBuyItems = useMemo(
    () => (plan?.groceries ?? []).filter((g) => !g.alreadyInStock),
    [plan],
  );
  const inStockItems = useMemo(
    () => (plan?.groceries ?? []).filter((g) => g.alreadyInStock),
    [plan],
  );

  const checkedCount = toBuyItems.filter((g) => g.isChecked).length;

  const groupedByAisle = useMemo(() => {
    const map = new Map<GroceryAisle, GroceryListItem[]>();
    for (const aisle of AISLES) map.set(aisle, []);
    for (const item of toBuyItems) {
      const list = map.get(item.aisle) ?? [];
      list.push(item);
      map.set(item.aisle, list);
    }
    return AISLES.map((aisle) => ({ aisle, items: map.get(aisle) ?? [] })).filter(
      (g) => g.items.length > 0,
    );
  }, [toBuyItems]);

  if (!plan) {
    return (
      <div className="hand-card p-10 text-center">
        <p className="font-display text-lg font-bold text-[#44332A]">Building your grocery list...</p>
      </div>
    );
  }

  const handleSubmitManual = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setAdding(true);
    try {
      await onAddManual(newName.trim(), newAisle, newQty.trim());
      setNewName('');
      setNewQty('');
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="flex flex-col gap-5 max-w-4xl mx-auto">
      {/* Header Card */}
      <div className="relative rounded-[26px] border-[3px] border-[#44332A] bg-gradient-to-br from-[#FFFDF7] via-[#FFF8EA] to-[#F3F8EE] p-4 sm:p-5 shadow-[5px_5px_0px_rgba(68,51,42,0.88)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[15px] bg-[#FEF0B2] border-2 border-[#44332A] ink-shadow-sm">
              <ShoppingBasket className="w-5 h-5 text-[#8C5B10]" />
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
                  Groceries · {formatShortDate(plan.weekStart)} – {formatShortDate(plan.weekEnd)}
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
              <p className="font-hand text-[17px] font-bold text-[#755E52] mt-0.5">
                Auto-built from your planned weeknight meals &amp; weekend batch cooks — minus what&apos;s already stocked!
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onGoToPlanner}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#D3ECE0] hover:bg-[#c0e3d2] border-2 border-[#44332A] px-3.5 py-1.5 text-xs font-extrabold text-[#44332A] ink-shadow-sm cursor-pointer"
          >
            <CalendarDays className="w-3.5 h-3.5" />
            Edit Week Plan
          </button>
        </div>

        {/* Shopping Progress Bar */}
        {toBuyItems.length > 0 && (
          <div className="mt-4 pt-3 border-t border-dashed border-[#D8C5B0]">
            <div className="flex items-center justify-between text-xs font-extrabold text-[#5E493D] mb-1.5">
              <span>
                Shopping progress: {checkedCount} of {toBuyItems.length} in basket
              </span>
              {plan.variety.sharedPerishablesCount > 0 && (
                <span className="inline-flex items-center gap-1 text-[#2D623E]">
                  <Leaf className="w-3.5 h-3.5" />
                  {plan.variety.sharedPerishablesCount} perishables reused across multiple meals!
                </span>
              )}
            </div>
            <div className="h-3 w-full rounded-full bg-[#F3E7D7] border-[1.5px] border-[#44332A] overflow-hidden">
              <div
                className="h-full bg-[#5C946E] transition-all duration-300"
                style={{ width: `${Math.round((checkedCount / toBuyItems.length) * 100)}%` }}
              />
            </div>
          </div>
        )}

        {/* Quick Add Custom Manual Item */}
        <form onSubmit={handleSubmitManual} className="mt-4 flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Add extra item (e.g. Oat milk, Coffee beans, Strawberries)..."
            className="flex-1 min-w-[180px] rounded-full border-2 border-[#44332A] bg-white px-3.5 py-1.5 text-xs font-bold text-[#44332A] focus:outline-none focus:ring-2 focus:ring-[#D96B43]"
          />
          <input
            type="text"
            value={newQty}
            onChange={(e) => setNewQty(e.target.value)}
            placeholder="Qty (optional)"
            className="w-28 rounded-full border-2 border-[#44332A] bg-white px-3 py-1.5 text-xs font-bold text-[#44332A]"
          />
          <select
            value={newAisle}
            onChange={(e) => setNewAisle(e.target.value as GroceryAisle)}
            className="rounded-full border-2 border-[#44332A] bg-white px-3 py-1.5 text-xs font-extrabold text-[#44332A]"
          >
            {AISLES.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={adding || !newName.trim()}
            className="inline-flex items-center gap-1 rounded-full bg-[#5C946E] hover:bg-[#4b7d5b] disabled:opacity-50 text-white border-2 border-[#44332A] px-3.5 py-1.5 text-xs font-extrabold ink-shadow-sm cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" />
            Add
          </button>
        </form>
      </div>

      {/* Empty State */}
      {groupedByAisle.length === 0 ? (
        <div className="hand-card p-8 text-center flex flex-col items-center gap-3">
          <Sparkles className="w-10 h-10 text-[#D96B43]" />
          <div>
            <h3 className="font-display text-lg font-bold text-[#44332A]">
              Your shopping list for this week is empty!
            </h3>
            <p className="mt-1 text-xs font-bold text-[#755E52] max-w-md">
              Plan some weeknight dinners or a weekend batch cook on the Planner tab (or hit{' '}
              <strong>Smart Fill Week</strong>) and every fresh ingredient will appear right here by aisle!
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToPlanner}
            className="rounded-full bg-[#D96B43] hover:bg-[#c55b34] text-white border-2 border-[#44332A] px-4 py-2 text-xs font-extrabold ink-shadow-sm cursor-pointer"
          >
            Open Weekly Planner
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {groupedByAisle.map(({ aisle, items }) => {
            const theme = AISLE_ACCENTS[aisle];
            return (
              <section key={aisle} className="hand-card p-4 flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-dashed border-[#DFCEBC]">
                  <span
                    className={[
                      'inline-flex items-center rounded-full border-[1.5px] px-3 py-0.5 font-display text-xs font-bold',
                      theme.bg,
                      theme.border,
                      theme.text,
                    ].join(' ')}
                  >
                    {aisle}
                  </span>
                  <span className="text-[11px] font-extrabold text-[#8A7162]">
                    {items.filter((i) => i.isChecked).length}/{items.length}
                  </span>
                </div>

                <ul className="space-y-2">
                  {items.map((item) => (
                    <li
                      key={item.key}
                      className={[
                        'flex items-start justify-between gap-2.5 rounded-xl border-[1.5px] p-2.5 transition',
                        item.isChecked
                          ? 'bg-[#F6F4EF] border-[#DDD2C5] opacity-65'
                          : 'bg-white border-[#44332A]/45 hover:border-[#44332A]',
                      ].join(' ')}
                    >
                      <button
                        type="button"
                        onClick={() => onToggleItem(item)}
                        className="flex items-start gap-2.5 text-left flex-1 min-w-0 cursor-pointer"
                      >
                        <span
                          className={[
                            'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition',
                            item.isChecked
                              ? 'bg-[#5C946E] border-[#44332A] text-white'
                              : 'bg-[#FFFDF8] border-[#44332A]',
                          ].join(' ')}
                        >
                          {item.isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={[
                                'text-sm font-extrabold text-[#44332A] leading-snug',
                                item.isChecked ? 'line-through text-[#8A7162]' : '',
                              ].join(' ')}
                            >
                              {item.name}
                            </span>

                            {item.isPerishable && item.perishableUseCount >= 2 && (
                              <span className="inline-flex items-center gap-0.5 rounded-full bg-[#DFF2E5] border border-[#4D855E] px-1.5 py-[1px] text-[9.5px] font-extrabold text-[#245534]">
                                <Leaf className="w-2.5 h-2.5" />
                                {item.perishableUseCount}× reused
                              </span>
                            )}
                            {item.isPerishable && item.perishableUseCount === 1 && (
                              <span className="rounded-full bg-[#FFF3E0] border border-[#D98243] px-1.5 py-[1px] text-[9.5px] font-extrabold text-[#8F4314]">
                                perishable · 1×
                              </span>
                            )}
                          </div>

                          {item.usedBy.length > 0 && (
                            <div className="mt-1 flex flex-wrap gap-1">
                              {item.usedBy.map((u, idx) => (
                                <span
                                  key={`${u.recipeId}-${idx}`}
                                  className={[
                                    'rounded-full px-1.5 py-[1px] text-[10px] font-bold border',
                                    u.recipeKind === 'batch_cook'
                                      ? 'bg-[#E9F5FC] border-[#8CC0DB] text-[#235670]'
                                      : 'bg-[#FAF3E8] border-[#DFCEBC] text-[#6E5649]',
                                  ].join(' ')}
                                >
                                  {u.recipeTitle}
                                </span>
                              ))}
                            </div>
                          )}

                          {item.isManual && item.quantityNotes.length > 0 && (
                            <div className="mt-0.5 text-[11px] font-bold text-[#7A6457]">
                              {item.quantityNotes.join(', ')}
                            </div>
                          )}
                        </div>
                      </button>

                      {item.isManual && (
                        <button
                          type="button"
                          onClick={() => onDeleteManual(item.key)}
                          className="p-1 text-[#9A3C29] hover:bg-[#FDECE8] rounded-full cursor-pointer"
                          aria-label={`Delete ${item.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}

      {/* Already in Fridge/Freezer (Skip!) */}
      {inStockItems.length > 0 && (
        <div className="rounded-[20px] border-2 border-dashed border-[#7DB38E] bg-[#F2FAF4] p-4">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle2 className="w-4 h-4 text-[#3A754E]" />
            <h3 className="font-display text-sm font-bold text-[#2B5D3C]">
              Already in Your Fridge / Freezer — Skip Buying! ({inStockItems.length})
            </h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {inStockItems.map((item) => (
              <span
                key={item.key}
                className="inline-flex items-center gap-1.5 rounded-full bg-white border-[1.5px] border-[#7DB38E] px-3 py-1 text-xs font-extrabold text-[#2B5D3C]"
              >
                <Check className="w-3 h-3" />
                <span>{item.name}</span>
                {item.stockNote && (
                  <span className="text-[10.5px] font-bold text-[#5E8C6C]">({item.stockNote})</span>
                )}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
