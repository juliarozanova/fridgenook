import React, { useEffect, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import type {
  ContainerType,
  CreateStockInput,
  StockItem,
  StockKind,
  StockLocation,
  StockShelf,
  UpdateStockInput,
} from '../../shared/types';
import { ACCENT_SWATCHES } from '../sprites';

interface StockModalProps {
  open: boolean;
  editingItem: StockItem | null;
  defaultLocation: StockLocation;
  onClose: () => void;
  onCreate: (input: CreateStockInput) => Promise<void>;
  onUpdate: (id: number, input: UpdateStockInput) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

const CONTAINER_OPTIONS: Array<{ value: ContainerType; label: string; hint: string }> = [
  { value: 'souper_cube', label: 'Souper Cube', hint: '1-cup or 2-cup frozen block' },
  { value: 'flat_pack', label: 'Flat Freezer Pack', hint: 'Zip bag frozen flat' },
  { value: 'ice_cube_bag', label: 'Ice Cube Pack', hint: 'Mini flavor cubes (garlic, herbs)' },
  { value: 'container', label: 'Fridge Container', hint: 'Glass / snap-lid tub' },
];

export const StockModal: React.FC<StockModalProps> = ({
  open,
  editingItem,
  defaultLocation,
  onClose,
  onCreate,
  onUpdate,
  onDelete,
}) => {
  const [name, setName] = useState('');
  const [kind, setKind] = useState<StockKind>('component');
  const [location, setLocation] = useState<StockLocation>(defaultLocation);
  const [containerType, setContainerType] = useState<ContainerType>('souper_cube');
  const [quantity, setQuantity] = useState('2');
  const [unit, setUnit] = useState('1-cup block');
  const [packSizeLabel, setPackSizeLabel] = useState('1-cup Souper Cube');
  const [contentsNote, setContentsNote] = useState('');
  const [accentColor, setAccentColor] = useState('#C85A3B');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingItem) {
      setName(editingItem.name);
      setKind(editingItem.kind);
      setLocation(editingItem.location);
      setContainerType(editingItem.containerType);
      setQuantity(String(editingItem.quantity));
      setUnit(editingItem.unit);
      setPackSizeLabel(editingItem.packSizeLabel);
      setContentsNote(editingItem.contentsNote);
      setAccentColor(editingItem.accentColor);
    } else {
      setName('');
      setKind('component');
      setLocation(defaultLocation);
      setContainerType(defaultLocation === 'fridge' ? 'container' : 'souper_cube');
      setQuantity('2');
      setUnit(defaultLocation === 'fridge' ? 'portion' : '1-cup block');
      setPackSizeLabel(defaultLocation === 'fridge' ? 'Fridge container' : '1-cup Souper Cube');
      setContentsNote('');
      setAccentColor('#C85A3B');
    }
  }, [open, editingItem, defaultLocation]);

  if (!open) return null;

  const computeShelf = (loc: StockLocation, ct: ContainerType): StockShelf => {
    if (loc === 'fridge') return 'fridge_main';
    return ct === 'souper_cube' ? 'freezer_cubes' : 'freezer_packs';
  };

  const handleContainerChange = (next: ContainerType) => {
    setContainerType(next);
    if (!editingItem) {
      if (next === 'souper_cube') {
        setUnit('1-cup block');
        setPackSizeLabel('1-cup Souper Cube');
      } else if (next === 'flat_pack') {
        setUnit('flat pack');
        setPackSizeLabel('Flat freezer pack');
      } else if (next === 'ice_cube_bag') {
        setUnit('ice cube');
        setPackSizeLabel('Pack of cubes');
      } else {
        setUnit('portion');
        setPackSizeLabel('Fridge container');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      const shelf = computeShelf(location, containerType);
      const parsedQty = Math.max(0, Number(quantity) || 0);
      if (editingItem) {
        await onUpdate(editingItem.id, {
          name: name.trim(),
          kind,
          location,
          shelf,
          containerType,
          quantity: parsedQty,
          unit: unit.trim() || 'portion',
          packSizeLabel: packSizeLabel.trim(),
          contentsNote: contentsNote.trim(),
          accentColor,
        });
      } else {
        await onCreate({
          name: name.trim(),
          kind,
          location,
          shelf,
          containerType,
          quantity: parsedQty,
          unit: unit.trim() || 'portion',
          packSizeLabel: packSizeLabel.trim(),
          contentsNote: contentsNote.trim(),
          accentColor,
        });
      }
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
        className="animate-pop relative w-full sm:max-w-lg max-h-[90vh] overflow-y-auto rounded-t-[26px] sm:rounded-[26px] bg-[#FFFDF8] border-[3px] border-[#44332A] shadow-[6px_6px_0px_rgba(68,51,42,0.9)] p-5 sm:p-6"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-xl font-bold text-[#44332A]">
            {editingItem ? 'Edit Stocked Pack' : 'Add to Freezer / Fridge'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F5EBDC] hover:bg-[#EBDAC3] border-2 border-[#44332A] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3.5">
          {/* Name */}
          <div>
            <label className="block text-xs font-extrabold text-[#5E493D] mb-1">
              Pack Label Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Mashed potatoes, Chili oil chicken..."
              className="w-full rounded-xl border-2 border-[#44332A] bg-white px-3 py-2 text-sm font-bold text-[#44332A] focus:outline-none focus:ring-2 focus:ring-[#D96B43]"
            />
          </div>

          {/* Location & Kind */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-extrabold text-[#5E493D] mb-1">Location</label>
              <div className="grid grid-cols-2 gap-1.5">
                {(['freezer', 'fridge'] as const).map((loc) => (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => {
                      setLocation(loc);
                      if (loc === 'fridge') handleContainerChange('container');
                      else if (containerType === 'container') handleContainerChange('souper_cube');
                    }}
                    className={[
                      'rounded-xl border-2 px-2.5 py-1.5 text-xs font-extrabold capitalize cursor-pointer',
                      location === loc
                        ? 'bg-[#DFF2FF] border-[#44332A] text-[#235470] shadow-[1.5px_1.5px_0_rgba(68,51,42,0.7)]'
                        : 'bg-white border-[#D6C6B6] text-[#755E52]',
                    ].join(' ')}
                  >
                    {loc}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-[#5E493D] mb-1">Type</label>
              <select
                value={kind}
                onChange={(e) => setKind(e.target.value as StockKind)}
                className="w-full rounded-xl border-2 border-[#44332A] bg-white px-2.5 py-1.5 text-xs font-extrabold text-[#44332A]"
              >
                <option value="component">Meal Component</option>
                <option value="full_meal">Full Frozen Meal</option>
                <option value="fresh">Fresh Staple</option>
              </select>
            </div>
          </div>

          {/* Container Illustration Style */}
          <div>
            <label className="block text-xs font-extrabold text-[#5E493D] mb-1">
              Container Illustration
            </label>
            <div className="grid grid-cols-2 gap-2">
              {CONTAINER_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleContainerChange(opt.value)}
                  className={[
                    'rounded-xl border-2 p-2 text-left transition cursor-pointer',
                    containerType === opt.value
                      ? 'bg-[#FEF3D5] border-[#44332A] shadow-[2px_2px_0_rgba(68,51,42,0.75)]'
                      : 'bg-white border-[#DDD0C1] hover:border-[#44332A]/60',
                  ].join(' ')}
                >
                  <div className="text-xs font-extrabold text-[#44332A]">{opt.label}</div>
                  <div className="text-[10.5px] font-semibold text-[#7A6457]">{opt.hint}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Quantity & Unit */}
          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-xs font-extrabold text-[#5E493D] mb-1">Qty</label>
              <input
                type="number"
                min="0"
                step="0.5"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full rounded-xl border-2 border-[#44332A] bg-white px-3 py-1.5 text-sm font-extrabold text-[#44332A]"
              />
            </div>
            <div>
              <label className="block text-xs font-extrabold text-[#5E493D] mb-1">Unit</label>
              <input
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="1-cup block"
                className="w-full rounded-xl border-2 border-[#44332A] bg-white px-2.5 py-1.5 text-xs font-bold text-[#44332A]"
              />
            </div>
            <div>
              <label className="block text-xs font-extrabold text-[#5E493D] mb-1">Tape Subtitle</label>
              <input
                type="text"
                value={packSizeLabel}
                onChange={(e) => setPackSizeLabel(e.target.value)}
                placeholder="1-cup cube"
                className="w-full rounded-xl border-2 border-[#44332A] bg-white px-2.5 py-1.5 text-xs font-bold text-[#44332A]"
              />
            </div>
          </div>

          {/* Contents Note */}
          <div>
            <label className="block text-xs font-extrabold text-[#5E493D] mb-1">
              What&apos;s Inside? (Notes)
            </label>
            <textarea
              rows={2}
              value={contentsNote}
              onChange={(e) => setContentsNote(e.target.value)}
              placeholder="e.g., Pork mince + prawns + spring onion + garlic + bok choy..."
              className="w-full rounded-xl border-2 border-[#44332A] bg-white px-3 py-2 text-xs font-bold text-[#44332A] focus:outline-none focus:ring-2 focus:ring-[#D96B43]"
            />
          </div>

          {/* Food Color Swatch */}
          <div>
            <label className="block text-xs font-extrabold text-[#5E493D] mb-1.5">
              Pack Tint Color
            </label>
            <div className="flex flex-wrap gap-2">
              {ACCENT_SWATCHES.map((sw) => (
                <button
                  key={sw.hex}
                  type="button"
                  onClick={() => setAccentColor(sw.hex)}
                  title={sw.label}
                  className={[
                    'h-7 w-7 rounded-full border-2 cursor-pointer transition-transform',
                    accentColor === sw.hex
                      ? 'border-[#44332A] scale-115 ring-2 ring-[#D96B43] ring-offset-1'
                      : 'border-[#44332A]/40 hover:scale-105',
                  ].join(' ')}
                  style={{ backgroundColor: sw.hex }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-5 pt-4 border-t-2 border-dashed border-[#E4D5C4] flex items-center justify-between gap-2">
          {editingItem ? (
            <button
              type="button"
              onClick={async () => {
                await onDelete(editingItem.id);
                onClose();
              }}
              className="inline-flex items-center gap-1 rounded-full hover:bg-[#FDECE8] px-3 py-1.5 text-xs font-extrabold text-[#9A3C29] cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Remove
            </button>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full bg-[#FFFDF8] hover:bg-[#F5EBDC] border-2 border-[#44332A] px-4 py-1.5 text-xs font-extrabold text-[#44332A] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || !name.trim()}
              className="rounded-full bg-[#D96B43] hover:bg-[#c55b34] disabled:opacity-50 text-white border-2 border-[#44332A] px-5 py-1.5 text-xs font-extrabold ink-shadow-sm cursor-pointer"
            >
              {saving ? 'Saving...' : editingItem ? 'Save Changes' : 'Add to Stock'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
