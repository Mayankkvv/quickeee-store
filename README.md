# TREAD. — 5-Screen E-Commerce Shopping Flow

![React](https://img.shields.io/badge/React-111111?style=flat-square&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-111111?style=flat-square&logo=vite&logoColor=646CFF)
![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-111111?style=flat-square&logo=tailwindcss&logoColor=38BDF8)
![React Router v7](https://img.shields.io/badge/React_Router-v7-111111?style=flat-square&logo=reactrouter&logoColor=CA4245)

A responsive, zero-backend **5-screen shopping flow** for an urban footwear and everyday-carry storefront, built for the **Quickeee Software Development Intern Engineering Assignment**. Designed to run smoothly from **360px mobile** to **1440px desktop** with Indian currency formatting (`₹1,299`, `₹12,499`), client-side persistence, and strict validation across every step.

**Links:**
 Live Demo : https://quickeee-store-7q4d.vercel.app/ 
 · [GitHub Repository](https://github.com/Mayankkvv/quickeee-store) 
 · [Thought Process](./THOUGHT_PROCESS.md)

---

## Features — All 5 Screens

| Step | Screen | Route | Highlights |
| :--- | :--- | :--- | :--- |
| **01** | **Product Listing** | `/` | 12 products (Sneakers, Carry, Accessories) with MRP struck through & discount %, live search, category pills, price-range filter, sorting (price low→high, high→low, highest discount), inline variant selectors, persistent **"Added to bag"** state with repeat-add/decrement controls, skeleton loading state, and empty-filter recovery. |
| **02** | **Bag** | `/bag` | Editable variants (automatically merges duplicate lines), quantity stepper (max 10 per line), remove with **Undo** toast, dynamic free-delivery progress bar, full INR price breakdown, coupon status/warning card, **"You're saving"** highlight, mobile sticky summary bar, and empty-bag recovery. |
| **03** | **Coupons** | `/coupons` | 6 coupons (flat, percentage with max cap, and 1 expired code) split into **Available** and **Unavailable** with exact unlock/expiry reasons, **Best offer** highlight, copy-code button, expandable terms, one-coupon-at-a-time enforcement, and manual code entry with validation. |
| **04** | **Checkout & Payment** | `/checkout` | Saved address book (switch or add new with field validation), sticky order summary (side panel on desktop, sticky bar on mobile), **UPI** (GPay, PhonePe, Paytm + format validation), **Card** (4-digit grouping, `MM/YY`, CVV, name + Visa/Mastercard/RuPay detection), **Net Banking** (popular quick picks + full dropdown), **Cash on Delivery** (under `₹5,000` only), gated Pay button, and double-tap-safe mock processing. |
| **05** | **Payment Success** | `/success` | Animated confirmation badge, Order ID with copy button, amount paid, payment method, IST timestamp, estimated delivery date (+4 days), delivery address, items summary, `.txt` receipt download/share, and **Continue shopping** bag reset. |

---

## Business Rules & Edge Cases

* **Currency Formatting:** Every price uses `Intl.NumberFormat('en-IN')` with whole-rupee formatting (`₹1,299`, `₹12,499`).
* **Delivery Fee:** Free strictly **above `₹999`**; otherwise `₹49` with a live *"Add ₹X more for free delivery"* indicator.
* **Single Coupon Rule:** One active coupon per order. If reducing bag quantity pushes the subtotal below the applied coupon's minimum, the discount zeroes out and `/bag` displays a warning prompt instead of silently keeping an invalid discount.
* **Cash on Delivery Limit:** Enabled strictly for payable amounts **under `₹5,000`**. Automatically disables and falls back to UPI if the bag total rises to `₹5,000` or higher.
* **Card Privacy & Detection:** RuPay BIN prefixes (`60`, `65`, `81`, `82`, `508`, `353`, `356`) are checked before Visa and Mastercard patterns. Raw card numbers, expiry dates, and CVV stay solely in component memory and are never saved to `localStorage`.
* **Double-Tap Safety & Persistence:** Checkout locks submission with both a `useRef` guard and disabled button state during the 1.5s mock processing window. Bag items, applied coupon, addresses, last payment method, and the latest order persist across refreshes via `localStorage` (`tread_store_v1`).
* **Fallback-Safe Media & Accessibility:** Product images fall back cleanly to a typographic studio card if loading fails. Controls include semantic labels, visible keyboard focus rings, `aria-live` status updates, and comfortable mobile tap targets.

---

## Reviewer Test Data

### Coupons

| Code | Offer | Min Order | Expiry | Notes |
| :--- | :--- | ---: | :--- | :--- |
| `LIGHT10` | 10% off up to ₹150 | ₹499 | 31 Dec 2026 | Percentage + cap |
| `TREAD200` | Flat ₹200 off | ₹999 | 31 Jan 2027 | Flat discount |
| `FIRST15` | 15% off up to ₹300 | ₹1,499 | 28 Feb 2027 | Percentage + cap |
| `DROP500` | Flat ₹500 off | ₹3,999 | 15 Jan 2027 | Flat discount |
| `STREET20` | 20% off up to ₹800 | ₹5,499 | 31 Mar 2027 | Percentage + cap |
| `ARCHIVE100` | Flat ₹100 off | ₹500 | 1 Dec 2026 | **Expired** (tests error handling) |

### Mock Payments

* **UPI:** Click **Use demo ID** for a passing ID, or **Test `fail@upi`** to trigger a simulated bank decline with retry.
* **Test Cards** _(do not enter real card details)_ — use any future expiry (e.g., `08/29`) and any 3-digit CVV:
  * **Visa:** `4111 1111 1111 1111`
  * **Mastercard:** `5200 8282 8282 8210`
  * **RuPay:** `6070 1234 5678 9012`

---

## Tech Stack

| Layer | Choice | Purpose |
| :--- | :--- | :--- |
| **Framework** | React + Vite | Fast dev server and lean production bundle |
| **Styling** | Tailwind CSS v4 (`@tailwindcss/vite`) | Custom `@theme` design tokens and responsive layout |
| **Routing** | React Router v7 (`react-router`) | Clean 5-screen navigation with SPA fallback (`vercel.json`) |
| **Icons** | `lucide-react` | Crisp, consistent outline iconography |
| **State & Storage** | React Context + `localStorage` | Single source of truth synced across screens and reloads |
| **Hosting** | Vercel | Static SPA deployment with rewrite config |

---

## Project Structure

```text
quickeee-store/
├── public/
│   └── images/              # Local product photography
├── src/
│   ├── data/
│   │   ├── products.js      # 12 catalog items & categories
│   │   ├── coupons.js       # 6 coupon definitions & terms
│   │   └── banks.js         # UPI apps, Indian banks & default addresses
│   ├── context/
│   │   └── StoreContext.jsx # Cart, coupon, address, order & toast state
│   ├── utils/
│   │   ├── currency.js      # en-IN INR formatter, expiry & discount %
│   │   ├── pricing.js       # Totals, free delivery, coupon & COD math
│   │   ├── validators.js    # UPI, card network/expiry/CVV & address checks
│   │   └── receipt.js       # Timestamp formatting & .txt receipt download
│   ├── components/
│   │   ├── Header.jsx       # Sticky header, 5-step tracker & live bag badge
│   │   ├── Footer.jsx       # Persistent footer across all screens
│   │   ├── Layout.jsx       # Page shell & Undo toast container
│   │   ├── ProductCard.jsx  # Variant picker & persistent add/repeat controls
│   │   ├── ProductMedia.jsx # Product image with typographic fallback
│   │   ├── ProductSkeleton.jsx
│   │   ├── BagItem.jsx      # Editable variant, qty stepper & remove action
│   │   ├── CouponCard.jsx   # Copy code, status badges & expandable terms
│   │   ├── AddressSection.jsx
│   │   ├── PaymentMethods.jsx
│   │   ├── PriceBreakdown.jsx
│   │   └── EmptyState.jsx
│   ├── pages/
│   │   ├── Listing.jsx      # Screen 01
│   │   ├── Bag.jsx          # Screen 02
│   │   ├── Coupons.jsx      # Screen 03
│   │   ├── Checkout.jsx     # Screen 04
│   │   └── Success.jsx      # Screen 05
│   ├── App.jsx              # Route definitions
│   ├── index.css            # Tailwind v4 & @theme tokens
│   └── main.jsx
├── index.html
├── THOUGHT_PROCESS.md       # Design direction, trade-offs & next steps
├── vercel.json              # SPA rewrite rule for deep-link refreshes
└── vite.config.js
```

---

## Local Setup

**Prerequisites:** Node.js **20.19+** (or **22.12+**)

```bash
git clone [https://github.com/Mayankkvv/quickeee-store.git](https://github.com/Mayankkvv/quickeee-store.git)
cd quickeee-store
npm install
npm run dev
```

Open the local URL printed by Vite (default: `http://localhost:5173`).

### Production Build & Preview

```bash
npm run build
npm run preview
```

---

## Disclaimer

All products, inventory, addresses, and payment transactions in this application are mocked for evaluation purposes. No real payment gateway is connected and no card data is collected or stored.

---

Made with ❤️ by **Mayank Kumar** ([@Mayankkvv](https://github.com/Mayankkvv))