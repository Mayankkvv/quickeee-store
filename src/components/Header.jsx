import { Link, useLocation } from 'react-router';
import { ChevronRight, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';

const FLOW_STEPS = [
  { path: '/', num: '01', label: 'Shop' },
  { path: '/bag', num: '02', label: 'Bag' },
  { path: '/coupons', num: '03', label: 'Coupons' },
  { path: '/checkout', num: '04', label: 'Checkout' },
  { path: '/success', num: '05', label: 'Done' },
];

export default function Header() {
  const { pathname } = useLocation();
  const { totals } = useStore();

  const currentIdx = Math.max(
    0,
    FLOW_STEPS.findIndex((s) => s.path === pathname)
  );

  return (
    <header className="sticky top-0 z-40 bg-paper/95 backdrop-blur-sm border-b-2 border-line">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link
          to="/"
          className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink shrink-0"
          aria-label="TREAD Home"
        >
          TREAD<span className="text-accent">.</span>
        </Link>

        {/* Desktop 5-screen progress indicator */}
        <nav
          aria-label="Shopping steps"
          className="hidden lg:flex items-center gap-1.5 text-xs font-mono"
        >
          {FLOW_STEPS.map((step, idx) => {
            const isActive = step.path === pathname;
            const isPast = idx < currentIdx;
            const isReachable =
              step.path === '/' ||
              step.path === '/bag' ||
              step.path === '/coupons' ||
              (step.path === '/checkout' && totals.totalItems > 0);

            const content = (
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 border transition-colors ${
                  isActive
                    ? 'bg-ink text-paper border-ink font-bold'
                    : isPast
                    ? 'border-line/40 text-ink bg-surface'
                    : 'border-transparent text-muted'
                }`}
              >
                <span className={isActive ? 'text-accent' : ''}>{step.num}</span>
                <span>{step.label}</span>
              </span>
            );

            return (
              <div key={step.path} className="flex items-center gap-1.5">
                {isReachable && !isActive ? (
                  <Link
                    to={step.path}
                    className="hover:opacity-80 transition-opacity"
                  >
                    {content}
                  </Link>
                ) : (
                  <span aria-current={isActive ? 'step' : undefined}>
                    {content}
                  </span>
                )}
                {idx < FLOW_STEPS.length - 1 && (
                  <ChevronRight className="w-3.5 h-3.5 text-muted/60" aria-hidden="true" />
                )}
              </div>
            );
          })}
        </nav>

        <Link
          to="/bag"
          aria-label={`Open bag with ${totals.totalItems} ${
            totals.totalItems === 1 ? 'item' : 'items'
          }`}
          className="relative inline-flex items-center gap-2 border-2 border-line bg-surface px-3.5 py-2 font-mono text-xs font-bold uppercase tracking-wider shadow-[3px_3px_0px_#111111] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_#111111] transition-all min-h-[40px]"
        >
          <ShoppingBag className="w-4 h-4" aria-hidden="true" />
          <span className="hidden sm:inline">Bag</span>
          <span
            data-testid="bag-count"
            className={`inline-flex items-center justify-center min-w-[22px] h-[22px] px-1 text-[11px] font-bold tabular-nums ${
              totals.totalItems > 0
                ? 'bg-accent text-white'
                : 'bg-paper text-ink border border-line/30'
            }`}
          >
            {totals.totalItems}
          </span>
        </Link>
      </div>
    </header>
  );
}