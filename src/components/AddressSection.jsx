import { useState } from 'react';
import { Check, MapPin, Plus, X } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { stripDigits, validateAddress } from '../utils/validators.js';

const ADDRESS_LABELS = ['Home', 'Hostel', 'Work', 'Other'];

const EMPTY_FORM = {
  label: 'Home',
  fullName: '',
  phone: '',
  line1: '',
  city: '',
  state: '',
  pincode: '',
};

export default function AddressSection() {
  const { addresses, selectedAddress, selectAddress, addAddress } = useStore();

  const [mode, setMode] = useState('view'); // 'view' | 'switch' | 'add'
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  function handleSaveAddress(e) {
    e.preventDefault();
    const cleaned = {
      ...form,
      fullName: form.fullName.trim(),
      phone: stripDigits(form.phone),
      line1: form.line1.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      pincode: stripDigits(form.pincode),
    };
    const result = validateAddress(cleaned);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }

    addAddress(cleaned);
    setForm(EMPTY_FORM);
    setErrors({});
    setMode('view');
  }

  function handleCancelAdd() {
    setForm(EMPTY_FORM);
    setErrors({});
    setMode('view');
  }

  return (
    <section
      aria-labelledby="delivery-address-heading"
      className="border-2 border-line bg-surface p-4 sm:p-5 shadow-[5px_5px_0px_#111111] space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/15 pb-3">
        <h2
          id="delivery-address-heading"
          className="flex items-center gap-2 font-display text-lg sm:text-xl font-bold tracking-tight"
        >
          <MapPin className="w-5 h-5 text-accent shrink-0" aria-hidden="true" />
          Delivery Address
        </h2>

        <div className="flex items-center gap-2">
          {addresses.length > 1 && mode !== 'switch' && (
            <button
              type="button"
              onClick={() => setMode('switch')}
              className="min-h-[36px] px-3 border-2 border-line bg-paper font-mono text-[11px] font-bold uppercase tracking-wider hover:bg-ink hover:text-paper transition-colors cursor-pointer"
            >
              Change
            </button>
          )}
          {mode !== 'add' ? (
            <button
              type="button"
              onClick={() => {
                setErrors({});
                setMode('add');
              }}
              className="min-h-[36px] inline-flex items-center gap-1 px-3 border-2 border-line bg-surface font-mono text-[11px] font-bold uppercase tracking-wider hover:bg-ink hover:text-paper transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Add new
            </button>
          ) : (
            <button
              type="button"
              onClick={handleCancelAdd}
              className="min-h-[36px] inline-flex items-center gap-1 px-3 font-mono text-[11px] font-bold uppercase tracking-wider text-muted hover:text-ink cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              Cancel
            </button>
          )}
        </div>
      </div>

      {/* Currently selected address */}
      {mode === 'view' && selectedAddress && (
        <div className="border-2 border-line bg-paper p-3.5 sm:p-4 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider bg-ink text-paper px-2 py-0.5">
              {selectedAddress.label}
            </span>
            <span className="font-semibold text-sm text-ink">
              {selectedAddress.fullName}
            </span>
            <span className="font-mono text-xs text-muted tabular-nums">
              +91 {selectedAddress.phone}
            </span>
          </div>
          <p className="text-sm text-ink/85 leading-relaxed pt-1">
            {selectedAddress.line1}, {selectedAddress.city},{' '}
            {selectedAddress.state} —{' '}
            <span className="font-mono font-semibold tabular-nums">
              {selectedAddress.pincode}
            </span>
          </p>
        </div>
      )}

      {/* Switch between saved addresses */}
      {mode === 'switch' && (
        <div className="space-y-2.5" role="radiogroup" aria-label="Saved addresses">
          {addresses.map((addr) => {
            const isSelected = selectedAddress?.id === addr.id;
            return (
              <button
                key={addr.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => {
                  selectAddress(addr.id);
                  setMode('view');
                }}
                className={`w-full text-left p-3.5 border-2 transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-line bg-[#fff6e5] shadow-[3px_3px_0px_#ff4d00]'
                    : 'border-line/40 bg-paper hover:border-line'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[10px] font-bold uppercase tracking-wider bg-ink text-paper px-2 py-0.5">
                        {addr.label}
                      </span>
                      <span className="font-semibold text-sm">{addr.fullName}</span>
                      <span className="font-mono text-xs text-muted tabular-nums">
                        +91 {addr.phone}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-ink/80">
                      {addr.line1}, {addr.city}, {addr.state} —{' '}
                      <span className="font-mono font-semibold tabular-nums">
                        {addr.pincode}
                      </span>
                    </p>
                  </div>

                  {isSelected && (
                    <span className="w-6 h-6 bg-accent text-white flex items-center justify-center shrink-0">
                      <Check className="w-4 h-4" aria-hidden="true" />
                    </span>
                  )}
                </div>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setMode('view')}
            className="font-mono text-xs font-bold uppercase tracking-wider text-muted hover:text-ink py-1 cursor-pointer"
          >
            Done choosing
          </button>
        </div>
      )}

      {/* Add new address form (mocked, persisted to localStorage) */}
      {mode === 'add' && (
        <form onSubmit={handleSaveAddress} noValidate className="space-y-3.5">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-muted mb-1.5">
              Save as
            </p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Address label">
              {ADDRESS_LABELS.map((label) => {
                const active = form.label === label;
                return (
                  <button
                    key={label}
                    type="button"
                    aria-pressed={active}
                    onClick={() => updateField('label', label)}
                    className={`min-h-[34px] px-3 border-2 font-mono text-[11px] font-bold uppercase tracking-wider cursor-pointer ${
                      active
                        ? 'bg-ink text-paper border-ink'
                        : 'bg-paper text-ink border-line/40 hover:border-line'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="addr-name"
                className="block font-mono text-[11px] font-bold uppercase tracking-wider text-muted mb-1"
              >
                Full Name *
              </label>
              <input
                id="addr-name"
                type="text"
                autoComplete="name"
                value={form.fullName}
                onChange={(e) => updateField('fullName', e.target.value)}
                aria-invalid={Boolean(errors.fullName)}
                aria-describedby={errors.fullName ? 'addr-name-err' : undefined}
                placeholder="e.g. Mayank Kumar"
                className={`w-full min-h-[44px] px-3 border-2 bg-paper text-sm ${
                  errors.fullName ? 'border-red-600' : 'border-line'
                }`}
              />
              {errors.fullName && (
                <p id="addr-name-err" role="alert" className="text-xs font-semibold text-red-700 mt-1">
                  {errors.fullName}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="addr-phone"
                className="block font-mono text-[11px] font-bold uppercase tracking-wider text-muted mb-1"
              >
                Mobile Number *
              </label>
              <input
                id="addr-phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                maxLength={10}
                value={form.phone}
                onChange={(e) =>
                  updateField('phone', stripDigits(e.target.value).slice(0, 10))
                }
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? 'addr-phone-err' : undefined}
                placeholder="10-digit number"
                className={`w-full min-h-[44px] px-3 border-2 bg-paper font-mono text-sm tabular-nums ${
                  errors.phone ? 'border-red-600' : 'border-line'
                }`}
              />
              {errors.phone && (
                <p id="addr-phone-err" role="alert" className="text-xs font-semibold text-red-700 mt-1">
                  {errors.phone}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="addr-line1"
              className="block font-mono text-[11px] font-bold uppercase tracking-wider text-muted mb-1"
            >
              Flat / Street / Locality *
            </label>
            <input
              id="addr-line1"
              type="text"
              autoComplete="street-address"
              value={form.line1}
              onChange={(e) => updateField('line1', e.target.value)}
              aria-invalid={Boolean(errors.line1)}
              aria-describedby={errors.line1 ? 'addr-line1-err' : undefined}
              placeholder="House / flat no., building, street, landmark"
              className={`w-full min-h-[44px] px-3 border-2 bg-paper text-sm ${
                errors.line1 ? 'border-red-600' : 'border-line'
              }`}
            />
            {errors.line1 && (
              <p id="addr-line1-err" role="alert" className="text-xs font-semibold text-red-700 mt-1">
                {errors.line1}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="addr-city"
                className="block font-mono text-[11px] font-bold uppercase tracking-wider text-muted mb-1"
              >
                City *
              </label>
              <input
                id="addr-city"
                type="text"
                autoComplete="address-level2"
                value={form.city}
                onChange={(e) => updateField('city', e.target.value)}
                aria-invalid={Boolean(errors.city)}
                aria-describedby={errors.city ? 'addr-city-err' : undefined}
                placeholder="City"
                className={`w-full min-h-[44px] px-3 border-2 bg-paper text-sm ${
                  errors.city ? 'border-red-600' : 'border-line'
                }`}
              />
              {errors.city && (
                <p id="addr-city-err" role="alert" className="text-xs font-semibold text-red-700 mt-1">
                  {errors.city}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="addr-state"
                className="block font-mono text-[11px] font-bold uppercase tracking-wider text-muted mb-1"
              >
                State *
              </label>
              <input
                id="addr-state"
                type="text"
                autoComplete="address-level1"
                value={form.state}
                onChange={(e) => updateField('state', e.target.value)}
                aria-invalid={Boolean(errors.state)}
                aria-describedby={errors.state ? 'addr-state-err' : undefined}
                placeholder="State"
                className={`w-full min-h-[44px] px-3 border-2 bg-paper text-sm ${
                  errors.state ? 'border-red-600' : 'border-line'
                }`}
              />
              {errors.state && (
                <p id="addr-state-err" role="alert" className="text-xs font-semibold text-red-700 mt-1">
                  {errors.state}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="addr-pin"
                className="block font-mono text-[11px] font-bold uppercase tracking-wider text-muted mb-1"
              >
                PIN Code *
              </label>
              <input
                id="addr-pin"
                type="text"
                inputMode="numeric"
                autoComplete="postal-code"
                maxLength={6}
                value={form.pincode}
                onChange={(e) =>
                  updateField('pincode', stripDigits(e.target.value).slice(0, 6))
                }
                aria-invalid={Boolean(errors.pincode)}
                aria-describedby={errors.pincode ? 'addr-pin-err' : undefined}
                placeholder="6 digits"
                className={`w-full min-h-[44px] px-3 border-2 bg-paper font-mono text-sm tabular-nums ${
                  errors.pincode ? 'border-red-600' : 'border-line'
                }`}
              />
              {errors.pincode && (
                <p id="addr-pin-err" role="alert" className="text-xs font-semibold text-red-700 mt-1">
                  {errors.pincode}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              type="submit"
              className="min-h-[44px] px-5 border-2 border-line bg-ink text-paper font-mono text-xs font-bold uppercase tracking-wider hover:bg-accent transition-colors cursor-pointer"
            >
              Save &amp; deliver here
            </button>
            <button
              type="button"
              onClick={handleCancelAdd}
              className="min-h-[44px] px-4 border-2 border-line bg-paper font-mono text-xs font-bold uppercase tracking-wider hover:bg-surface transition-colors cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </section>
  );
}