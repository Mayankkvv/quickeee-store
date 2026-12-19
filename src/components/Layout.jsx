import { RotateCcw, X } from 'lucide-react';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import { useStore } from '../context/StoreContext.jsx';

export default function Layout({ children }) {
  const { toast, dismissToast } = useStore();

  return (
    <div className="min-h-screen flex flex-col bg-paper text-ink">
      <Header />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {children}
      </main>

      <Footer />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 sm:bottom-6 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-md border-2 border-line bg-ink text-paper px-4 py-3 shadow-[4px_4px_0px_#ff4d00] flex items-center justify-between gap-3"
        >
          <span className="text-xs sm:text-sm font-medium">{toast.message}</span>
          <div className="flex items-center gap-2 shrink-0">
            {toast.actionLabel && toast.onAction && (
              <button
                type="button"
                onClick={toast.onAction}
                className="inline-flex items-center gap-1 bg-accent text-white font-mono text-xs font-bold uppercase px-2.5 py-1 hover:bg-accent-dark cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                {toast.actionLabel}
              </button>
            )}
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Dismiss notification"
              className="text-paper/70 hover:text-white p-1 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}