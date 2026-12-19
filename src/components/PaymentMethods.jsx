import {
  AlertCircle,
  Banknote,
  Check,
  CreditCard,
  Landmark,
  Lock,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { ALL_BANKS, POPULAR_BANKS, UPI_APPS } from '../data/banks.js';
import { formatINR } from '../utils/currency.js';
import { COD_MAX_AMOUNT } from '../utils/pricing.js';
import { formatCardNumber, formatExpiry, stripDigits } from '../utils/validators.js';

const NETWORK_BADGE_STYLES = {
  Visa: 'bg-[#1434cb] text-white',
  Mastercard: 'bg-[#eb001b] text-white',
  RuPay: 'bg-[#097939] text-white',
};

export default function PaymentMethods({
  method,
  onMethodChange,
  isProcessing,
  amountPayable,
  isCodAllowed,
  // UPI
  upiApp,
  onUpiAppChange,
  upiId,
  onUpiIdChange,
  upiTouched,
  onUpiBlur,
  upiValidation,
  // Card
  card,
  onCardChange,
  cardTouched,
  onCardBlur,
  cardValidation,
  // Net banking
  bankId,
  onBankChange,
  // Error from mock payment failure (e.g., fail@upi)
  paymentError,
}) {
  const activeUpiAppObj = UPI_APPS.find((a) => a.id === upiApp) || UPI_APPS[0];

  function handleUpiAppPick(app) {
    onUpiAppChange(app.id);
    if (upiId.includes('@')) {
      const localPart = upiId.split('@')[0];
      if (localPart) {
        onUpiIdChange(`${localPart}${app.handle}`);
      }
    }
  }

  function RadioIndicator({ active, disabled }) {
    return (
      <span
        aria-hidden="true"
        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
          disabled
            ? 'border-line/30 bg-paper'
            : active
            ? 'border-ink bg-accent'
            : 'border-line bg-surface'
        }`}
      >
        {active && !disabled && <span className="w-2 h-2 rounded-full bg-white" />}
      </span>
    );
  }

  return (
    <section
      aria-labelledby="payment-method-heading"
      className="border-2 border-line bg-surface p-4 sm:p-5 shadow-[5px_5px_0px_#111111] space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/15 pb-3">
        <h2
          id="payment-method-heading"
          className="flex items-center gap-2 font-display text-lg sm:text-xl font-bold tracking-tight"
        >
          <ShieldCheck className="w-5 h-5 text-[#146c35] shrink-0" aria-hidden="true" />
          Payment Method
        </h2>
        <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-wider text-muted">
          <Lock className="w-3 h-3" aria-hidden="true" />
          Mocked checkout
        </span>
      </div>

      {paymentError && (
        <div
          role="alert"
          className="border-2 border-red-600 bg-red-50 text-red-900 p-3.5 text-sm flex items-start gap-2.5"
        >
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-0.5">
            <p className="font-display font-bold">Payment failed (simulated)</p>
            <p className="text-xs sm:text-sm">{paymentError}</p>
          </div>
        </div>
      )}

      <div
        role="radiogroup"
        aria-label="Choose payment method"
        className="space-y-3"
      >
        {/* 1. UPI */}
        <div
          className={`border-2 transition-colors ${
            method === 'upi' ? 'border-line bg-paper/60' : 'border-line/35 bg-surface'
          }`}
        >
          <button
            type="button"
            role="radio"
            aria-checked={method === 'upi'}
            aria-expanded={method === 'upi'}
            disabled={isProcessing}
            onClick={() => onMethodChange('upi')}
            className="w-full p-4 flex items-center justify-between gap-3 text-left min-h-[60px] cursor-pointer disabled:cursor-not-allowed"
          >
            <div className="flex items-center gap-3 min-w-0">
              <RadioIndicator active={method === 'upi'} />
              <Smartphone className="w-5 h-5 shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <p className="font-display text-base font-bold leading-tight">UPI</p>
                <p className="text-xs text-muted">
                  Google Pay, PhonePe, Paytm or any UPI ID
                </p>
              </div>
            </div>
            <span className="hidden sm:inline font-mono text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 border border-[#146c35]/40 bg-[#e9f6ee] text-[#144c28]">
              Fastest
            </span>
          </button>

          {method === 'upi' && (
            <div className="px-4 pb-4 pt-1 border-t border-line/15 space-y-3.5">
              <div>
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-muted mb-2">
                  Choose UPI app
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {UPI_APPS.map((app) => {
                    const active = upiApp === app.id;
                    return (
                      <button
                        key={app.id}
                        type="button"
                        disabled={isProcessing}
                        aria-pressed={active}
                        onClick={() => handleUpiAppPick(app)}
                        className={`min-h-[44px] px-2 py-2 border-2 font-mono text-[11px] sm:text-xs font-bold transition-colors cursor-pointer disabled:opacity-50 ${
                          active
                            ? 'bg-ink text-paper border-ink shadow-[2px_2px_0px_#ff4d00]'
                            : 'bg-surface text-ink border-line/40 hover:border-line'
                        }`}
                      >
                        <span className="block truncate">{app.name}</span>
                        <span
                          className={`block text-[10px] font-normal mt-0.5 ${
                            active ? 'text-paper/75' : 'text-muted'
                          }`}
                        >
                          {app.handle}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <label
                    htmlFor="upi-id-input"
                    className="font-mono text-[11px] font-bold uppercase tracking-wider text-muted"
                  >
                    UPI ID *
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={() =>
                        onUpiIdChange(`mayank${activeUpiAppObj.handle}`)
                      }
                      className="font-mono text-[10px] font-bold underline text-ink hover:text-accent-dark cursor-pointer"
                    >
                      Use demo ID
                    </button>
                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={() => onUpiIdChange('fail@upi')}
                      className="font-mono text-[10px] font-bold underline text-muted hover:text-red-700 cursor-pointer"
                    >
                      Test fail@upi
                    </button>
                  </div>
                </div>
                <input
                  id="upi-id-input"
                  type="text"
                  autoComplete="off"
                  spellCheck="false"
                  disabled={isProcessing}
                  value={upiId}
                  onChange={(e) => onUpiIdChange(e.target.value)}
                  onBlur={onUpiBlur}
                  aria-invalid={upiTouched && !upiValidation.valid}
                  aria-describedby={
                    upiTouched && !upiValidation.valid ? 'upi-id-error' : 'upi-id-hint'
                  }
                  placeholder={`yourname${activeUpiAppObj.handle}`}
                  className={`w-full min-h-[46px] px-3.5 border-2 bg-surface font-mono text-sm ${
                    upiTouched && !upiValidation.valid
                      ? 'border-red-600'
                      : upiValidation.valid
                      ? 'border-[#146c35]'
                      : 'border-line'
                  }`}
                />
                {upiTouched && !upiValidation.valid ? (
                  <p
                    id="upi-id-error"
                    role="alert"
                    className="text-xs font-semibold text-red-700 mt-1"
                  >
                    {upiValidation.error}
                  </p>
                ) : upiValidation.valid ? (
                  <p
                    id="upi-id-hint"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#146c35] mt-1"
                  >
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    UPI ID format looks good
                  </p>
                ) : (
                  <p id="upi-id-hint" className="text-xs text-muted mt-1">
                    Enter your handle (e.g. <span className="font-mono">mayank{activeUpiAppObj.handle}</span>). Using{' '}
                    <span className="font-mono">fail@upi</span> simulates a payment failure.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* 2. Card */}
        <div
          className={`border-2 transition-colors ${
            method === 'card' ? 'border-line bg-paper/60' : 'border-line/35 bg-surface'
          }`}
        >
          <button
            type="button"
            role="radio"
            aria-checked={method === 'card'}
            aria-expanded={method === 'card'}
            disabled={isProcessing}
            onClick={() => onMethodChange('card')}
            className="w-full p-4 flex items-center justify-between gap-3 text-left min-h-[60px] cursor-pointer disabled:cursor-not-allowed"
          >
            <div className="flex items-center gap-3 min-w-0">
              <RadioIndicator active={method === 'card'} />
              <CreditCard className="w-5 h-5 shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <p className="font-display text-base font-bold leading-tight">
                  Credit / Debit Card
                </p>
                <p className="text-xs text-muted">Visa, Mastercard &amp; RuPay</p>
              </div>
            </div>
            <div className="hidden sm:flex items-center gap-1 font-mono text-[9px] font-bold uppercase">
              <span className="px-1.5 py-0.5 bg-[#1434cb] text-white">Visa</span>
              <span className="px-1.5 py-0.5 bg-[#eb001b] text-white">MC</span>
              <span className="px-1.5 py-0.5 bg-[#097939] text-white">RuPay</span>
            </div>
          </button>

          {method === 'card' && (
            <div className="px-4 pb-4 pt-2 border-t border-line/15 space-y-3.5">
              <p className="text-[11px] bg-[#fff6e5] border border-line/30 px-2.5 py-1.5 text-ink/85">
                Demo mode: enter any test card number (do <strong>not</strong> use a
                real card). Card details are never saved.
              </p>

              {/* Card number */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <label
                    htmlFor="card-number"
                    className="font-mono text-[11px] font-bold uppercase tracking-wider text-muted"
                  >
                    Card Number *
                  </label>
                  {cardValidation.network && (
                    <span
                      className={`font-mono text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 ${
                        NETWORK_BADGE_STYLES[cardValidation.network] || 'bg-ink text-paper'
                      }`}
                    >
                      {cardValidation.network}
                    </span>
                  )}
                </div>
                <input
                  id="card-number"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={19}
                  disabled={isProcessing}
                  value={card.number}
                  onChange={(e) =>
                    onCardChange('number', formatCardNumber(e.target.value))
                  }
                  onBlur={() => onCardBlur('number')}
                  aria-invalid={cardTouched.number && Boolean(cardValidation.errors.number)}
                  aria-describedby={
                    cardTouched.number && cardValidation.errors.number
                      ? 'card-number-err'
                      : undefined
                  }
                  placeholder="4111 1111 1111 1111"
                  className={`w-full min-h-[46px] px-3.5 border-2 bg-surface font-mono text-sm tracking-wider tabular-nums ${
                    cardTouched.number && cardValidation.errors.number
                      ? 'border-red-600'
                      : 'border-line'
                  }`}
                />
                {cardTouched.number && cardValidation.errors.number && (
                  <p id="card-number-err" role="alert" className="text-xs font-semibold text-red-700 mt-1">
                    {cardValidation.errors.number}
                  </p>
                )}
              </div>

              {/* Expiry + CVV */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="card-expiry"
                    className="block font-mono text-[11px] font-bold uppercase tracking-wider text-muted mb-1"
                  >
                    Expiry (MM/YY) *
                  </label>
                  <input
                    id="card-expiry"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={5}
                    disabled={isProcessing}
                    value={card.expiry}
                    onChange={(e) =>
                      onCardChange('expiry', formatExpiry(e.target.value))
                    }
                    onBlur={() => onCardBlur('expiry')}
                    aria-invalid={cardTouched.expiry && Boolean(cardValidation.errors.expiry)}
                    aria-describedby={
                      cardTouched.expiry && cardValidation.errors.expiry
                        ? 'card-expiry-err'
                        : undefined
                    }
                    placeholder="08/29"
                    className={`w-full min-h-[46px] px-3.5 border-2 bg-surface font-mono text-sm tabular-nums ${
                      cardTouched.expiry && cardValidation.errors.expiry
                        ? 'border-red-600'
                        : 'border-line'
                    }`}
                  />
                  {cardTouched.expiry && cardValidation.errors.expiry && (
                    <p id="card-expiry-err" role="alert" className="text-xs font-semibold text-red-700 mt-1">
                      {cardValidation.errors.expiry}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="card-cvv"
                    className="block font-mono text-[11px] font-bold uppercase tracking-wider text-muted mb-1"
                  >
                    CVV *
                  </label>
                  <input
                    id="card-cvv"
                    type="password"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={3}
                    disabled={isProcessing}
                    value={card.cvv}
                    onChange={(e) =>
                      onCardChange('cvv', stripDigits(e.target.value).slice(0, 3))
                    }
                    onBlur={() => onCardBlur('cvv')}
                    aria-invalid={cardTouched.cvv && Boolean(cardValidation.errors.cvv)}
                    aria-describedby={
                      cardTouched.cvv && cardValidation.errors.cvv
                        ? 'card-cvv-err'
                        : undefined
                    }
                    placeholder="•••"
                    className={`w-full min-h-[46px] px-3.5 border-2 bg-surface font-mono text-sm tabular-nums ${
                      cardTouched.cvv && cardValidation.errors.cvv
                        ? 'border-red-600'
                        : 'border-line'
                    }`}
                  />
                  {cardTouched.cvv && cardValidation.errors.cvv && (
                    <p id="card-cvv-err" role="alert" className="text-xs font-semibold text-red-700 mt-1">
                      {cardValidation.errors.cvv}
                    </p>
                  )}
                </div>
              </div>

              {/* Cardholder Name */}
              <div>
                <label
                  htmlFor="card-name"
                  className="block font-mono text-[11px] font-bold uppercase tracking-wider text-muted mb-1"
                >
                  Name on Card *
                </label>
                <input
                  id="card-name"
                  type="text"
                  autoComplete="off"
                  disabled={isProcessing}
                  value={card.name}
                  onChange={(e) => onCardChange('name', e.target.value)}
                  onBlur={() => onCardBlur('name')}
                  aria-invalid={cardTouched.name && Boolean(cardValidation.errors.name)}
                  aria-describedby={
                    cardTouched.name && cardValidation.errors.name
                      ? 'card-name-err'
                      : undefined
                  }
                  placeholder="As printed on card"
                  className={`w-full min-h-[46px] px-3.5 border-2 bg-surface text-sm ${
                    cardTouched.name && cardValidation.errors.name
                      ? 'border-red-600'
                      : 'border-line'
                  }`}
                />
                {cardTouched.name && cardValidation.errors.name && (
                  <p id="card-name-err" role="alert" className="text-xs font-semibold text-red-700 mt-1">
                    {cardValidation.errors.name}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* 3. Net Banking */}
        <div
          className={`border-2 transition-colors ${
            method === 'netbanking'
              ? 'border-line bg-paper/60'
              : 'border-line/35 bg-surface'
          }`}
        >
          <button
            type="button"
            role="radio"
            aria-checked={method === 'netbanking'}
            aria-expanded={method === 'netbanking'}
            disabled={isProcessing}
            onClick={() => onMethodChange('netbanking')}
            className="w-full p-4 flex items-center justify-between gap-3 text-left min-h-[60px] cursor-pointer disabled:cursor-not-allowed"
          >
            <div className="flex items-center gap-3 min-w-0">
              <RadioIndicator active={method === 'netbanking'} />
              <Landmark className="w-5 h-5 shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <p className="font-display text-base font-bold leading-tight">
                  Net Banking
                </p>
                <p className="text-xs text-muted">
                  Popular Indian banks &amp; full list
                </p>
              </div>
            </div>
          </button>

          {method === 'netbanking' && (
            <div className="px-4 pb-4 pt-2 border-t border-line/15 space-y-3.5">
              <div>
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-muted mb-2">
                  Popular banks
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {POPULAR_BANKS.map((bank) => {
                    const active = bankId === bank.id;
                    return (
                      <button
                        key={bank.id}
                        type="button"
                        disabled={isProcessing}
                        aria-pressed={active}
                        onClick={() => onBankChange(bank.id)}
                        className={`min-h-[44px] px-2.5 border-2 font-mono text-xs font-bold transition-colors cursor-pointer disabled:opacity-50 ${
                          active
                            ? 'bg-ink text-paper border-ink shadow-[2px_2px_0px_#ff4d00]'
                            : 'bg-surface text-ink border-line/40 hover:border-line'
                        }`}
                      >
                        {bank.short}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="bank-select"
                  className="block font-mono text-[11px] font-bold uppercase tracking-wider text-muted mb-1"
                >
                  Or select from all banks
                </label>
                <select
                  id="bank-select"
                  disabled={isProcessing}
                  value={bankId}
                  onChange={(e) => onBankChange(e.target.value)}
                  className="w-full min-h-[46px] px-3 border-2 border-line bg-surface text-sm font-medium cursor-pointer"
                >
                  <option value="">Choose a bank...</option>
                  {ALL_BANKS.map((bank) => (
                    <option key={bank.id} value={bank.id}>
                      {bank.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>

        {/* 4. Cash on Delivery (only strictly under ₹5,000) */}
        <div
          className={`border-2 transition-colors ${
            !isCodAllowed
              ? 'border-line/25 bg-[#f0ece3]'
              : method === 'cod'
              ? 'border-line bg-paper/60'
              : 'border-line/35 bg-surface'
          }`}
        >
          <button
            type="button"
            role="radio"
            aria-checked={isCodAllowed && method === 'cod'}
            aria-disabled={!isCodAllowed}
            disabled={!isCodAllowed || isProcessing}
            onClick={() => {
              if (isCodAllowed) onMethodChange('cod');
            }}
            className="w-full p-4 flex items-center justify-between gap-3 text-left min-h-[60px] cursor-pointer disabled:cursor-not-allowed"
          >
            <div className="flex items-center gap-3 min-w-0">
              <RadioIndicator
                active={method === 'cod'}
                disabled={!isCodAllowed}
              />
              <Banknote
                className={`w-5 h-5 shrink-0 ${!isCodAllowed ? 'text-muted' : ''}`}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p
                  className={`font-display text-base font-bold leading-tight ${
                    !isCodAllowed ? 'text-muted' : ''
                  }`}
                >
                  Cash on Delivery
                </p>
                {isCodAllowed ? (
                  <p className="text-xs text-muted">
                    Pay with cash or UPI when your order arrives
                  </p>
                ) : (
                  <p className="text-xs font-semibold text-[#92400e]">
                    Unavailable — COD is only allowed for orders under{' '}
                    <span className="font-mono tabular-nums">
                      {formatINR(COD_MAX_AMOUNT)}
                    </span>{' '}
                    (your total is{' '}
                    <span className="font-mono tabular-nums">
                      {formatINR(amountPayable)}
                    </span>
                    ).
                  </p>
                )}
              </div>
            </div>

            {!isCodAllowed && (
              <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-wider px-2 py-1 border border-line/30 bg-surface text-muted shrink-0">
                <Lock className="w-3 h-3" aria-hidden="true" />
                &lt; ₹5k
              </span>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}