import { useMemo, useState } from 'react';
import { Check, Minus, Plus, ShoppingBag } from 'lucide-react';
import ProductMedia from './ProductMedia.jsx';
import { formatINR, getDiscountPct } from '../utils/currency.js';
import { useStore } from '../context/StoreContext.jsx';

export default function ProductCard({ product }) {
  const { cartItems, addToCart, updateQty, MAX_QTY_PER_ITEM } = useStore();

  // Default to a variant already in the bag so returning/refreshing shows "Added to bag" immediately
  const [selectedVariant, setSelectedVariant] = useState(() => {
    const firstInBag = cartItems.find(
      (item) =>
        item.productId === product.id &&
        product.variants.includes(item.variant)
    );
    return firstInBag ? firstInBag.variant : product.variants[0];
  });

  const discountPct = getDiscountPct(product.price, product.mrp);
  const selectedLineId = `${product.id}__${selectedVariant}`;

  // Always derive bag status from global cart state (no timeout)
  const qtyInBag = useMemo(() => {
    const found = cartItems.find((item) => item.lineId === selectedLineId);
    return found ? found.qty : 0;
  }, [cartItems, selectedLineId]);

  const qtyByVariant = useMemo(() => {
    const map = {};
    for (const item of cartItems) {
      if (item.productId === product.id) {
        map[item.variant] = item.qty;
      }
    }
    return map;
  }, [cartItems, product.id]);

  const totalProductQty = useMemo(
    () => Object.values(qtyByVariant).reduce((sum, count) => sum + count, 0),
    [qtyByVariant]
  );

  const isMaxQty = qtyInBag >= MAX_QTY_PER_ITEM;

  function handleAdd() {
    if (isMaxQty) return;
    addToCart(product, selectedVariant);
  }

  return (
    <article className="group border-2 border-line bg-surface shadow-[4px_4px_0px_#111111] hover:shadow-[6px_6px_0px_#111111] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all flex flex-col h-full">
      <div className="relative border-b-2 border-line">
        <ProductMedia product={product} className="aspect-[4/3]" />
        {discountPct > 0 && (
          <span className="absolute top-2.5 left-2.5 bg-accent text-white font-mono text-[11px] font-bold px-2 py-0.5 uppercase tracking-wider border border-line">
            {discountPct}% off
          </span>
        )}
        <span className="absolute bottom-2.5 right-2.5 bg-ink/85 text-paper font-mono text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5">
          {product.category}
        </span>
      </div>

      <div className="p-4 flex flex-col flex-1">
        <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-muted">
          {product.brand}
        </p>
        <h2 className="font-display text-lg font-bold tracking-tight leading-snug mt-0.5">
          {product.name}
        </h2>

        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 mt-2">
          <span className="font-mono text-lg font-bold tabular-nums text-ink">
            {formatINR(product.price)}
          </span>
          {product.mrp > product.price && (
            <>
              <span className="font-mono text-xs tabular-nums text-muted line-through">
                {formatINR(product.mrp)}
              </span>
              <span className="font-mono text-xs font-bold text-[#146c35]">
                ({discountPct}% off)
              </span>
            </>
          )}
        </div>

        {/* Inline variant picker with green dot for variants already in the bag */}
        <div className="mt-4">
          <p className="text-[11px] font-mono uppercase tracking-wider text-muted mb-1.5">
            {product.variantLabel}:{' '}
            <span className="text-ink font-bold">{selectedVariant}</span>
          </p>
          <div
            role="group"
            aria-label={`Choose ${product.variantLabel} for ${product.name}`}
            className="flex flex-wrap gap-1.5"
          >
            {product.variants.map((variant) => {
              const isSelected = variant === selectedVariant;
              const inBag = (qtyByVariant[variant] || 0) > 0;
              return (
                <button
                  key={variant}
                  type="button"
                  aria-pressed={isSelected}
                  aria-label={
                    inBag
                      ? `${variant} (${qtyByVariant[variant]} in bag)`
                      : variant
                  }
                  onClick={() => setSelectedVariant(variant)}
                  className={`min-h-[34px] inline-flex items-center gap-1.5 px-2.5 py-1 font-mono text-[11px] font-semibold border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-ink text-paper border-ink'
                      : 'bg-paper text-ink border-line/40 hover:border-line'
                  }`}
                >
                  <span>{variant}</span>
                  {inBag && (
                    <span
                      aria-hidden="true"
                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                        isSelected ? 'bg-[#4ade80]' : 'bg-[#146c35]'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Persistent Added to bag status + Add more / Remove controls */}
        <div className="mt-auto pt-4 space-y-2">
          {qtyInBag > 0 ? (
            <>
              <div
                aria-live="polite"
                className="w-full px-2.5 py-1.5 border-2 border-[#146c35] bg-[#e9f6ee] text-[#144c28] font-mono text-[11px] font-bold uppercase tracking-wider flex items-center justify-between gap-2"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  Added to bag
                </span>
                {totalProductQty > qtyInBag && (
                  <span className="tabular-nums">{totalProductQty} total</span>
                )}
              </div>

              <div
                role="group"
                aria-label={`Quantity controls for ${product.name} (${selectedVariant})`}
                className="w-full min-h-[44px] flex items-stretch border-2 border-line bg-surface"
              >
                <button
                  type="button"
                  onClick={() => updateQty(selectedLineId, qtyInBag - 1)}
                  aria-label={
                    qtyInBag === 1
                      ? `Remove ${product.name} (${selectedVariant}) from bag`
                      : `Decrease quantity of ${product.name} (${selectedVariant})`
                  }
                  className="w-11 shrink-0 inline-flex items-center justify-center border-r-2 border-line bg-paper text-ink hover:bg-red-600 hover:text-white transition-colors cursor-pointer"
                >
                  <Minus className="w-4 h-4" aria-hidden="true" />
                </button>

                <span
                  aria-live="polite"
                  className="w-10 shrink-0 inline-flex items-center justify-center font-mono text-sm font-bold tabular-nums text-ink select-none"
                >
                  {qtyInBag}
                </span>

                <button
                  type="button"
                  onClick={handleAdd}
                  disabled={isMaxQty}
                  aria-label={`Add one more ${product.name} (${selectedVariant}) to bag`}
                  className="flex-1 min-w-0 inline-flex items-center justify-center gap-1.5 px-2 border-l-2 border-line bg-ink text-paper font-mono text-xs font-bold uppercase tracking-wider hover:bg-accent transition-colors disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-ink cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    {isMaxQty ? 'Max qty' : 'Add more'}
                  </span>
                </button>
              </div>
            </>
          ) : (
            <button
              type="button"
              onClick={handleAdd}
              aria-label={`Add ${product.name} (${selectedVariant}) to bag`}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 border-2 border-line bg-ink text-paper font-mono text-xs font-bold uppercase tracking-wider hover:bg-accent transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              Add to bag
            </button>
          )}
        </div>
      </div>
    </article>
  );
}