# Thought Process — TREAD.

## 1. Design Direction
Instead of a generic SaaS template or rounded soft-shadow storefront, **TREAD.** uses an editorial neo-brutalist look inspired by print lookbooks and sneaker spec sheets:
- **Palette:** Warm paper canvas (`#f5f2eb`), crisp ink borders (`#1c1b18`), high-contrast white cards, and signal orange (`#ff4d00`) reserved strictly for progress markers, badges, and key accents. Green (`#146c35`) is used only for savings and valid states.
- **Typography:** `Space Grotesk` for display headings, `Inter` for body copy, and `JetBrains Mono` with `tabular-nums` for prices, coupon codes, order IDs, and quantity counters so numeric columns never jitter when quantities change.
- **Motion & feedback:** Lightweight CSS motion (card hover offset, skeleton pulse loaders, and a single `pop-in` animation on the order confirmation badge) plus live toast feedback with an **Undo** action after removing items.

## 2. Key Architecture & Engineering Decisions
- **Pure calculation layer (`src/utils/pricing.js`, `currency.js`, `validators.js`, `receipt.js`):** All INR formatting (`Intl.NumberFormat('en-IN')`), free-delivery math (strictly `> ₹999`, else `₹49`), coupon eligibility/capping, COD eligibility (strictly `< ₹5,000`), and payment validation live outside React components. Every screen reads the same derived `totals` object from `StoreContext`, so prices can never drift out of sync.
- **Derived card state instead of timers:** Product cards derive their `"Added to bag"` status, per-variant indicator dots, and inline `− / qty / + Add more` controls directly from `cartItems`. Removing an item on `/bag` or refreshing the page immediately keeps `/listing` accurate.
- **Edge-case handling:**
  - Changing a bag item's variant to a variant already in the bag merges both lines cleanly (clamped to max 10 per line).
  - Dropping bag subtotal below an applied coupon's minimum keeps a visible warning in `/bag` and zeroes out the discount instead of silently keeping an invalid discount.
  - RuPay BIN prefixes (`60`, `65`, `81`, `82`, `508`, `353`, `356`) are checked before Visa/Mastercard patterns for clean network detection.
  - Submitting checkout uses both a `useRef` lock (`submittingRef`) and disabled button state to prevent accidental double taps during the 1.5s processing window.
  - Card numbers, expiry, and CVV stay strictly inside local component state and are never written to `localStorage`.
- **Fallback-safe product media:** `ProductMedia` falls back to a styled typographic poster if a remote image fails to load, preventing broken image icons.
- **Simulated failure path:** Entering `fail@upi` on checkout triggers a declined-payment alert while keeping the bag intact so reviewers can test retry and method switching.

## 3. Trade-offs
- **Client-side mock data & persistence:** Products, coupons, and payments live in static JSON/JS modules and `localStorage` (`tread_store_v1`). This keeps setup zero-config and refresh-safe, though in production pricing, coupon usage limits, and payment verification would move server-side.
- **`.txt` receipt download instead of PDF:** Zero extra bundle weight and instant client-side download/share support; a styled print/PDF receipt would be nicer visually.
- **Single-page inline variants:** Picking sizes/colorways right on the card reduces taps compared to opening a drawer, at the cost of slightly taller product cards.
- **Simulated 450ms listing skeleton:** Demonstrates the loading state cleanly for reviewers without requiring a network call.

## 4. What I'd Improve With More Time
- Add **Vitest** unit tests covering `pricing.js` boundary values (`₹999` vs `₹1,000`, `₹4,999` vs `₹5,000`, expired coupons, percentage caps) and `validators.js`.
- Sync listing **search, sort, category, and price filters** to URL query params so filtered views are shareable and survive refreshes.
- Add a **wishlist**, **delivery slot picker**, and **masked saved cards** (token-only metadata) on checkout.
- Add **printable/PDF receipts** via a dedicated `@media print` stylesheet and route-level **code splitting** (`React.lazy`).
- Perform a full **NVDA/VoiceOver screen-reader audit** across modals, toasts, and checkout form errors.