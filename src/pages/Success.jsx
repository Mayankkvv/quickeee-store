import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import {
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Download,
  MapPin,
  Receipt,
  Share2,
  ShoppingBag,
} from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { formatINR } from '../utils/currency.js';
import {
  buildReceiptText,
  downloadReceiptFile,
  formatDeliveryDate,
  formatOrderDateTime,
} from '../utils/receipt.js';
import ProductMedia from '../components/ProductMedia.jsx';
import PriceBreakdown from '../components/PriceBreakdown.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function Success() {
  const navigate = useNavigate();
  const { lastOrder, finishOrderAndClearBag, cartItems, showToast } =
    useStore();

  const [copiedId, setCopiedId] = useState(false);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  if (!lastOrder) {
    return (
      <section aria-labelledby="no-order-heading" className="py-8 sm:py-12">
        <h1 id="no-order-heading" className="sr-only">
          No recent order found
        </h1>
        <EmptyState
          icon={ShoppingBag}
          title="No active order confirmation"
          description="Place an order from checkout to see your receipt and delivery estimate here."
          action={
            <Link
              to={cartItems.length > 0 ? '/bag' : '/'}
              className="inline-flex items-center gap-2 min-h-[44px] px-6 border-2 border-line bg-ink text-paper font-mono text-xs font-bold uppercase tracking-wider shadow-[4px_4px_0px_#ff4d00] hover:bg-accent transition-colors"
            >
              <span>{cartItems.length > 0 ? 'Go to bag' : 'Browse catalog'}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          }
        />
      </section>
    );
  }

  const isCod = lastOrder.paymentMethod === 'Cash on Delivery';

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const temp = document.createElement('textarea');
      temp.value = text;
      temp.setAttribute('readonly', '');
      temp.style.position = 'absolute';
      temp.style.left = '-9999px';
      document.body.appendChild(temp);
      temp.select();
      document.execCommand('copy');
      document.body.removeChild(temp);
    }
  }

  async function handleCopyOrderId() {
    await copyText(lastOrder.orderId);
    setCopiedId(true);
    showToast(`Copied ${lastOrder.orderId}`);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopiedId(false), 1800);
  }

  function handleDownloadReceipt() {
    downloadReceiptFile(lastOrder);
    showToast('Receipt downloaded');
  }

  async function handleShareReceipt() {
    const summary = buildReceiptText(lastOrder);
    if (navigator.share) {
      try {
        await navigator.share({
          title: `TREAD. Order ${lastOrder.orderId}`,
          text: summary,
        });
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }
    await copyText(summary);
    showToast('Receipt summary copied to clipboard');
  }

  function handleContinueShopping() {
    finishOrderAndClearBag();
    navigate('/', { replace: true });
  }

  return (
    <section
      aria-labelledby="success-heading"
      className="max-w-3xl mx-auto space-y-6"
    >
      {/* Hero confirmation banner */}
      <div className="border-2 border-line bg-surface p-6 sm:p-8 shadow-[6px_6px_0px_#146c35] text-center space-y-4">
        <div className="relative w-20 h-20 mx-auto flex items-center justify-center">
          <span
            aria-hidden="true"
            className="absolute inset-0 border-2 border-[#146c35]/30 bg-[#e9f6ee] animate-ping [animation-iteration-count:1] [animation-duration:900ms]"
          />
          <div className="relative w-20 h-20 border-2 border-line bg-[#146c35] text-white flex items-center justify-center shadow-[4px_4px_0px_#111111] animate-pop-in">
            <CheckCircle2 className="w-10 h-10" strokeWidth={2.5} aria-hidden="true" />
          </div>
        </div>

        <div className="space-y-1.5">
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#146c35]">
            05 / Order Confirmed (Mocked)
          </p>
          <h1
            id="success-heading"
            className="font-display text-3xl sm:text-4xl font-bold tracking-tight"
          >
            You&apos;re all set.
          </h1>
          <p className="text-sm sm:text-base text-muted max-w-md mx-auto">
            Thanks for shopping with <strong>TREAD.</strong> Your simulated
            order has been placed and your receipt is ready below.
          </p>
        </div>

        {/* Order ID chip */}
        <div className="inline-flex items-center border-2 border-dashed border-line bg-paper max-w-full">
          <span className="px-3 py-2 font-mono text-xs sm:text-sm font-bold tracking-wider truncate">
            {lastOrder.orderId}
          </span>
          <button
            type="button"
            onClick={handleCopyOrderId}
            aria-label={`Copy order ID ${lastOrder.orderId}`}
            className="px-3 py-2 border-l border-dashed border-line/50 hover:bg-ink hover:text-paper transition-colors min-h-[40px] inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase cursor-pointer shrink-0"
          >
            {copiedId ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#146c35]" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Key order metadata */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="border-2 border-line bg-surface p-4 shadow-[4px_4px_0px_#111111] space-y-1">
          <p className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-muted">
            <Receipt className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
            Amount Paid
          </p>
          <p className="font-mono text-2xl font-bold tabular-nums text-ink">
            {formatINR(lastOrder.totals.amountPayable)}
          </p>
          <p className="text-xs text-muted">
            {isCod ? 'Payable in cash or UPI on delivery' : 'Payment completed (mocked)'}
          </p>
        </div>

        <div className="border-2 border-line bg-surface p-4 shadow-[4px_4px_0px_#111111] space-y-1">
          <p className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-muted">
            <CreditCard className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
            Payment Method
          </p>
          <p className="font-display text-lg font-bold leading-tight">
            {lastOrder.paymentMethod}
          </p>
          <p className="font-mono text-xs text-muted truncate">
            {lastOrder.paymentDetail || '—'}
          </p>
        </div>

        <div className="border-2 border-line bg-surface p-4 shadow-[4px_4px_0px_#111111] space-y-1">
          <p className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-muted">
            <Calendar className="w-3.5 h-3.5 text-[#146c35]" aria-hidden="true" />
            Estimated Delivery
          </p>
          <p className="font-display text-lg font-bold leading-tight text-[#144c28]">
            {formatDeliveryDate(lastOrder.estimatedDelivery)}
          </p>
          <p className="font-mono text-xs text-muted">
            Placed: {formatOrderDateTime(lastOrder.placedAt)}
          </p>
        </div>

        <div className="border-2 border-line bg-surface p-4 shadow-[4px_4px_0px_#111111] space-y-1">
          <p className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-muted">
            <MapPin className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
            Delivering To
          </p>
          {lastOrder.address ? (
            <>
              <p className="font-display text-base font-bold leading-tight">
                {lastOrder.address.fullName}{' '}
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider bg-ink text-paper px-1.5 py-0.5 align-middle">
                  {lastOrder.address.label}
                </span>
              </p>
              <p className="text-xs text-muted leading-relaxed">
                {lastOrder.address.line1}, {lastOrder.address.city},{' '}
                {lastOrder.address.state} —{' '}
                <span className="font-mono tabular-nums">
                  {lastOrder.address.pincode}
                </span>
              </p>
            </>
          ) : (
            <p className="text-sm text-muted">Address not provided</p>
          )}
        </div>
      </div>

      {/* Items summary + full price breakdown */}
      <div className="border-2 border-line bg-surface p-5 shadow-[5px_5px_0px_#111111] space-y-5">
        <div className="flex items-center justify-between gap-2 border-b border-line/15 pb-3">
          <h2 className="font-display text-xl font-bold tracking-tight">
            Items Summary ({lastOrder.totals.totalItems}{' '}
            {lastOrder.totals.totalItems === 1 ? 'item' : 'items'})
          </h2>
          <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
            Receipt
          </span>
        </div>

        <ul className="divide-y divide-line/15">
          {lastOrder.items.map((item) => (
            <li
              key={item.lineId}
              className="py-3 first:pt-0 last:pb-0 flex items-center gap-3.5 min-w-0"
            >
              <div className="w-14 h-14 shrink-0 border-2 border-line overflow-hidden bg-[#ebe6da]">
                <ProductMedia product={item} compact className="w-full h-full" />
              </div>

              <div className="flex-1 min-w-0">
                <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted">
                  {item.brand}
                </p>
                <p className="font-display text-sm sm:text-base font-bold leading-snug truncate">
                  {item.name}
                </p>
                <p className="font-mono text-[11px] text-muted">
                  {item.variant} · Qty {item.qty}
                </p>
              </div>

              <div className="text-right shrink-0">
                <p className="font-mono text-sm sm:text-base font-bold tabular-nums">
                  {formatINR(item.price * item.qty)}
                </p>
                {item.mrp > item.price && (
                  <p className="font-mono text-[11px] text-muted line-through tabular-nums">
                    {formatINR(item.mrp * item.qty)}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>

        <div className="pt-4 border-t-2 border-line">
          <PriceBreakdown totals={lastOrder.totals} showDeliveryProgress={false} />
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleDownloadReceipt}
            className="flex-1 sm:flex-initial min-h-[46px] px-4 inline-flex items-center justify-center gap-2 border-2 border-line bg-surface text-ink font-mono text-xs font-bold uppercase tracking-wider shadow-[3px_3px_0px_#111111] hover:bg-paper transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            Download receipt
          </button>

          <button
            type="button"
            onClick={handleShareReceipt}
            className="flex-1 sm:flex-initial min-h-[46px] px-4 inline-flex items-center justify-center gap-2 border-2 border-line bg-surface text-ink font-mono text-xs font-bold uppercase tracking-wider shadow-[3px_3px_0px_#111111] hover:bg-paper transition-colors cursor-pointer"
          >
            <Share2 className="w-4 h-4" aria-hidden="true" />
            Share
          </button>
        </div>

        <button
          type="button"
          onClick={handleContinueShopping}
          className="min-h-[48px] px-6 inline-flex items-center justify-center gap-2 border-2 border-line bg-ink text-paper font-mono text-xs sm:text-sm font-bold uppercase tracking-wider shadow-[4px_4px_0px_#ff4d00] hover:bg-accent transition-colors cursor-pointer"
        >
          <span>Continue shopping</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}