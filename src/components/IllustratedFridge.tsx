import React from 'react';
import {
  Droplets,
  Minus,
  Pencil,
  Plus,
  RotateCcw,
  Snowflake,
  Sparkles,
  X,
} from 'lucide-react';
import type { StockItem } from '../../shared/types';
import { PackCard } from './PackCard';

interface IllustratedFridgeProps {
  stock: StockItem[];
  selectedIds: number[];
  hoveredId: number | null;
  highlightedStockIds: Set<number>;
  onHoverStart: (id: number) => void;
  onHoverEnd: () => void;
  onToggleSelect: (id: number) => void;
  onClearSelection: () => void;
  onAdjustQuantity: (item: StockItem, delta: number) => void;
  onToggleDefrost: (item: StockItem, delta: number) => void;
  onEditStock: (item: StockItem) => void;
  onAddStock: (defaultLocation?: 'freezer' | 'fridge') => void;
}

export const IllustratedFridge: React.FC<IllustratedFridgeProps> = ({
  stock,
  selectedIds,
  hoveredId,
  highlightedStockIds,
  onHoverStart,
  onHoverEnd,
  onToggleSelect,
  onClearSelection,
  onAdjustQuantity,
  onToggleDefrost,
  onEditStock,
  onAddStock,
}) => {
  const freezerCubes = stock.filter((s) => s.location === 'freezer' && s.shelf === 'freezer_cubes');
  const freezerPacks = stock.filter((s) => s.location === 'freezer' && s.shelf === 'freezer_packs');
  const fridgeItems = stock.filter((s) => s.location === 'fridge');
  const defrostingItems = stock.filter((s) => s.location === 'freezer' && s.defrostingQty > 0);

  const totalFrozenUnits = stock
    .filter((s) => s.location === 'freezer')
    .reduce((acc, s) => acc + Math.max(0, s.quantity - s.defrostingQty), 0);

  const activeInspectItem =
    selectedIds.length > 0
      ? stock.find((s) => s.id === selectedIds[selectedIds.length - 1]) ?? null
      : hoveredId !== null
        ? stock.find((s) => s.id === hoveredId) ?? null
        : null;

  return (
    <div className="flex flex-col gap-3">
      {/* The Hand-Drawn Retro Fridge & Freezer Cabinet */}
      <div className="flex flex-col">
        <div className="fridge-cabinet relative p-3 sm:p-4 overflow-visible">
        {/* Cute glossy curved cabinet highlight on left rim */}
        <div className="pointer-events-none absolute left-2 top-8 bottom-10 w-2 rounded-full bg-white/45" />

        {/* Cute retro fridge header bar & sticky magnet */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2">
            {/* Retro badge */}
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFDF8] border-2 border-[#44332A] px-3 py-1 ink-shadow-sm">
              <Snowflake className="w-4 h-4 text-[#4B8BA8]" />
              <span className="font-display text-sm font-bold tracking-wide text-[#44332A]">
                My Freezer &amp; Fridge
              </span>
            </div>
            {/* Little sticky-note magnet */}
            <span className="hidden sm:inline-flex items-center gap-1 rounded-[8px] bg-[#FEF0B2] border-[1.5px] border-[#44332A] px-2 py-0.5 font-hand text-[15px] font-bold text-[#44332A] rotate-[1.5deg] shadow-[1.5px_1.5px_0_rgba(68,51,42,0.5)]">
              {totalFrozenUnits} frozen · {defrostingItems.reduce((a, b) => a + b.defrostingQty, 0)} thawing
            </span>
          </div>

          <button
            type="button"
            onClick={() => onAddStock('freezer')}
            className="inline-flex items-center gap-1 rounded-full bg-[#D96B43] hover:bg-[#c85d36] active:translate-y-[1px] text-white border-2 border-[#44332A] px-3 py-1 text-xs font-extrabold ink-shadow-sm transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" />
            Add Stock
          </button>
        </div>

        {/* ================= FREEZER COMPARTMENT ================= */}
        <div className="relative rounded-[20px] border-[2.5px] border-[#44332A] bg-[#E8F5FB] p-2.5 sm:p-3 overflow-hidden shadow-[inset_0_3px_0_rgba(255,255,255,0.8)]">
          {/* Hand-drawn frost corner sparkles SVG */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute right-2 top-2 w-12 h-12 text-[#87C1DC]/55"
            viewBox="0 0 64 64"
            fill="none"
          >
            <path
              d="M32 6V58M6 32H58M14 14L50 50M50 14L14 50"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="14" cy="48" r="3" fill="currentColor" />
            <circle cx="52" cy="18" r="2.5" fill="currentColor" />
          </svg>

          {/* Compartment title */}
          <div className="mb-2 flex items-center justify-between">
            <div className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#68B2D4] border border-[#44332A]" />
              <span className="font-display text-xs font-bold uppercase tracking-wider text-[#2F637D]">
                Freezer · -18°C
              </span>
            </div>
            <span className="text-[11px] font-bold text-[#4B7E98]">
              Hover to preview · Click to pin
            </span>
          </div>

          {/* Shelf 1: Souper Cubes & Blocks */}
          <div className="mb-3">
            <div className="mb-1.5 flex items-center justify-between px-0.5">
              <span className="font-hand text-[16px] font-bold text-[#3D677D]">
                Souper Cubes &amp; Meal Blocks
              </span>
              <span className="text-[10.5px] font-bold text-[#5C89A0]">
                {freezerCubes.length} packs
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {freezerCubes.map((item) => (
                <PackCard
                  key={item.id}
                  item={item}
                  isSelected={selectedIds.includes(item.id)}
                  isHovered={hoveredId === item.id}
                  isRecipeHighlighted={highlightedStockIds.has(item.id)}
                  onHoverStart={onHoverStart}
                  onHoverEnd={onHoverEnd}
                  onToggleSelect={onToggleSelect}
                />
              ))}
            </div>

            {/* Illustrated frosted glass shelf lip */}
            <div className="mt-2.5 h-2 rounded-full bg-gradient-to-b from-white/95 to-[#B9DFEE] border-[1.5px] border-[#44332A]/45 shadow-[0_2px_0_rgba(68,51,42,0.12)]" />
          </div>

          {/* Shelf 2: Flat Packs & Flavor Ice Cubes Drawer */}
          <div>
            <div className="mb-1.5 flex items-center justify-between px-0.5">
              <span className="font-hand text-[16px] font-bold text-[#3D677D]">
                Flat Freezer Packs &amp; Flavor Cubes
              </span>
              <span className="text-[10.5px] font-bold text-[#5C89A0]">
                {freezerPacks.length} packs
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {freezerPacks.map((item) => (
                <PackCard
                  key={item.id}
                  item={item}
                  isSelected={selectedIds.includes(item.id)}
                  isHovered={hoveredId === item.id}
                  isRecipeHighlighted={highlightedStockIds.has(item.id)}
                  onHoverStart={onHoverStart}
                  onHoverEnd={onHoverEnd}
                  onToggleSelect={onToggleSelect}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Retro Seal Divider with little metallic handle accent */}
        <div className="my-2.5 flex items-center gap-2 px-2">
          <div className="h-[3px] flex-1 rounded-full bg-[#44332A]/25" />
          <div className="h-3.5 w-16 rounded-full bg-[#F7FAFC] border-2 border-[#44332A] shadow-[1.5px_1.5px_0_rgba(68,51,42,0.6)]" />
          <div className="h-[3px] flex-1 rounded-full bg-[#44332A]/25" />
        </div>

        {/* ================= FRIDGE COMPARTMENT ================= */}
        <div className="relative rounded-[20px] border-[2.5px] border-[#44332A] bg-[#FFFCF3] p-2.5 sm:p-3 shadow-[inset_0_3px_0_rgba(255,255,255,0.9)]">
          <div className="mb-2 flex items-center justify-between">
            <div className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#7FB069] border border-[#44332A]" />
              <span className="font-display text-xs font-bold uppercase tracking-wider text-[#4C724A]">
                Fridge · 4°C
              </span>
            </div>
            <button
              type="button"
              onClick={() => onAddStock('fridge')}
              className="text-[11px] font-extrabold text-[#5C946E] hover:text-[#427051] underline underline-offset-2 cursor-pointer"
            >
              + Add fridge item
            </button>
          </div>

          {/* Defrosting Tray */}
          <div className="mb-3 rounded-[14px] border-2 border-dashed border-[#68A7C4] bg-[#F1F9FD] p-2">
            <div className="flex items-center justify-between mb-1.5">
              <span className="inline-flex items-center gap-1 font-hand text-[16px] font-bold text-[#2F637D]">
                <Droplets className="w-3.5 h-3.5 text-[#4B8BA8]" />
                Defrosting Shelf (Ready for tonight / tomorrow)
              </span>
            </div>

            {defrostingItems.length === 0 ? (
              <p className="text-[11.5px] font-semibold text-[#5E869B] px-1 py-1">
                Click any freezer pack above and tap <strong className="text-[#2F637D]">Thaw 1</strong> to move a block down here!
              </p>
            ) : (
              <div className="flex flex-col gap-1.5">
                {defrostingItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border-[1.5px] border-[#44332A] bg-white px-2.5 py-1.5 shadow-[1.5px_1.5px_0_rgba(68,51,42,0.55)]"
                  >
                    <button
                      type="button"
                      onClick={() => onToggleSelect(item.id)}
                      className="flex items-center gap-2 text-left cursor-pointer"
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-[4px] border border-[#44332A] shrink-0"
                        style={{ backgroundColor: item.accentColor }}
                      />
                      <span className="font-hand text-[17px] font-bold leading-none text-[#44332A]">
                        {item.name}
                      </span>
                      <span className="rounded-full bg-[#dff2ff] border border-[#44332A]/60 px-1.5 py-0.5 text-[10.5px] font-extrabold text-[#255b7a]">
                        ×{item.defrostingQty} thawing
                      </span>
                    </button>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onToggleDefrost(item, -1)}
                        className="inline-flex items-center gap-1 rounded-full bg-[#EEF7FB] hover:bg-[#dceff8] border border-[#44332A]/60 px-2 py-0.5 text-[10.5px] font-bold text-[#2F637D] cursor-pointer"
                        title="Return 1 back to freezer"
                      >
                        <RotateCcw className="w-2.5 h-2.5" />
                        Re-freeze
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Fridge Main Shelf */}
          <div>
            <div className="mb-1.5 flex items-center justify-between px-0.5">
              <span className="font-hand text-[16px] font-bold text-[#6E5649]">
                Ready-to-Use Fridge Containers
              </span>
              <span className="text-[10.5px] font-bold text-[#8A7162]">
                {fridgeItems.length} {fridgeItems.length === 1 ? 'item' : 'items'}
              </span>
            </div>

            {fridgeItems.length === 0 ? (
              <div className="rounded-xl border-2 border-dashed border-[#D6C5B2] p-3 text-center text-xs font-bold text-[#8A7162]">
                Fridge shelf is empty — add cooked proteins or fresh staples!
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                {fridgeItems.map((item) => (
                  <PackCard
                    key={item.id}
                    item={item}
                    isSelected={selectedIds.includes(item.id)}
                    isHovered={hoveredId === item.id}
                    isRecipeHighlighted={highlightedStockIds.has(item.id)}
                    onHoverStart={onHoverStart}
                    onHoverEnd={onHoverEnd}
                    onToggleSelect={onToggleSelect}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        </div>

        {/* Cute retro fridge feet sitting cleanly below cabinet */}
        <div className="pointer-events-none flex justify-between px-10 -mt-[2px]">
          <div className="h-3 w-9 rounded-b-lg bg-[#44332A]" />
          <div className="h-3 w-9 rounded-b-lg bg-[#44332A]" />
        </div>
      </div>

      {/* Pack Inspector Strip (fixed min-height so hovering packs never jitters scroll!) */}
      <div className="hand-card p-3 sm:p-3.5 min-h-[118px] flex flex-col justify-center transition-colors">
        {activeInspectItem ? (
          <div className="flex flex-col gap-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5 min-w-0">
                <span
                  className="mt-1 h-4 w-4 rounded-[5px] border-2 border-[#44332A] shrink-0"
                  style={{ backgroundColor: activeInspectItem.accentColor }}
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <h3 className="font-display text-base font-bold text-[#44332A] leading-tight">
                      {activeInspectItem.name}
                    </h3>
                    <span className="rounded-full bg-[#F8E9C4] border border-[#44332A]/60 px-2 py-0.5 text-[10.5px] font-extrabold text-[#5a4335]">
                      {activeInspectItem.kind === 'full_meal'
                        ? 'Full meal'
                        : activeInspectItem.kind === 'fresh'
                          ? activeInspectItem.location === 'freezer'
                            ? 'Freezer staple'
                            : 'Fridge staple'
                          : 'Component'}
                    </span>
                    {selectedIds.includes(activeInspectItem.id) && (
                      <span className="rounded-full bg-[#D96B43] px-2 py-0.5 text-[10px] font-extrabold text-white">
                        Pinned
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs font-semibold text-[#6f594c] leading-relaxed">
                    {activeInspectItem.contentsNote || activeInspectItem.packSizeLabel}
                  </p>
                </div>
              </div>

              {selectedIds.length > 0 && (
                <button
                  type="button"
                  onClick={onClearSelection}
                  className="rounded-full p-1 hover:bg-[#F5E8D8] text-[#755e52] cursor-pointer"
                  title="Clear pinned filter"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Quick stock controls */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-dashed border-[#DCCBB8]">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-extrabold text-[#6e5649] mr-1">Stock:</span>
                <button
                  type="button"
                  onClick={() => onAdjustQuantity(activeInspectItem, -1)}
                  disabled={activeInspectItem.quantity <= 0}
                  className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#FFF4E6] hover:bg-[#FCE3C7] disabled:opacity-40 border-[1.5px] border-[#44332A] text-[#44332A] cursor-pointer"
                  aria-label="Decrease stock"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="min-w-[82px] text-center text-xs font-extrabold text-[#44332A]">
                  {activeInspectItem.quantity} {activeInspectItem.unit}
                  {activeInspectItem.quantity === 1 ? '' : 's'}
                </span>
                <button
                  type="button"
                  onClick={() => onAdjustQuantity(activeInspectItem, 1)}
                  className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#FFF4E6] hover:bg-[#FCE3C7] border-[1.5px] border-[#44332A] text-[#44332A] cursor-pointer"
                  aria-label="Increase stock"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {activeInspectItem.location === 'freezer' &&
                  activeInspectItem.quantity - activeInspectItem.defrostingQty > 0 && (
                    <button
                      type="button"
                      onClick={() => onToggleDefrost(activeInspectItem, 1)}
                      className="inline-flex items-center gap-1 rounded-full bg-[#DFF2FF] hover:bg-[#cbe8fc] border-[1.5px] border-[#44332A] px-2.5 py-1 text-xs font-extrabold text-[#255b7a] cursor-pointer"
                    >
                      <Droplets className="w-3.5 h-3.5" />
                      Thaw 1
                    </button>
                  )}
                <button
                  type="button"
                  onClick={() => onEditStock(activeInspectItem)}
                  className="inline-flex items-center gap-1 rounded-full bg-[#FFFDF8] hover:bg-[#F5E8D8] border-[1.5px] border-[#44332A] px-2.5 py-1 text-xs font-extrabold text-[#44332A] cursor-pointer"
                >
                  <Pencil className="w-3 h-3" />
                  Edit
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2.5 text-xs font-bold text-[#755E52]">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FEF0B2] border-[1.5px] border-[#44332A]">
              <Sparkles className="w-4 h-4 text-[#9e6b17]" />
            </div>
            <div>
              <span className="text-[#44332A]">Tip:</span> Hover any pack inside the fridge to preview matching meals, or{' '}
              <span className="text-[#D96B43]">click multiple packs</span> to find combo recipes!
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
