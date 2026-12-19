import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Loader2,
  Lock,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import { ALL_BANKS, UPI_APPS } from '../data/banks.js';
import { useStore } from '../context/StoreContext.jsx';
import { formatINR } from '../utils/currency.js';
import { stripDigits, validateCard, validateUpiId } from '../utils/validators.js';
import AddressSection from '../components/AddressSection.jsx';
import PaymentMethods from '../components/PaymentMethods.jsx';
import PriceBreakdown from '../components/PriceBreakdown.jsx';
import ProductMedia from '../components/ProductMedia.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function Checkout() {
  const navigate = useNavigate();
  const {
    cartItems,
    totals,
    selectedAddress,
    lastPaymentMethod,
    placeOrder,
  } = useStore();

  const [paymentMethod, setPaymentMethod] = useState(() => {
    if (lastPaymentMethod === 'cod' && !totals.isCodAllowed) return 'upi';
    return ['upi', 'card', 'netbanking', 'cod'].includes(lastPaymentMethod)
      ? lastPaymentMethod
      : 'upi';
  });

  // UPI state
  const [upiApp, setUpiApp] = useState(UPI_APPS[0].id);
  const [upiId, setUpiId] = useState('');
  const [upiTouched, setUpiTouched] = useState(false);

  // Card state (kept strictly in component memory — never persisted)
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '', name: '' });
  const [cardTouched, setCardTouched] = useState({
    number: false,
    expiry: false,
    cvv: false,
    name: false,
  });

  // Net banking state
  const [bankId, setBankId] = useState('hdfc');

  // UI & double-tap protection
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [itemsExpanded, setItemsExpanded] = useState(true);
  const submittingRef = useRef(false);
  const payTimerRef = useRef(null);

  // Fall back from COD if bag total reaches ₹5,000+
  useEffect(() => {
    if (paymentMethod === 'cod' && !totals.isCodAllowed) {
      setPaymentMethod('upi');
    }
  }, [paymentMethod, totals.isCodAllowed]);

  useEffect(() => {
    return () => {
      if (payTimerRef.current) clearTimeout(payTimerRef.current);
    };
  }, []);

  const upiValidation = useMemo(() => validateUpiId(upiId), [upiId]);
  const cardValidation = useMemo(() => validateCard(card), [card]);
  const selectedBank = useMemo(
    () => ALL_BANKS.find((b) => b.id === bankId) || null,
    [bankId]
  );

  const isPaymentValid = useMemo(() => {
    if (!selectedAddress || totals.amountPayable <= 0) return false;
    if (paymentMethod === 'upi') return upiValidation.valid;
    if (paymentMethod === 'card') return cardValidation.valid;
    if (paymentMethod === 'netbanking') return Boolean(selectedBank);
    if (paymentMethod === 'cod') return totals.isCodAllowed;
    return false;
  }, [
    selectedAddress,
    totals.amountPayable,
    totals.isCodAllowed,
    paymentMethod,
    upiValidation.valid,
    cardValidation.valid,
    selectedBank,
  ]);

  function handleMethodChange(nextMethod) {
    setPaymentMethod(nextMethod);
    setPaymentError('');
  }

  function handleCardChange(field, value) {
    setCard((prev) => ({ ...prev, [field]: value }));
    if (paymentError) setPaymentError('');
  }

  function handlePay() {
    if (submittingRef.current || isProcessing || !isPaymentValid) return;

    submittingRef.current = true;
    setIsProcessing(true);
    setPaymentError('');

    let paymentLabel = 'UPI';
    let paymentDetail = '';

    if (paymentMethod === 'upi') {
      const appObj = UPI_APPS.find((a) => a.id === upiApp) || UPI_APPS[0];
      paymentLabel = `UPI · ${appObj.name}`;
      paymentDetail = upiId.trim();
    } else if (paymentMethod === 'card') {
      const last4 = stripDigits(card.number).slice(-4);
      paymentLabel = `${cardValidation.network || 'Card'} Card`;
      paymentDetail = `${cardValidation.network || 'Card'} •••• ${last4}`;
    } else if (paymentMethod === 'netbanking') {
      paymentLabel = 'Net Banking';
      paymentDetail = selectedBank?.name || 'Bank Transfer';
    } else if (paymentMethod === 'cod') {
      paymentLabel = 'Cash on Delivery';
      paymentDetail = 'Pay on delivery';
    }

    payTimerRef.current = setTimeout(() => {
      // Optional simulated failure path for reviewers
      if (paymentMethod === 'upi' && upiId.trim().toLowerCase() === 'fail@upi') {
        submittingRef.current = false;
        setIsProcessing(false);
        setPaymentError(
          'Your bank declined the request for fail@upi. Double-check the UPI ID, retry, or switch to another payment method.'
        );
        return;
      }

      placeOrder({
        paymentMethod: paymentLabel,
        paymentDetail,
        address: selectedAddress,
      });

      submittingRef.current = false;
      setIsProcessing(false);
      navigate('/success', { replace: true });
    }, 1500);
  }

  if (cartItems.length === 0) {
    return (
      <section aria-labelledby="empty-checkout-heading" className="py-8 sm:py-12">
        <h1 id="empty-checkout-heading" className="sr-only">
          Checkout requires items in your bag
        </h1>
        <EmptyState
          icon={ShoppingBag}
          title="Nothing to check out yet"
          description="Your shopping bag is empty. Add items from the catalog before proceeding to checkout."
          action={
            <Link
              to="/"
              className="inline-flex items-center gap-2 min-h-[44px] px-6 border-2 border-line bg-ink text-paper font-mono text-xs font-bold uppercase tracking-wider shadow-[4px_4px_0px_#ff4d00] hover:bg-accent transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Browse catalog
            </Link>
          }
        />
      </section>
    );
  }

  const buttonLabel = isProcessing
    ? 'Processing payment...'
    : paymentMethod === 'cod'
    ? `Place COD order · ${formatINR(totals.amountPayable)}`
    : `Pay ${formatINR(totals.amountPayable)}`;

  return (
    <section aria-labelledby="checkout-heading" className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b-2 border-line pb-4">
        <div>
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-accent">
            04 / Checkout &amp; Payment
          </p>
          <h1
            id="checkout-heading"
            className="font-display text-3xl sm:text-4xl font-bold tracking-tight mt-1"
          >
            Almost yours.
          </h1>
          <p className="text-sm text-muted mt-1">
            Confirm your delivery address and choose a payment method.
          </p>
        </div>

        <Link
          to="/bag"
          className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-ink hover:text-accent-dark transition-colors min-h-[36px] shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          Back to bag
        </Link>
      </div>

      {/* Main 2-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left column: Address + Payment */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-5">
          <AddressSection />

          <PaymentMethods
            method={paymentMethod}
            onMethodChange={handleMethodChange}
            isProcessing={isProcessing}
            amountPayable={totals.amountPayable}
            isCodAllowed={totals.isCodAllowed}
            upiApp={upiApp}
            onUpiAppChange={setUpiApp}
            upiId={upiId}
            onUpiIdChange={(val) => {
              setUpiId(val);
              if (paymentError) setPaymentError('');
            }}
            upiTouched={upiTouched}
            onUpiBlur={() => setUpiTouched(true)}
            upiValidation={upiValidation}
            card={card}
            onCardChange={handleCardChange}
            cardTouched={cardTouched}
            onCardBlur={(field) =>
              setCardTouched((prev) => ({ ...prev, [field]: true }))
            }
            cardValidation={cardValidation}
            bankId={bankId}
            onBankChange={(id) => {
              setBankId(id);
              if (paymentError) setPaymentError('');
            }}
            paymentError={paymentError}
          />
        </div>

        {/* Right column: Sticky Order Summary on desktop */}
        <aside
          aria-label="Order summary"
          className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24"
        >
          <div className="border-2 border-line bg-surface p-5 shadow-[6px_6px_0px_#111111] space-y-4">
            <button
              type="button"
              aria-expanded={itemsExpanded}
              onClick={() => setItemsExpanded((prev) => !prev)}
              className="w-full flex items-center justify-between gap-2 border-b border-line/15 pb-2.5 cursor-pointer"
            >
              <span className="font-mono text-xs font-bold uppercase tracking-widest text-muted">
                Order Summary ({totals.totalItems}{' '}
                {totals.totalItems === 1 ? 'item' : 'items'})
              </span>
              {itemsExpanded ? (
                <ChevronUp className="w-4 h-4 text-muted" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-4 h-4 text-muted" aria-hidden="true" />
              )}
            </button>

            {itemsExpanded && (
              <ul className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                {cartItems.map((item) => (
                  <li
                    key={item.lineId}
                    className="flex items-center gap-3 text-xs sm:text-sm"
                  >
                    <div className="w-12 h-12 shrink-0 border border-line overflow-hidden bg-[#ebe6da]">
                      <ProductMedia product={item} compact className="w-full h-full" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-ink truncate">{item.name}</p>
                      <p className="font-mono text-[11px] text-muted truncate">
                        {item.variant} · Qty {item.qty}
                      </p>
                    </div>
                    <span className="font-mono text-xs font-bold tabular-nums shrink-0">
                      {formatINR(item.price * item.qty)}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            <div className="pt-2 border-t border-line/15">
              <PriceBreakdown totals={totals} showDeliveryProgress={false} />
            </div>

            <button
              type="button"
              onClick={handlePay}
              disabled={!isPaymentValid || isProcessing}
              aria-busy={isProcessing}
              className="w-full min-h-[50px] inline-flex items-center justify-center gap-2 border-2 border-line bg-ink text-paper font-mono text-xs sm:text-sm font-bold uppercase tracking-wider hover:bg-accent transition-colors disabled:bg-[#d8d3c8] disabled:text-muted disabled:border-line/40 disabled:cursor-not-allowed cursor-pointer"
            >
              {isProcessing ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Lock className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{buttonLabel}</span>
            </button>

            <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted text-center">
              <ShieldCheck className="w-3.5 h-3.5 text-[#146c35] shrink-0" aria-hidden="true" />
              Simulated payment — no real money is charged.
            </p>
          </div>
        </aside>
      </div>

      {/* Mobile sticky pay bar (keeps final amount + Pay button always in view) */}
      <div className="lg:hidden sticky bottom-0 z-30 -mx-4 px-4 py-3 bg-paper/95 backdrop-blur-sm border-t-2 border-line flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
            Final Amount
          </p>
          <p className="font-mono text-lg font-bold tabular-nums leading-tight">
            {formatINR(totals.amountPayable)}
          </p>
        </div>

        <button
          type="button"
          onClick={handlePay}
          disabled={!isPaymentValid || isProcessing}
          aria-busy={isProcessing}
          className="min-h-[46px] px-5 inline-flex items-center justify-center gap-2 border-2 border-line bg-ink text-paper font-mono text-xs font-bold uppercase tracking-wider hover:bg-accent transition-colors disabled:bg-[#d8d3c8] disabled:text-muted disabled:border-line/40 disabled:cursor-not-allowed shrink-0 cursor-pointer"
        >
          {isProcessing ? (
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          ) : (
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
          )}
          <span>{isProcessing ? 'Processing...' : buttonLabel}</span>
        </button>
      </div>
    </section>
  );
}