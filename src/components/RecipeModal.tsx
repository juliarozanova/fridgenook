import React, { useEffect, useState } from 'react';
import { Plus, Star, Trash2, X } from 'lucide-react';
import type { CreateRecipeInput, RecipeKind, StockItem } from '../../shared/types';
import { CUISINE_OPTIONS, SPRITE_OPTIONS } from '../sprites';

interface RecipeModalProps {
  open: boolean;
  defaultKind: RecipeKind;
  stock: StockItem[];
  onClose: () => void;
  onCreate: (input: CreateRecipeInput) => Promise<void>;
}

export const RecipeModal: React.FC<RecipeModalProps> = ({
  open,
  defaultKind,
  stock,
  onClose,
  onCreate,
}) => {
  const [title, setTitle] = useState('');
  const [kind, setKind] = useState<RecipeKind>(defaultKind);
  const [isFavorite, setIsFavorite] = useState(true);
  const [cuisine, setCuisine] = useState('Comfort');
  const [description, setDescription] = useState('');
  const [spriteKey, setSpriteKey] = useState('adobo-bowl');
  const [prepMinutes, setPrepMinutes] = useState('15');
  const [defrostNote, setDefrostNote] = useState('Straight from frozen');
  const [servings, setServings] = useState('1');
  const [linkedStock, setLinkedStock] = useState<Array<{ stockItemId: number; qty: number }>>([]);
  const [freshText, setFreshText] = useState('');
  const [stepsText, setStepsText] = useState('');
  const [yieldStockId, setYieldStockId] = useState<number>(stock[0]?.id ?? 0);
  const [yieldQty, setYieldQty] = useState('4');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTitle('');
    setKind(defaultKind);
    setIsFavorite(true);
    setCuisine('Comfort');
    setDescription('');
    setSpriteKey(defaultKind === 'batch_cook' ? 'batch-pot' : 'adobo-bowl');
    setPrepMinutes(defaultKind === 'batch_cook' ? '45' : '15');
    setDefrostNote(
      defaultKind === 'batch_cook' ? 'Weekend batch cook — freeze in cubes' : 'Straight from frozen',
    );
    setServings(defaultKind === 'batch_cook' ? '4' : '1');
    setLinkedStock(stock[0] && defaultKind === 'weeknight' ? [{ stockItemId: stock[0].id, qty: 1 }] : []);
    setFreshText('');
    setStepsText('');
    setYieldStockId(stock[0]?.id ?? 0);
    setYieldQty('4');
  }, [open, defaultKind, stock]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      const ingredients: CreateRecipeInput['ingredients'] = [];

      if (kind === 'weeknight') {
        for (const item of linkedStock) {
          const st = stock.find((s) => s.id === item.stockItemId);
          if (!st) continue;
          ingredients.push({
            stockItemId: st.id,
            name: st.name,
            amountQty: item.qty,
            amountUnit: st.unit,
            isFreshAddon: false,
          });
        }
      }

      const freshLines = freshText
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);
      for (const line of freshLines) {
        ingredients.push({
          stockItemId: null,
          name: line,
          amountQty: 1,
          amountUnit: 'as needed',
          isFreshAddon: true,
        });
      }

      const steps = stepsText
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);

      const yields: CreateRecipeInput['yields'] = [];
      if (kind === 'batch_cook' && yieldStockId) {
        const target = stock.find((s) => s.id === yieldStockId);
        if (target) {
          yields.push({
            stockItemId: target.id,
            yieldName: target.name,
            yieldQty: Math.max(1, Number(yieldQty) || 1),
            yieldUnit: target.unit,
          });
        }
      }

      await onCreate({
        title: title.trim(),
        kind,
        isFavorite,
        cuisine,
        description: description.trim() || 'Cozy home-cooked favourite.',
        spriteKey,
        prepMinutes: Math.max(1, Number(prepMinutes) || 15),
        defrostNote: defrostNote.trim() || 'Straight from frozen',
        servings: Math.max(1, Number(servings) || 1),
        steps,
        tags: [kind === 'batch_cook' ? 'weekend-batch' : 'weeknight'],
        ingredients,
        yields,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#33241C]/45 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="animate-pop relative w-full sm:max-w-xl max-h-[90vh] overflow-y-auto rounded-t-[26px] sm:rounded-[26px] bg-[#FFFDF8] border-[3px] border-[#44332A] shadow-[6px_6px_0px_rgba(68,51,42,0.9)] p-5 sm:p-6"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-xl font-bold text-[#44332A]">Create New Recipe</h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F5EBDC] hover:bg-[#EBDAC3] border-2 border-[#44332A] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3.5">
          {/* Kind & Favourite toggle */}
          <div className="grid grid-cols-2 gap-2">
            {(['weeknight', 'batch_cook'] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setKind(k)}
                className={[
                  'rounded-xl border-2 py-2 text-xs font-extrabold cursor-pointer',
                  kind === k
                    ? 'bg-[#FEF0B2] border-[#44332A] text-[#44332A] shadow-[1.5px_1.5px_0_rgba(68,51,42,0.75)]'
                    : 'bg-white border-[#DDD0C1] text-[#755E52]',
                ].join(' ')}
              >
                {k === 'weeknight' ? 'Weeknight Meal' : 'Weekend Batch Cook'}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-extrabold text-[#5E493D] mb-1">Recipe Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Spicy Salmon Onigiri, Adobo Quesadilla..."
                className="w-full rounded-xl border-2 border-[#44332A] bg-white px-3 py-2 text-sm font-bold text-[#44332A]"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-[#5E493D] mb-1">Cuisine</label>
              <select
                value={cuisine}
                onChange={(e) => setCuisine(e.target.value)}
                className="w-full rounded-xl border-2 border-[#44332A] bg-white px-2.5 py-2 text-xs font-extrabold text-[#44332A]"
              >
                {CUISINE_OPTIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="One cozy sentence describing this meal..."
              className="flex-1 rounded-xl border-2 border-[#44332A] bg-white px-3 py-1.5 text-xs font-bold text-[#44332A]"
            />
            <button
              type="button"
              onClick={() => setIsFavorite((v) => !v)}
              className={[
                'inline-flex items-center gap-1 rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold shrink-0 cursor-pointer',
                isFavorite
                  ? 'bg-[#FEF0B2] border-[#44332A] text-[#44332A]'
                  : 'bg-white border-[#DDD0C1] text-[#755E52]',
              ].join(' ')}
            >
              <Star className={['w-3.5 h-3.5', isFavorite ? 'fill-[#F2B125] text-[#44332A]' : ''].join(' ')} />
              Favourite
            </button>
          </div>

          {/* Pixel Art Sprite Picker (24 sprites!) */}
          <div>
            <label className="block text-xs font-extrabold text-[#5E493D] mb-1.5">
              Pick a Pixel Art Dish Sprite ({SPRITE_OPTIONS.length} dishes)
            </label>
            <div className="grid grid-cols-6 sm:grid-cols-8 gap-1.5 max-h-40 overflow-y-auto p-1 rounded-xl bg-[#FAF3E8] border border-[#DFCEBC]">
              {SPRITE_OPTIONS.map((sp) => (
                <button
                  key={sp.key}
                  type="button"
                  onClick={() => setSpriteKey(sp.key)}
                  title={sp.label}
                  className={[
                    'flex items-center justify-center rounded-xl border-2 p-1 transition cursor-pointer',
                    spriteKey === sp.key
                      ? 'bg-[#FFE7BC] border-[#44332A] ring-2 ring-[#D96B43] scale-105'
                      : 'bg-white border-[#DDD0C1] hover:border-[#44332A]/60',
                  ].join(' ')}
                >
                  <img src={sp.src} alt={sp.label} className="pixel-art h-9 w-9 object-contain" />
                </button>
              ))}
            </div>
          </div>

          {/* Prep, Servings, Defrost */}
          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-xs font-extrabold text-[#5E493D] mb-1">Prep (mins)</label>
              <input
                type="number"
                min="1"
                value={prepMinutes}
                onChange={(e) => setPrepMinutes(e.target.value)}
                className="w-full rounded-xl border-2 border-[#44332A] bg-white px-2.5 py-1.5 text-xs font-extrabold"
              />
            </div>
            <div>
              <label className="block text-xs font-extrabold text-[#5E493D] mb-1">Servings</label>
              <input
                type="number"
                min="1"
                value={servings}
                onChange={(e) => setServings(e.target.value)}
                className="w-full rounded-xl border-2 border-[#44332A] bg-white px-2.5 py-1.5 text-xs font-extrabold"
              />
            </div>
            <div>
              <label className="block text-xs font-extrabold text-[#5E493D] mb-1">Defrost Note</label>
              <input
                type="text"
                value={defrostNote}
                onChange={(e) => setDefrostNote(e.target.value)}
                className="w-full rounded-xl border-2 border-[#44332A] bg-white px-2.5 py-1.5 text-xs font-bold"
              />
            </div>
          </div>

          {/* Linked Fridge/Freezer Stock OR Batch Yields */}
          {kind === 'weeknight' ? (
            <div className="rounded-2xl bg-[#F4FBF6] border-2 border-[#94C4A3] p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-extrabold text-[#2F6240]">
                  Uses From Fridge / Freezer
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (stock.length === 0) return;
                    setLinkedStock([...linkedStock, { stockItemId: stock[0].id, qty: 1 }]);
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-white border border-[#44332A] px-2.5 py-0.5 text-[11px] font-extrabold text-[#44332A] cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Add Pack
                </button>
              </div>
              <div className="space-y-2">
                {linkedStock.map((row, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <select
                      value={row.stockItemId}
                      onChange={(e) => {
                        const next = [...linkedStock];
                        next[idx] = { ...row, stockItemId: Number(e.target.value) };
                        setLinkedStock(next);
                      }}
                      className="flex-1 rounded-lg border-2 border-[#44332A] bg-white px-2 py-1 text-xs font-bold"
                    >
                      {stock.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.unit})
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min="0.5"
                      step="0.5"
                      value={row.qty}
                      onChange={(e) => {
                        const next = [...linkedStock];
                        next[idx] = { ...row, qty: Number(e.target.value) || 1 };
                        setLinkedStock(next);
                      }}
                      className="w-16 rounded-lg border-2 border-[#44332A] bg-white px-2 py-1 text-xs font-extrabold text-center"
                    />
                    <button
                      type="button"
                      onClick={() => setLinkedStock(linkedStock.filter((_, i) => i !== idx))}
                      className="text-[#9A3C29] p-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-[#E8F6EE] border-2 border-[#5C946E] p-3">
              <span className="block text-xs font-extrabold text-[#2E623F] mb-2">
                Restocks Freezer Item
              </span>
              <div className="flex items-center gap-2">
                <select
                  value={yieldStockId}
                  onChange={(e) => setYieldStockId(Number(e.target.value))}
                  className="flex-1 rounded-lg border-2 border-[#44332A] bg-white px-2 py-1.5 text-xs font-bold"
                >
                  {stock.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.unit})
                    </option>
                  ))}
                </select>
                <span className="text-xs font-extrabold text-[#2E623F]">×</span>
                <input
                  type="number"
                  min="1"
                  value={yieldQty}
                  onChange={(e) => setYieldQty(e.target.value)}
                  className="w-16 rounded-lg border-2 border-[#44332A] bg-white px-2 py-1.5 text-xs font-extrabold text-center"
                />
              </div>
            </div>
          )}

          {/* Fresh add-ons & Steps */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-extrabold text-[#5E493D] mb-1">
                Fresh / Pantry Add-ons (1 per line)
              </label>
              <textarea
                rows={3}
                value={freshText}
                onChange={(e) => setFreshText(e.target.value)}
                placeholder={'Avocado\nLime wedge\nCilantro'}
                className="w-full rounded-xl border-2 border-[#44332A] bg-white px-2.5 py-1.5 text-xs font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-extrabold text-[#5E493D] mb-1">
                Quick Steps (1 per line)
              </label>
              <textarea
                rows={3}
                value={stepsText}
                onChange={(e) => setStepsText(e.target.value)}
                placeholder={'Warm rice & chicken\nAssemble in bowl\nTop with lime!'}
                className="w-full rounded-xl border-2 border-[#44332A] bg-white px-2.5 py-1.5 text-xs font-bold"
              />
            </div>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t-2 border-dashed border-[#E4D5C4] flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-[#FFFDF8] hover:bg-[#F5EBDC] border-2 border-[#44332A] px-4 py-1.5 text-xs font-extrabold text-[#44332A] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || !title.trim()}
            className="rounded-full bg-[#5C946E] hover:bg-[#4b7d5b] disabled:opacity-50 text-white border-2 border-[#44332A] px-5 py-1.5 text-xs font-extrabold ink-shadow-sm cursor-pointer"
          >
            {saving ? 'Creating...' : 'Save Recipe'}
          </button>
        </div>
      </form>
    </div>
  );
};
