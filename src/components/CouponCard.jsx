import { useEffect, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  Lock,
  Sparkles,
  X,
} from 'lucide-react';
import { formatExpiryDate, formatINR } from '../utils/currency.js';

export default function CouponCard({
  coupon,
  eligible,
  discount,
  reason,
  isBest,
  isApplied,
  isExpired,
  onApply,
  onRemove,
  onCopy,
}) {
  const [termsOpen, setTermsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const termsId = `terms-${coupon.code}`;
  const offerTag =
    coupon.type === 'flat'
      ? `Flat ${formatINR(coupon.value)}`
      : `${coupon.value}% off${
          coupon.maxDiscount ? ` · Max ${formatINR(coupon.maxDiscount)}` : ''
        }`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(coupon.code);
    } catch {
      // Fallback for restricted clipboard contexts
      const temp = document.createElement('textarea');
      temp.value = coupon.code;
      temp.setAttribute('readonly', '');
      temp.style.position = 'absolute';
      temp.style.left = '-9999px';
      document.body.appendChild(temp);
      temp.select();
      document.execCommand('copy');
      document.body.removeChild(temp);
    }

    setCopied(true);
    if (onCopy) onCopy(coupon.code);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopied(false), 1800);
  }

  const cardStyle = isApplied
    ? 'border-[#1f6b3a] bg-[#e9f6ee] shadow-[4px_4px_0px_#144c28]'
    : eligible
    ? isBest
      ? 'border-line bg-surface shadow-[5px_5px_0px_#ff4d00]'
      : 'border-line bg-surface shadow-[4px_4px_0px_#111111]'
    : 'border-line/40 bg-[#f0ece3] shadow-none';

  return (
    <article className={`border-2 transition-colors ${cardStyle}`}>
      <div className="p-4 sm:p-5 space-y-3">
        {/* Top row: coupon code, copy, badges, action button */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <div
              className={`inline-flex items-center border-2 border-dashed ${
                eligible
                  ? 'border-line bg-paper text-ink'
                  : 'border-line/40 bg-surface/60 text-muted'
              }`}
            >
              <span className="font-mono text-sm font-bold tracking-wider px-2.5 py-1 select-all">
                {coupon.code}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                aria-label={`Copy coupon code ${coupon.code}`}
                className="px-2 py-1 border-l border-dashed border-line/40 hover:bg-ink hover:text-paper transition-colors min-h-[32px] inline-flex items-center justify-center cursor-pointer"
                title="Copy code"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-[#146c35]" aria-hidden="true" />
                ) : (
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>
            </div>

            <span className="font-mono text-[10px] font-bold uppercase tracking-wider px-2 py-1 border border-line/30 bg-paper text-ink">
              {offerTag}
            </span>

            {isBest && eligible && !isApplied && (
              <span className="inline-flex items-center gap-1 bg-accent text-white font-mono text-[10px] font-bold uppercase tracking-wider px-2 py-1 border border-line">
                <Sparkles className="w-3 h-3" aria-hidden="true" />
                Best offer
              </span>
            )}

            {isApplied && (
              <span className="inline-flex items-center gap-1 bg-[#146c35] text-white font-mono text-[10px] font-bold uppercase tracking-wider px-2 py-1">
                <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                Applied
              </span>
            )}
          </div>

          <div className="shrink-0">
            {isApplied ? (
              <button
                type="button"
                onClick={onRemove}
                aria-label={`Remove applied coupon ${coupon.code}`}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 border-2 border-[#144c28] bg-surface text-[#144c28] font-mono text-xs font-bold uppercase tracking-wider hover:bg-red-600 hover:border-red-600 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                Remove
              </button>
            ) : eligible ? (
              <button
                type="button"
                onClick={() => onApply(coupon.code)}
                aria-label={`Apply coupon ${coupon.code}`}
                className="min-h-[40px] px-4 border-2 border-line bg-ink text-paper font-mono text-xs font-bold uppercase tracking-wider hover:bg-accent transition-colors cursor-pointer"
              >
                Apply
              </button>
            ) : (
              <span
                aria-label={`${coupon.code} unavailable`}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3 border-2 border-line/30 bg-surface/50 text-muted font-mono text-[11px] font-bold uppercase tracking-wider"
              >
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                {isExpired ? 'Expired' : 'Locked'}
              </span>
            )}
          </div>
        </div>

        {/* Title & description */}
        <div>
          <h3
            className={`font-display text-lg font-bold tracking-tight ${
              eligible ? 'text-ink' : 'text-ink/70'
            }`}
          >
            {coupon.title}
          </h3>
          <p className="text-sm text-muted mt-0.5">{coupon.description}</p>
        </div>

        {/* Savings highlight (available) or exact reason (unavailable) */}
        {eligible && discount > 0 ? (
          <p className="font-mono text-xs font-bold text-[#146c35] tabular-nums">
            {isApplied
              ? `Currently saving ${formatINR(discount)} on this order`
              : `Save ${formatINR(discount)} with this code`}
          </p>
        ) : (
          reason && (
            <p
              className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 border ${
                isExpired
                  ? 'border-red-300 bg-red-50 text-red-800'
                  : 'border-[#b45309]/40 bg-[#fffbeb] text-[#92400e]'
              }`}
            >
              <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{reason}</span>
            </p>
          )
        )}

        {/* Meta + expandable terms */}
        <div className="pt-3 border-t border-line/15 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono tabular-nums">
            <span>Min order: {formatINR(coupon.minOrder)}</span>
            <span>
              {isExpired ? 'Ended: ' : 'Expires: '}
              {formatExpiryDate(coupon.expiry)}
            </span>
          </div>

          {Array.isArray(coupon.terms) && coupon.terms.length > 0 && (
            <button
              type="button"
              aria-expanded={termsOpen}
              aria-controls={termsId}
              onClick={() => setTermsOpen((prev) => !prev)}
              className="inline-flex items-center gap-1 font-mono text-[11px] font-bold uppercase tracking-wider text-ink hover:text-accent-dark py-1 cursor-pointer"
            >
              <span>{termsOpen ? 'Hide terms' : 'Terms'}</span>
              {termsOpen ? (
                <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>
          )}
        </div>

        {termsOpen && (
          <ul
            id={termsId}
            className="pt-2 pl-4 list-disc space-y-1 text-xs text-muted"
          >
            {coupon.terms.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}