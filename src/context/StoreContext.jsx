import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { COUPONS } from '../data/coupons.js';
import { DEFAULT_ADDRESSES } from '../data/banks.js';
import { calculateTotals, getCouponStatus } from '../utils/pricing.js';

const STORAGE_KEY = 'tread_store_v1';
const MAX_QTY_PER_ITEM = 10;

function loadPersistedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const initial = useMemo(() => loadPersistedState(), []);

  const [cartItems, setCartItems] = useState(() =>
    Array.isArray(initial?.cartItems) ? initial.cartItems : []
  );
  const [appliedCouponCode, setAppliedCouponCode] = useState(() =>
    typeof initial?.appliedCouponCode === 'string'
      ? initial.appliedCouponCode
      : null
  );
  const [addresses, setAddresses] = useState(() =>
    Array.isArray(initial?.addresses) && initial.addresses.length > 0
      ? initial.addresses
      : DEFAULT_ADDRESSES
  );
  const [selectedAddressId, setSelectedAddressId] = useState(() =>
    typeof initial?.selectedAddressId === 'string'
      ? initial.selectedAddressId
      : DEFAULT_ADDRESSES[0].id
  );
  const [lastPaymentMethod, setLastPaymentMethod] = useState(() =>
    typeof initial?.lastPaymentMethod === 'string'
      ? initial.lastPaymentMethod
      : 'upi'
  );
  const [lastOrder, setLastOrder] = useState(() => initial?.lastOrder ?? null);

  // Ephemeral UI feedback (toast + undo buffer)
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const undoBufferRef = useRef(null);

  const showToast = useCallback((message, options = {}) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({
      id: Date.now(),
      message,
      actionLabel: options.actionLabel || null,
      onAction: options.onAction || null,
    });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
      undoBufferRef.current = null;
    }, options.duration ?? 3500);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(null);
    undoBufferRef.current = null;
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Persist core state on every change
  useEffect(() => {
    try {
      const payload = {
        cartItems,
        appliedCouponCode,
        addresses,
        selectedAddressId,
        lastPaymentMethod,
        lastOrder,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors in private browsing
    }
  }, [
    cartItems,
    appliedCouponCode,
    addresses,
    selectedAddressId,
    lastPaymentMethod,
    lastOrder,
  ]);

  const appliedCouponObj = useMemo(() => {
    if (!appliedCouponCode) return null;
    return COUPONS.find((c) => c.code === appliedCouponCode) || null;
  }, [appliedCouponCode]);

  const totals = useMemo(
    () => calculateTotals(cartItems, appliedCouponObj),
    [cartItems, appliedCouponObj]
  );

  const couponStatus = useMemo(() => {
    if (!appliedCouponObj) return null;
    return getCouponStatus(appliedCouponObj, totals.subtotal);
  }, [appliedCouponObj, totals.subtotal]);

  const selectedAddress = useMemo(() => {
    return (
      addresses.find((a) => a.id === selectedAddressId) || addresses[0] || null
    );
  }, [addresses, selectedAddressId]);

  const addToCart = useCallback(
    (product, variant) => {
      const chosenVariant = variant || product.variants[0];
      const lineId = `${product.id}__${chosenVariant}`;

      setCartItems((prev) => {
        const idx = prev.findIndex((item) => item.lineId === lineId);
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = {
            ...updated[idx],
            qty: Math.min(MAX_QTY_PER_ITEM, updated[idx].qty + 1),
          };
          return updated;
        }
        return [
          ...prev,
          {
            lineId,
            productId: product.id,
            brand: product.brand,
            name: product.name,
            category: product.category,
            price: product.price,
            mrp: product.mrp,
            variantLabel: product.variantLabel,
            variant: chosenVariant,
            variants: product.variants,
            image: product.image,
            accentBg: product.accentBg,
            code: product.code,
            qty: 1,
          },
        ];
      });

      showToast(`Added ${product.name} (${chosenVariant}) to bag`);
    },
    [showToast]
  );

  const undoRemove = useCallback(() => {
    const entry = undoBufferRef.current;
    if (!entry) return;
    undoBufferRef.current = null;
    setCartItems((prev) => {
      const exists = prev.some((i) => i.lineId === entry.item.lineId);
      if (exists) return prev;
      const next = [...prev];
      const insertAt = Math.min(entry.index, next.length);
      next.splice(insertAt, 0, entry.item);
      return next;
    });
    dismissToast();
  }, [dismissToast]);

  const removeItem = useCallback(
    (lineId) => {
      setCartItems((prev) => {
        const index = prev.findIndex((i) => i.lineId === lineId);
        if (index === -1) return prev;
        const removed = prev[index];
        undoBufferRef.current = { item: removed, index };
        // Trigger toast outside reducer via microtask
        queueMicrotask(() => {
          showToast(`Removed ${removed.name}`, {
            actionLabel: 'Undo',
            onAction: undoRemove,
            duration: 5000,
          });
        });
        return prev.filter((i) => i.lineId !== lineId);
      });
    },
    [showToast, undoRemove]
  );

  const updateQty = useCallback(
    (lineId, nextQty) => {
      if (nextQty <= 0) {
        removeItem(lineId);
        return;
      }
      const clamped = Math.min(MAX_QTY_PER_ITEM, nextQty);
      setCartItems((prev) =>
        prev.map((item) =>
          item.lineId === lineId ? { ...item, qty: clamped } : item
        )
      );
    },
    [removeItem]
  );

  const changeVariant = useCallback(
    (lineId, newVariant) => {
      setCartItems((prev) => {
        const idx = prev.findIndex((item) => item.lineId === lineId);
        if (idx === -1) return prev;
        const current = prev[idx];
        if (current.variant === newVariant) return prev;

        const targetLineId = `${current.productId}__${newVariant}`;
        const existingTargetIdx = prev.findIndex(
          (item) => item.lineId === targetLineId
        );

        if (existingTargetIdx >= 0) {
          // Merge quantities if the chosen variant is already in the bag
          return prev
            .map((item, i) =>
              i === existingTargetIdx
                ? {
                    ...item,
                    qty: Math.min(MAX_QTY_PER_ITEM, item.qty + current.qty),
                  }
                : item
            )
            .filter((_, i) => i !== idx);
        }

        const next = [...prev];
        next[idx] = {
          ...current,
          lineId: targetLineId,
          variant: newVariant,
        };
        return next;
      });
      showToast(`Updated variant to ${newVariant}`);
    },
    [showToast]
  );

  const applyCoupon = useCallback(
    (rawCode) => {
      const code = (rawCode || '').trim().toUpperCase();
      if (!code) {
        return { ok: false, error: 'Enter a coupon code.' };
      }
      const found = COUPONS.find((c) => c.code === code);
      if (!found) {
        return {
          ok: false,
          error: `"${code}" is not a valid coupon code.`,
        };
      }
      const status = getCouponStatus(found, totals.subtotal);
      if (!status.eligible) {
        return { ok: false, error: status.reason };
      }
      setAppliedCouponCode(found.code);
      showToast(`Coupon ${found.code} applied`);
      return { ok: true, coupon: found, discount: status.discount };
    },
    [totals.subtotal, showToast]
  );

  const removeCoupon = useCallback(() => {
    setAppliedCouponCode(null);
    showToast('Coupon removed');
  }, [showToast]);

  const addAddress = useCallback(
    (newAddr) => {
      const created = {
        ...newAddr,
        id: `addr-${Date.now()}`,
        label: (newAddr.label || 'Other').trim(),
      };
      setAddresses((prev) => [created, ...prev]);
      setSelectedAddressId(created.id);
      showToast(`Saved ${created.label} address`);
      return created;
    },
    [showToast]
  );

  const placeOrder = useCallback(
    ({ paymentMethod, paymentDetail, address }) => {
      const now = new Date();
      const eta = new Date(now.getTime() + 4 * 24 * 60 * 60 * 1000);
      const randomPart = Math.floor(100000 + Math.random() * 900000);

      const order = {
        orderId: `TRD-${now.getFullYear()}-${randomPart}`,
        placedAt: now.toISOString(),
        estimatedDelivery: eta.toISOString(),
        paymentMethod,
        paymentDetail,
        address: address || selectedAddress,
        items: cartItems.map((item) => ({ ...item })),
        totals: { ...totals },
      };

      setLastPaymentMethod(paymentMethod);
      setLastOrder(order);
      return order;
    },
    [cartItems, selectedAddress, totals]
  );

  const finishOrderAndClearBag = useCallback(() => {
    setCartItems([]);
    setAppliedCouponCode(null);
    setLastOrder(null);
  }, []);

  const value = useMemo(
    () => ({
      cartItems,
      appliedCouponCode,
      appliedCouponObj,
      couponStatus,
      totals,
      addresses,
      selectedAddressId,
      selectedAddress,
      lastPaymentMethod,
      lastOrder,
      toast,
      MAX_QTY_PER_ITEM,
      addToCart,
      updateQty,
      changeVariant,
      removeItem,
      applyCoupon,
      removeCoupon,
      addAddress,
      selectAddress: setSelectedAddressId,
      setLastPaymentMethod,
      placeOrder,
      finishOrderAndClearBag,
      dismissToast,
      showToast,
    }),
    [
      cartItems,
      appliedCouponCode,
      appliedCouponObj,
      couponStatus,
      totals,
      addresses,
      selectedAddressId,
      selectedAddress,
      lastPaymentMethod,
      lastOrder,
      toast,
      addToCart,
      updateQty,
      changeVariant,
      removeItem,
      applyCoupon,
      removeCoupon,
      addAddress,
      placeOrder,
      finishOrderAndClearBag,
      dismissToast,
      showToast,
    ]
  );

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}