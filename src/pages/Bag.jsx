import { useMemo } from 'react';
import { Link } from 'react-router';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  ShoppingBag,
  Tag,
  X,
} from 'lucide-react';
import { COUPONS } from '../data/coupons.js';
import { useStore } from '../context/StoreContext.jsx';
import { formatINR } from '../utils/currency.js';
import { findBestCoupon } from '../utils/pricing.js';
import BagItem from '../components/BagItem.jsx';
import PriceBreakdown from '../components/PriceBreakdown.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function Bag() {
  const {
    cartItems,
    totals,
    appliedCouponObj,
    couponStatus,
    removeCoupon,
  } = useStore();

  const bestOffer = useMemo(
    () => findBestCoupon(COUPONS, totals.subtotal),
    [totals.subtotal]
  );

  if (cartItems.length === 0) {
    return (
      <section aria-labelledby="empty-bag-heading" className="py-8 sm:py-12">
        <h1 id="empty-bag-heading" className="sr-only">
          Your shopping bag is empty
        </h1>
        <EmptyState
          icon={ShoppingBag}
          title="Your bag is empty"
          description="Looks like you haven't picked any gear yet. Head back to the catalog to add sneakers, carry, or accessories."
          action={
            <Link
              to="/"
              className="inline-flex items-center gap-2 min-h-[44px] px-6 border-2 border-line bg-ink text-paper font-mono text-xs font-bold uppercase tracking-wider shadow-[4px_4px_0px_#ff4d00] hover:bg-accent hover:border-line transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Start shopping
            </Link>
          }
        />
      </section>
    );
  }

  return (
    <section aria-labelledby="bag-heading" className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b-2 border-line pb-4">
        <div>
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-accent">
            02 / Shopping Bag
          </p>
          <h1
            id="bag-heading"
            className="font-display text-3xl sm:text-4xl font-bold tracking-tight mt-1"
          >
            Your bag ({totals.totalItems}{' '}
            {totals.totalItems === 1 ? 'item' : 'items'})
          </h1>
        </div>

        <Link
          to="/"
          className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-ink hover:text-accent-dark transition-colors min-h-[36px] shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          Continue shopping
        </Link>
      </div>

      {/* Main 2-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Bag items */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-4">
          {cartItems.map((item) => (
            <BagItem key={item.lineId} item={item} />
          ))}
        </div>

        {/* Right: Coupons card + Price breakdown */}
        <aside
          aria-label="Coupons and order summary"
          className="lg:col-span-5 xl:col-span-4 space-y-4 lg:sticky lg:top-24"
        >
          {/* Coupons section */}
          {totals.activeCoupon && totals.couponDiscount > 0 ? (
            <div className="border-2 border-[#1f6b3a] bg-[#e9f6ee] p-4 shadow-[4px_4px_0px_#144c28]">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  <CheckCircle2
                    className="w-5 h-5 text-[#146c35] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#144c28]">
                      Coupon {totals.activeCoupon.code} applied
                    </p>
                    <p className="text-sm font-semibold text-ink mt-0.5">
                      Saving{' '}
                      <span className="font-mono tabular-nums text-[#146c35]">
                        {formatINR(totals.couponDiscount)}
                      </span>{' '}
                      on this order
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={removeCoupon}
                  aria-label={`Remove coupon ${totals.activeCoupon.code}`}
                  className="inline-flex items-center gap-1 font-mono text-[11px] font-bold uppercase text-[#144c28] hover:text-red-700 px-2 py-1 min-h-[32px] shrink-0 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                  Remove
                </button>
              </div>

              <Link
                to="/coupons"
                className="mt-3 pt-2.5 border-t border-[#1f6b3a]/25 flex items-center justify-between font-mono text-xs font-bold uppercase tracking-wider text-[#144c28] hover:underline"
              >
                <span>View or change coupon</span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          ) : appliedCouponObj && couponStatus && !couponStatus.eligible ? (
            <div
              role="alert"
              className="border-2 border-[#b45309] bg-[#fffbeb] p-4 shadow-[4px_4px_0px_#78350f]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  <AlertTriangle
                    className="w-5 h-5 text-[#b45309] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#92400e]">
                      {appliedCouponObj.code} not active
                    </p>
                    <p className="text-xs sm:text-sm text-[#78350f] mt-0.5">
                      {couponStatus.reason}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={removeCoupon}
                  aria-label={`Remove inactive coupon ${appliedCouponObj.code}`}
                  className="inline-flex items-center gap-1 font-mono text-[11px] font-bold uppercase text-[#92400e] hover:text-red-700 px-2 py-1 min-h-[32px] shrink-0 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                  Remove
                </button>
              </div>
              <Link
                to="/coupons"
                className="mt-3 pt-2.5 border-t border-[#b45309]/25 flex items-center justify-between font-mono text-xs font-bold uppercase tracking-wider text-[#92400e] hover:underline"
              >
                <span>Pick a different coupon</span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <Link
              to="/coupons"
              className="group block border-2 border-line bg-surface p-4 shadow-[4px_4px_0px_#111111] hover:shadow-[6px_6px_0px_#111111] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 border-2 border-line bg-accent text-white flex items-center justify-center shrink-0">
                    <Tag className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-display text-base font-bold tracking-tight">
                      Apply Coupon
                    </p>
                    <p className="text-xs text-muted truncate">
                      {bestOffer
                        ? `Save up to ${formatINR(bestOffer.discount)} with ${bestOffer.coupon.code}`
                        : 'Browse available offers & enter codes'}
                    </p>
                  </div>
                </div>
                <ChevronRight
                  className="w-5 h-5 shrink-0 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </div>
            </Link>
          )}

          {/* Price Breakdown Card */}
          <div className="border-2 border-line bg-surface p-5 shadow-[6px_6px_0px_#111111] space-y-5">
            <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-muted border-b border-line/15 pb-2.5">
              Price Details
            </h2>

            <PriceBreakdown totals={totals} />

            <Link
              to="/checkout"
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 border-2 border-line bg-ink text-paper font-mono text-xs sm:text-sm font-bold uppercase tracking-wider hover:bg-accent transition-colors"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </aside>
      </div>

      {/* Mobile sticky summary bar (above footer when at page end) */}
      <div className="lg:hidden sticky bottom-0 z-30 -mx-4 px-4 py-3 bg-paper/95 backdrop-blur-sm border-t-2 border-line flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
            Total Payable
          </p>
          <p className="font-mono text-lg font-bold tabular-nums leading-tight">
            {formatINR(totals.amountPayable)}
          </p>
        </div>
        <Link
          to="/checkout"
          className="min-h-[44px] px-5 inline-flex items-center justify-center gap-2 border-2 border-line bg-ink text-paper font-mono text-xs font-bold uppercase tracking-wider hover:bg-accent transition-colors shrink-0"
        >
          <span>Checkout</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}