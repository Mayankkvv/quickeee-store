import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router';
import { ShoppingBag } from 'lucide-react';
import { StoreProvider, useStore } from './context/StoreContext.jsx';
import Layout from './components/Layout.jsx';
import ProductMedia from './components/ProductMedia.jsx';
import PriceBreakdown from './components/PriceBreakdown.jsx';
import EmptyState from './components/EmptyState.jsx';
import { PRODUCTS } from './data/products.js';

function ShellSmokeTest() {
  const { addToCart, totals, removeItem, cartItems } = useStore();
  const sampleImg = PRODUCTS[0];
  const samplePoster = PRODUCTS[7];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="border-2 border-line bg-surface p-6 shadow-[6px_6px_0px_#111111] space-y-4">
        <span className="inline-block bg-accent text-white font-mono text-xs font-bold px-2.5 py-1 uppercase">
          Step 3 Shell Test
        </span>
        <div className="grid grid-cols-2 gap-4">
          <ProductMedia product={sampleImg} className="aspect-square border-2 border-line" />
          <ProductMedia product={samplePoster} className="aspect-square border-2 border-line" />
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => addToCart(sampleImg, 'UK 9')}
            className="bg-ink text-paper px-4 py-2 font-mono text-xs font-bold uppercase cursor-pointer"
          >
            Add {sampleImg.name}
          </button>
          <button
            type="button"
            onClick={() => addToCart(PRODUCTS[4], 'Natural Ecru')}
            className="border-2 border-line bg-paper px-4 py-2 font-mono text-xs font-bold uppercase cursor-pointer"
          >
            Add Tote (₹799)
          </button>
          {cartItems[0] && (
            <button
              type="button"
              onClick={() => removeItem(cartItems[0].lineId)}
              className="border-2 border-red-600 text-red-700 px-4 py-2 font-mono text-xs font-bold uppercase cursor-pointer"
            >
              Test Undo Remove
            </button>
          )}
        </div>
      </div>

      <div className="border-2 border-line bg-surface p-6 shadow-[6px_6px_0px_#111111]">
        {totals.totalItems === 0 ? (
          <EmptyState
            icon={ShoppingBag}
            title="Bag is empty"
            description="Click an Add button on the left to verify live totals, delivery progress, and localStorage persistence."
          />
        ) : (
          <PriceBreakdown totals={totals} />
        )}
      </div>
    </div>
  );
}

function Placeholder({ title }) {
  return (
    <EmptyState
      icon={ShoppingBag}
      title={`${title} screen coming next`}
      description="Shared layout, step indicator, and persistent footer are wired up."
      action={
        <Link
          to="/"
          className="bg-ink text-paper px-4 py-2 font-mono text-xs font-bold uppercase"
        >
          Back to Listing
        </Link>
      }
    />
  );
}

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<ShellSmokeTest />} />
            <Route path="/bag" element={<Placeholder title="Bag" />} />
            <Route path="/coupons" element={<Placeholder title="Coupons" />} />
            <Route path="/checkout" element={<Placeholder title="Checkout" />} />
            <Route path="/success" element={<Placeholder title="Success" />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </StoreProvider>
  );
}