import { Minus, Plus, Trash2 } from 'lucide-react';
import ProductMedia from './ProductMedia.jsx';
import { formatINR, getDiscountPct } from '../utils/currency.js';
import { useStore } from '../context/StoreContext.jsx';

export default function BagItem({ item }) {
  const { updateQty, changeVariant, removeItem, MAX_QTY_PER_ITEM } = useStore();

  const discountPct = getDiscountPct(item.price, item.mrp);
  const linePrice = item.price * item.qty;
  const lineMrp = item.mrp * item.qty;
  const selectId = `variant-${item.lineId.replace(/\s+/g, '-')}`;

  return (
    <article className="border-2 border-line bg-surface p-4 shadow-[4px_4px_0px_#111111]">
      <div className="flex gap-3.5 sm:gap-4">
        {/* Thumbnail */}
        <div className="w-20 h-24 sm:w-28 sm:h-28 shrink-0 border-2 border-line overflow-hidden bg-[#ebe6da]">
          <ProductMedia
            product={item}
            compact
            className="w-full h-full"
          />
        </div>

        {/* Details */}
        <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-1.5 sm:gap-4">
            <div className="min-w-0">
              <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-muted">
                {item.brand}
              </p>
              <h2 className="font-display text-base sm:text-lg font-bold tracking-tight leading-snug">
                {item.name}
              </h2>
              {item.qty > 1 && (
                <p className="font-mono text-[11px] text-muted mt-0.5 tabular-nums">
                  {formatINR(item.price)} each
                </p>
              )}
            </div>

            {/* Price block (line total) */}
            <div className="sm:text-right shrink-0">
              <p className="font-mono text-base sm:text-lg font-bold tabular-nums text-ink">
                {formatINR(linePrice)}
              </p>
              {lineMrp > linePrice && (
                <p className="font-mono text-xs tabular-nums flex sm:justify-end items-center gap-1.5">
                  <span className="line-through text-muted">
                    {formatINR(lineMrp)}
                  </span>
                  <span className="font-bold text-[#146c35]">
                    {discountPct}% off
                  </span>
                </p>
              )}
            </div>
          </div>

          {/* Controls: Variant dropdown, Qty stepper, Remove */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-line/15">
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Editable variant */}
              <div className="flex items-center gap-1.5">
                <label
                  htmlFor={selectId}
                  className="font-mono text-[11px] uppercase tracking-wider text-muted sr-only sm:not-sr-only"
                >
                  {item.variantLabel}
                </label>
                <select
                  id={selectId}
                  aria-label={`Change ${item.variantLabel} for ${item.name}`}
                  value={item.variant}
                  onChange={(e) => changeVariant(item.lineId, e.target.value)}
                  className="min-h-[38px] px-2.5 border-2 border-line bg-paper font-mono text-xs font-semibold cursor-pointer"
                >
                  {item.variants.map((variant) => (
                    <option key={variant} value={variant}>
                      {variant}
                    </option>
                  ))}
                </select>
              </div>

              {/* Quantity stepper */}
              <div
                role="group"
                aria-label={`Quantity for ${item.name}`}
                className="inline-flex items-center border-2 border-line bg-paper"
              >
                <button
                  type="button"
                  onClick={() => updateQty(item.lineId, item.qty - 1)}
                  aria-label={
                    item.qty === 1
                      ? `Remove ${item.name} from bag`
                      : `Decrease quantity of ${item.name}`
                  }
                  className="w-9 h-9 inline-flex items-center justify-center hover:bg-ink hover:text-paper transition-colors cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <span
                  aria-live="polite"
                  className="w-9 text-center font-mono text-xs font-bold tabular-nums select-none"
                >
                  {item.qty}
                </span>
                <button
                  type="button"
                  onClick={() => updateQty(item.lineId, item.qty + 1)}
                  disabled={item.qty >= MAX_QTY_PER_ITEM}
                  aria-label={`Increase quantity of ${item.name}`}
                  className="w-9 h-9 inline-flex items-center justify-center hover:bg-ink hover:text-paper transition-colors disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:bg-paper disabled:hover:text-ink cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => removeItem(item.lineId)}
              aria-label={`Remove ${item.name} (${item.variant}) from bag`}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-2.5 font-mono text-xs font-bold uppercase tracking-wider text-muted hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Remove</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}