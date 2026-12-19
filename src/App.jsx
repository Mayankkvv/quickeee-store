import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router';
import { ShoppingBag } from 'lucide-react';
import { StoreProvider } from './context/StoreContext.jsx';
import Layout from './components/Layout.jsx';
import EmptyState from './components/EmptyState.jsx';
import Listing from './pages/Listing.jsx';
import Bag from './pages/Bag.jsx';
import Coupons from './pages/Coupons.jsx';
import Checkout from './pages/Checkout.jsx';

function Placeholder({ title }) {
  return (
    <EmptyState
      icon={ShoppingBag}
      title={`${title} screen coming next`}
      description="Screens 01 to 04 are live. Proceed to the final step to build the order confirmation screen."
      action={
        <Link
          to="/checkout"
          className="inline-flex items-center min-h-[44px] px-5 border-2 border-line bg-ink text-paper font-mono text-xs font-bold uppercase tracking-wider"
        >
          Back to Checkout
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
            <Route path="/" element={<Listing />} />
            <Route path="/bag" element={<Bag />} />
            <Route path="/coupons" element={<Coupons />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/success" element={<Placeholder title="Success" />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </StoreProvider>
  );
}