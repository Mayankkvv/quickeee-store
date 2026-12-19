import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { StoreProvider } from './context/StoreContext.jsx';
import Layout from './components/Layout.jsx';
import Listing from './pages/Listing.jsx';
import Bag from './pages/Bag.jsx';
import Coupons from './pages/Coupons.jsx';
import Checkout from './pages/Checkout.jsx';
import Success from './pages/Success.jsx';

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
            <Route path="/success" element={<Success />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </StoreProvider>
  );
}