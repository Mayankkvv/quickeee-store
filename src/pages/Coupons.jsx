import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import {
  AlertCircle,
  ArrowLeft,
  ShoppingBag,
  Tag,
  X,
} from 'lucide-react';
import { COUPONS } from '../data/coupons.js';
import { useStore } from '../context/StoreContext.jsx';
import { formatINR } from '../utils/currency.js';
import {
  findBestCoupon,
  getCouponStatus,
  isCouponExpired,
} from '../utils/pricing.js';
import CouponCard from '../components/CouponCard.jsx';

export default function Coupons() {
  const navigate = useNavigate();
  const {
    cartItems,
    totals,
    appliedCouponCode,
    applyCoupon,
    removeCoupon,
    showToast,
  } = useStore();

  const [manualCode, setManualCode] = useState('');
  const [manualError, setManualError] = useState('');

  const { available, unavailable, bestCode } = useMemo(() => {
    const avail = [];
    const unavail = [];

    for (const coupon of COUPONS) {
      const status = getCouponStatus(coupon, totals.subtotal);
      const expired = isCouponExpired(coupon);
      const entry = { coupon, ...status, isExpired: expired };

      if (status.eligible) {
        avail.push(entry);
      } else {
        unavail.push(entry);
      }
    }

    // Highest savings first in Available
    avail.sort((a, b) => b.discount - a.discount);

    // Non-expired (closest to unlocking) first, expired codes last
    unavail.sort((a, b) => {
      if (a.isExpired !== b.isExpired) return a.isExpired ? 1 : -1;
      const shortA = Math.max(0, a.coupon.minOrder - totals.subtotal);
      const shortB = Math.max(0, b.coupon.minOrder - totals.subtotal);
      return shortA - shortB;
    });

    const best = findBestCoupon(COUPONS, totals.subtotal);

    return {
      available: avail,
      unavailable: unavail,
      bestCode: best ? best.coupon.code : null,
    };
  }, [totals.subtotal]);

  function handleApplyCode(code) {
    const result = applyCoupon(code);
    if (!result.ok) {
      setManualError(result.error);
      return;
    }
    setManualError('');
    navigate('/bag');
  }

  function handleManualSubmit(e) {
    e.preventDefault();
    handleApplyCode(manualCode);
  }

  function handleCopyCode(code) {
    setManualCode(code);
    setManualError('');
    showToast(`Copied ${code} to clipboard`);
  }

  return (
    <section aria-labelledby="coupons-heading" className="max-w-3xl mx-auto space-y-6">
      {/* Header & back link */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b-2 border-line pb-4">
        <div>
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-accent">
            03 / Coupons &amp; Offers
          </p>
          <h1
            id="coupons-heading"
            className="font-display text-3xl sm:text-4xl font-bold tracking-tight mt-1"
          >
            Find your best deal.
          </h1>
          <p className="text-sm text-muted mt-1 font-mono tabular-nums">
            {cartItems.length > 0
              ? `Current bag subtotal: ${formatINR(totals.subtotal)} (${totals.totalItems} ${
                  totals.totalItems === 1 ? 'item' : 'items'
                })`
              : 'Your bag is empty — add items to unlock offers.'}
          </p>
        </div>

        <Link
          to={cartItems.length > 0 ? '/bag' : '/'}
          className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-ink hover:text-accent-dark transition-colors min-h-[36px] shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          {cartItems.length > 0 ? 'Back to bag' : 'Back to shop'}
        </Link>
      </div>

      {/* Empty bag nudge */}
      {cartItems.length === 0 && (
        <div className="border-2 border-line bg-[#fff6e5] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 text-sm">
            <ShoppingBag className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
            <span>
              Add products worth at least{' '}
              <strong className="font-mono tabular-nums">₹499</strong> to start
              applying coupons.
            </span>
          </div>
          <Link
            to="/"
            className="min-h-[38px] px-4 inline-flex items-center justify-center border-2 border-line bg-ink text-paper font-mono text-xs font-bold uppercase tracking-wider hover:bg-accent transition-colors shrink-0"
          >
            Browse catalog
          </Link>
        </div>
      )}

      {/* Manual coupon code entry */}
      <div className="border-2 border-line bg-surface p-4 sm:p-5 shadow-[5px_5px_0px_#111111]">
        <form onSubmit={handleManualSubmit} noValidate className="space-y-2.5">
          <label
            htmlFor="manual-coupon-input"
            className="flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-ink"
          >
            <Tag className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
            Have a coupon code?
          </label>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <input
                id="manual-coupon-input"
                type="text"
                value={manualCode}
                onChange={(e) => {
                  setManualCode(e.target.value.toUpperCase());
                  if (manualError) setManualError('');
                }}
                placeholder="Enter code (e.g. FIRST15)"
                autoComplete="off"
                spellCheck="false"
                aria-invalid={Boolean(manualError)}
                aria-describedby={manualError ? 'manual-coupon-error' : undefined}
                className={`w-full min-h-[46px] pl-3.5 pr-9 border-2 bg-paper font-mono text-sm font-semibold tracking-wider uppercase placeholder:normal-case placeholder:font-sans placeholder:font-normal placeholder:tracking-normal ${
                  manualError ? 'border-red-600' : 'border-line'
                }`}
              />
              {manualCode && (
                <button
                  type="button"
                  onClick={() => {
                    setManualCode('');
                    setManualError('');
                  }}
                  aria-label="Clear coupon input"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-muted hover:text-ink cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <button
              type="submit"
              className="min-h-[46px] px-6 border-2 border-line bg-ink text-paper font-mono text-xs sm:text-sm font-bold uppercase tracking-wider hover:bg-accent transition-colors shrink-0 cursor-pointer"
            >
              Apply code
            </button>
          </div>

          {manualError ? (
            <p
              id="manual-coupon-error"
              role="alert"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-red-700"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{manualError}</span>
            </p>
          ) : (
            <p className="text-xs text-muted">
              Only one coupon can be applied per order. Try{' '}
              <span className="font-mono font-bold text-ink">ARCHIVE100</span>{' '}
              to test expiry validation.
            </p>
          )}
        </form>
      </div>

      {/* Available coupons */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold tracking-tight">
            Available ({available.length})
          </h2>
          {available.length > 0 && (
            <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
              Sorted by max savings
            </span>
          )}
        </div>

        {available.length === 0 ? (
          <div className="border-2 border-dashed border-line/40 bg-surface p-6 text-center space-y-2">
            <p className="font-display text-base font-bold">
              No coupons unlocked yet
            </p>
            <p className="text-xs sm:text-sm text-muted">
              Check the locked offers below to see how much more to add.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {available.map(({ coupon, discount }) => (
              <CouponCard
                key={coupon.code}
                coupon={coupon}
                eligible
                discount={discount}
                reason={null}
                isBest={coupon.code === bestCode}
                isApplied={
                  appliedCouponCode === coupon.code &&
                  totals.activeCoupon?.code === coupon.code
                }
                isExpired={false}
                onApply={handleApplyCode}
                onRemove={removeCoupon}
                onCopy={handleCopyCode}
              />
            ))}
          </div>
        )}
      </div>

      {/* Unavailable coupons */}
      {unavailable.length > 0 && (
        <div className="space-y-3 pt-2">
          <h2 className="font-display text-xl font-bold tracking-tight text-muted">
            Unavailable ({unavailable.length})
          </h2>

          <div className="space-y-4">
            {unavailable.map(({ coupon, reason, isExpired }) => (
              <CouponCard
                key={coupon.code}
                coupon={coupon}
                eligible={false}
                discount={0}
                reason={reason}
                isBest={false}
                isApplied={false}
                isExpired={isExpired}
                onApply={handleApplyCode}
                onRemove={removeCoupon}
                onCopy={handleCopyCode}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}