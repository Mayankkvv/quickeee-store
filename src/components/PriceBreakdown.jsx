import { Sparkles, Truck } from 'lucide-react';
import { formatINR } from '../utils/currency.js';
import { DELIVERY_FEE, FREE_DELIVERY_THRESHOLD } from '../utils/pricing.js';

export default function PriceBreakdown({ totals, showDeliveryProgress = true }) {
  const progressPct = Math.min(
    100,
    Math.round((totals.subtotal / (FREE_DELIVERY_THRESHOLD + 1)) * 100)
  );

  return (
    <div className="space-y-4">
      {showDeliveryProgress && totals.subtotal > 0 && (
        <div
          className={`border-2 p-3 text-xs sm:text-sm ${
            totals.isFreeDelivery
              ? 'border-[#1f6b3a] bg-[#e9f6ee] text-[#144c28]'
              : 'border-line bg-[#fff6e5] text-ink'
          }`}
        >
          <div className="flex items-center gap-2 font-medium">
            <Truck className="w-4 h-4 shrink-0" aria-hidden="true" />
            {totals.isFreeDelivery ? (
              <span>
                You unlocked <strong>FREE delivery</strong> on this order.
              </span>
            ) : (
              <span>
                Add{' '}
                <strong className="font-mono tabular-nums">
                  {formatINR(totals.amountForFreeDelivery)}
                </strong>{' '}
                more for free delivery.
              </span>
            )}
          </div>
          {!totals.isFreeDelivery && (
            <div className="mt-2 h-1.5 w-full bg-paper border border-line/20 overflow-hidden">
              <div
                className="h-full bg-accent transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          )}
        </div>
      )}

      <dl className="space-y-2.5 text-sm">
        <div className="flex items-center justify-between gap-2">
          <dt className="text-muted">
            Total MRP ({totals.totalItems}{' '}
            {totals.totalItems === 1 ? 'item' : 'items'})
          </dt>
          <dd className="font-mono tabular-nums font-medium">
            {formatINR(totals.totalMrp)}
          </dd>
        </div>

        {totals.productDiscount > 0 && (
          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted">Discount on MRP</dt>
            <dd className="font-mono tabular-nums font-medium text-[#146c35]">
              − {formatINR(totals.productDiscount)}
            </dd>
          </div>
        )}

        {totals.activeCoupon && totals.couponDiscount > 0 && (
          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted">
              Coupon{' '}
              <span className="font-mono text-xs font-bold text-ink bg-paper px-1.5 py-0.5 border border-line/30">
                {totals.activeCoupon.code}
              </span>
            </dt>
            <dd className="font-mono tabular-nums font-semibold text-accent-dark">
              − {formatINR(totals.couponDiscount)}
            </dd>
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          <dt className="text-muted">Delivery fee</dt>
          <dd className="font-mono tabular-nums font-medium">
            {totals.deliveryFee === 0 ? (
              <span className="inline-flex items-center gap-1.5">
                <span className="line-through text-muted text-xs">
                  {formatINR(DELIVERY_FEE)}
                </span>
                <span className="text-[#146c35] font-bold">FREE</span>
              </span>
            ) : (
              formatINR(totals.deliveryFee)
            )}
          </dd>
        </div>

        <div className="pt-3 border-t-2 border-line flex items-center justify-between gap-2">
          <dt className="font-display text-base font-bold uppercase tracking-wide">
            Amount Payable
          </dt>
          <dd className="font-mono text-xl font-bold tabular-nums">
            {formatINR(totals.amountPayable)}
          </dd>
        </div>
      </dl>

      {totals.totalSavings > 0 && (
        <div className="flex items-center gap-2 border border-[#1f6b3a]/40 bg-[#e9f6ee] text-[#144c28] px-3 py-2 text-xs font-semibold">
          <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            You&apos;re saving{' '}
            <span className="font-mono tabular-nums font-bold">
              {formatINR(totals.totalSavings)}
            </span>{' '}
            on this order
          </span>
        </div>
      )}
    </div>
  );
}