import React from 'react';
import { Snowflake } from 'lucide-react';
import type { StockItem } from '../../shared/types';

interface PackCardProps {
  item: StockItem;
  isSelected: boolean;
  isHovered: boolean;
  isRecipeHighlighted?: boolean;
  onHoverStart: (id: number) => void;
  onHoverEnd: () => void;
  onToggleSelect: (id: number) => void;
}

function formatAgeLabel(dateStr: string | null): string | null {
  if (!dateStr) return null;
  const then = new Date(dateStr + 'T00:00:00');
  const now = new Date();
  const diffDays = Math.max(0, Math.floor((now.getTime() - then.getTime()) / (1000 * 60 * 60 * 24)));
  if (diffDays === 0) return 'today';
  if (diffDays === 1) return '1d';
  if (diffDays < 14) return `${diffDays}d`;
  const weeks = Math.floor(diffDays / 7);
  return `${weeks}w`;
}

/**
 * Hand-drawn illustrated food container inside the fridge/freezer.
 * Each containerType renders its own tactile silhouette (Souper Cube, Flat Freezer Pack,
 * Ice Cube Bag, or Fridge Glass Container) with a handwritten masking-tape label.
 */
export const PackCard: React.FC<PackCardProps> = ({
  item,
  isSelected,
  isHovered,
  isRecipeHighlighted = false,
  onHoverStart,
  onHoverEnd,
  onToggleSelect,
}) => {
  const frozenQty = Math.max(0, Number((item.quantity - item.defrostingQty).toFixed(2)));
  const isEmpty = item.quantity <= 0;
  const isAllDefrosting = item.location === 'freezer' && item.quantity > 0 && frozenQty === 0;
  const age = formatAgeLabel(item.frozenAt);

  const ringClass = isSelected
    ? 'ring-[3px] ring-[#D96B43] ring-offset-2 ring-offset-[#E8F5FB] -translate-y-1'
    : isRecipeHighlighted
      ? 'ring-[3px] ring-[#F6C95E] ring-offset-1 ring-offset-[#E8F5FB] -translate-y-0.5'
      : isHovered
        ? '-translate-y-1'
        : '';

  const badgeQty = item.location === 'freezer' ? frozenQty : item.quantity;

  return (
    <button
      type="button"
      onMouseEnter={() => onHoverStart(item.id)}
      onMouseLeave={onHoverEnd}
      onFocus={() => onHoverStart(item.id)}
      onBlur={onHoverEnd}
      onClick={() => onToggleSelect(item.id)}
      aria-pressed={isSelected}
      title={`${item.name} — ${item.contentsNote || item.packSizeLabel}`}
      className={[
        'group relative w-full text-left transition-all duration-150 focus:outline-none cursor-pointer select-none',
        ringClass,
        isEmpty ? 'opacity-55 grayscale-[0.4]' : '',
      ].join(' ')}
    >
      {/* Container Illustration */}
      {item.containerType === 'souper_cube' && (
        <div
          className="relative rounded-[14px] border-2 border-[#44332A] p-2 pt-2.5 overflow-hidden transition-transform"
          style={{
            background: `linear-gradient(165deg, #ffffff 0%, #eff8fc 22%, ${item.accentColor}30 100%)`,
            boxShadow: isSelected
              ? '3px 4px 0px #D96B43'
              : '2.5px 3px 0px rgba(68,51,42,0.82)',
          }}
        >
          {/* Molded Souper Cube top icy rim */}
          <div
            className="absolute inset-x-1 top-1 h-2.5 rounded-t-[9px] border border-[#44332A]/30 opacity-90"
            style={{
              background: `linear-gradient(90deg, rgba(255,255,255,0.85), ${item.accentColor}45, rgba(255,255,255,0.75))`,
            }}
          />
          {/* Frozen food block mass peeking underneath */}
          <div
            className="absolute inset-x-1.5 bottom-1.5 top-4 rounded-[9px] opacity-85 border border-[#44332A]/25"
            style={{
              background: `linear-gradient(180deg, ${item.accentColor}d9 0%, ${item.accentColor} 100%)`,
            }}
          />
          {/* Frost highlight diagonal sheen */}
          <div
            className="pointer-events-none absolute -right-3 -top-3 h-10 w-10 rounded-full bg-white/40 blur-[1px]"
          />

          <PackInnerContent
            item={item}
            badgeQty={badgeQty}
            isEmpty={isEmpty}
            isAllDefrosting={isAllDefrosting}
            age={age}
            isSelected={isSelected}
          />
        </div>
      )}

      {item.containerType === 'flat_pack' && (
        <div
          className="relative rounded-[12px] border-2 border-[#44332A] px-2 pb-2 pt-3.5 overflow-hidden"
          style={{
            background: `linear-gradient(180deg, #f4fbff 0%, #e7f3fa 18%, ${item.accentColor}38 100%)`,
            boxShadow: isSelected
              ? '3px 4px 0px #D96B43'
              : '2.5px 3px 0px rgba(68,51,42,0.82)',
          }}
        >
          {/* Ziploc double-track top ridge */}
          <div className="absolute inset-x-0 top-0 h-3 bg-[#d8eef8] border-b-2 border-[#44332A]/50 flex flex-col justify-center gap-[2px] px-2">
            <div className="h-[1.5px] w-full bg-[#4B8BA8]/65 rounded-full" />
            <div className="h-[1.5px] w-full bg-[#D96B43]/55 rounded-full" />
          </div>
          {/* Flat frozen slab inside bag */}
          <div
            className="absolute inset-x-1.5 bottom-1.5 top-4 rounded-[8px] border border-[#44332A]/25 opacity-90"
            style={{
              background: `repeating-linear-gradient(135deg, ${item.accentColor}e6, ${item.accentColor}e6 8px, ${item.accentColor}cc 8px, ${item.accentColor}cc 14px)`,
            }}
          />

          <PackInnerContent
            item={item}
            badgeQty={badgeQty}
            isEmpty={isEmpty}
            isAllDefrosting={isAllDefrosting}
            age={age}
            isSelected={isSelected}
          />
        </div>
      )}

      {item.containerType === 'ice_cube_bag' && (
        <div
          className="relative rounded-[13px] border-2 border-[#44332A] px-2 pb-2 pt-3 overflow-hidden"
          style={{
            background: 'linear-gradient(180deg, #f3fbff 0%, #dff1fb 100%)',
            boxShadow: isSelected
              ? '3px 4px 0px #D96B43'
              : '2.5px 3px 0px rgba(68,51,42,0.82)',
          }}
        >
          {/* Mini scored ice cube grid peeking through bag */}
          <div className="absolute inset-x-1.5 bottom-1.5 top-2.5 grid grid-cols-5 grid-rows-2 gap-[3px] opacity-80 pointer-events-none">
            {Array.from({ length: 10 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-[4px] border border-[#44332A]/35"
                style={{
                  backgroundColor: idx < badgeQty ? item.accentColor : 'rgba(255,255,255,0.45)',
                  opacity: idx < badgeQty ? 0.92 : 0.4,
                }}
              />
            ))}
          </div>

          <PackInnerContent
            item={item}
            badgeQty={badgeQty}
            isEmpty={isEmpty}
            isAllDefrosting={isAllDefrosting}
            age={age}
            isSelected={isSelected}
          />
        </div>
      )}

      {item.containerType === 'container' && (
        <div
          className="relative rounded-[14px] border-2 border-[#44332A] px-2 pb-2 pt-3 overflow-hidden"
          style={{
            background: 'linear-gradient(180deg, #ffffff 0%, #fff7ea 100%)',
            boxShadow: isSelected
              ? '3px 4px 0px #D96B43'
              : '2.5px 3px 0px rgba(68,51,42,0.82)',
          }}
        >
          {/* Snap-lid cap */}
          <div className="absolute inset-x-0 top-0 h-2.5 bg-[#95C7B2] border-b-2 border-[#44332A] flex items-center justify-between px-1.5">
            <span className="h-1 w-3 rounded-full bg-white/70" />
            <span className="h-1 w-3 rounded-full bg-white/70" />
          </div>
          {/* Food visible through glass dish */}
          <div
            className="absolute inset-x-1.5 bottom-1.5 top-3.5 rounded-[9px] border border-[#44332A]/20 opacity-90"
            style={{
              background: `linear-gradient(180deg, ${item.accentColor}c9 0%, ${item.accentColor}ee 100%)`,
            }}
          />

          <PackInnerContent
            item={item}
            badgeQty={badgeQty}
            isEmpty={isEmpty}
            isAllDefrosting={isAllDefrosting}
            age={age}
            isSelected={isSelected}
          />
        </div>
      )}
    </button>
  );
};

const PackInnerContent: React.FC<{
  item: StockItem;
  badgeQty: number;
  isEmpty: boolean;
  isAllDefrosting: boolean;
  age: string | null;
  isSelected: boolean;
}> = ({ item, badgeQty, isEmpty, isAllDefrosting, age, isSelected }) => {
  return (
    <div className="relative z-10 flex flex-col justify-between min-h-[78px] gap-1.5">
      {/* Top row: count badge + pin/age */}
      <div className="flex items-start justify-between gap-1">
        <span
          className={[
            'inline-flex items-center gap-0.5 rounded-full border-[1.5px] border-[#44332A] px-1.5 py-0.5 text-[11px] font-extrabold leading-none shadow-[1px_1px_0_rgba(68,51,42,0.75)]',
            isEmpty
              ? 'bg-[#f4e7de] text-[#8a6d5f]'
              : isAllDefrosting
                ? 'bg-[#d9f0ff] text-[#286182]'
                : 'bg-[#FFFDF8] text-[#44332A]',
          ].join(' ')}
        >
          {isEmpty ? 'empty' : isAllDefrosting ? 'thawing' : `×${badgeQty}`}
        </span>

        <div className="flex items-center gap-1">
          {item.defrostingQty > 0 && !isAllDefrosting && (
            <span
              className="inline-flex items-center gap-0.5 rounded-full bg-[#dff2ff] border border-[#44332A]/70 px-1.5 py-0.5 text-[9.5px] font-bold text-[#255b7a] leading-none"
              title={`${item.defrostingQty} thawing in fridge`}
            >
              <Snowflake className="w-2.5 h-2.5" />
              {item.defrostingQty}
            </span>
          )}
          {isSelected ? (
            <span className="inline-flex items-center rounded-full bg-[#D96B43] border border-[#44332A] px-1.5 py-0.5 text-[9.5px] font-bold text-white leading-none">
              pinned
            </span>
          ) : age ? (
            <span className="rounded bg-white/80 px-1 py-[1px] text-[9.5px] font-bold text-[#6e5649] leading-none border border-[#44332A]/25">
              {age}
            </span>
          ) : null}
        </div>
      </div>

      {/* Masking-tape handwritten label */}
      <div className="tape-label -mx-0.5 rounded-[6px] px-2 py-1 transform -rotate-[0.7deg] group-hover:rotate-0 transition-transform">
        <div className="font-hand text-[17px] font-bold leading-[1.05] text-[#3a2a22] line-clamp-2">
          {item.name}
        </div>
        <div className="mt-0.5 flex items-center justify-between gap-1 text-[10px] font-bold text-[#7a6051] leading-none">
          <span className="truncate">{item.packSizeLabel || item.unit}</span>
          {(item.matchedRecipeCount ?? 0) > 0 && (
            <span className="shrink-0 text-[#5c946e]">
              {item.matchedRecipeCount} {item.matchedRecipeCount === 1 ? 'meal' : 'meals'}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
