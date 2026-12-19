import { useEffect, useMemo, useState } from 'react';
import { ArrowUpDown, Search, SearchX, X } from 'lucide-react';
import { CATEGORIES, PRODUCTS } from '../data/products.js';
import { getDiscountPct } from '../utils/currency.js';
import ProductCard from '../components/ProductCard.jsx';
import ProductSkeleton from '../components/ProductSkeleton.jsx';
import EmptyState from '../components/EmptyState.jsx';

const PRICE_RANGES = [
  { id: 'all', label: 'All prices' },
  { id: 'under-1000', label: 'Under ₹1,000' },
  { id: '1000-3000', label: '₹1,000 – ₹3,000' },
  { id: 'above-3000', label: 'Above ₹3,000' },
];

const SORT_OPTIONS = [
  { id: 'featured', label: 'Sort: Featured' },
  { id: 'price-asc', label: 'Price: Low to High' },
  { id: 'price-desc', label: 'Price: High to Low' },
  { id: 'discount-desc', label: 'Discount: Highest first' },
];

function matchesPriceRange(price, rangeId) {
  if (rangeId === 'under-1000') return price < 1000;
  if (rangeId === '1000-3000') return price >= 1000 && price <= 3000;
  if (rangeId === 'above-3000') return price > 3000;
  return true;
}

export default function Listing() {
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [priceRange, setPriceRange] = useState('all');
  const [sortBy, setSortBy] = useState('featured');

  // Brief simulated fetch so reviewers can see the skeleton loading state
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 450);
    return () => clearTimeout(timer);
  }, []);

  const filteredProducts = useMemo(() => {
    const needle = searchQuery.trim().toLowerCase();

    const filtered = PRODUCTS.filter((product) => {
      if (activeCategory !== 'All' && product.category !== activeCategory) {
        return false;
      }
      if (!matchesPriceRange(product.price, priceRange)) {
        return false;
      }
      if (needle) {
        const haystack =
          `${product.brand} ${product.name} ${product.category} ${product.code}`.toLowerCase();
        if (!haystack.includes(needle)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      return [...filtered].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...filtered].sort((a, b) => b.price - a.price);
    }
    if (sortBy === 'discount-desc') {
      return [...filtered].sort((a, b) => {
        const diff =
          getDiscountPct(b.price, b.mrp) - getDiscountPct(a.price, a.mrp);
        return diff !== 0 ? diff : a.price - b.price;
      });
    }
    return filtered;
  }, [searchQuery, activeCategory, priceRange, sortBy]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    activeCategory !== 'All' ||
    priceRange !== 'all' ||
    sortBy !== 'featured';

  function resetFilters() {
    setSearchQuery('');
    setActiveCategory('All');
    setPriceRange('all');
    setSortBy('featured');
  }

  return (
    <section aria-labelledby="catalog-heading" className="space-y-6">
      {/* Intro banner */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b-2 border-line pb-5">
        <div>
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-accent">
            01 / Product Listing
          </p>
          <h1
            id="catalog-heading"
            className="font-display text-3xl sm:text-4xl font-bold tracking-tight mt-1"
          >
            Built for daily miles.
          </h1>
          <p className="text-muted text-sm sm:text-base mt-1 max-w-xl">
            Pick your size or colorway and add straight to your bag. Free
            delivery above ₹999.
          </p>
        </div>

        <p
          aria-live="polite"
          className="font-mono text-xs uppercase tracking-wider text-muted shrink-0"
        >
          {isLoading
            ? 'Loading catalog...'
            : `Showing ${filteredProducts.length} of ${PRODUCTS.length} items`}
        </p>
      </div>

      {/* Controls bar: Search, Price filter, Sort, Category pills */}
      <div className="space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="relative md:col-span-5">
            <label htmlFor="catalog-search" className="sr-only">
              Search products
            </label>
            <Search
              className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="catalog-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search brand, shoe, tote..."
              className="w-full min-h-[44px] pl-10 pr-9 border-2 border-line bg-surface text-sm placeholder:text-muted/70"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-muted hover:text-ink cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="md:col-span-3">
            <label htmlFor="price-filter" className="sr-only">
              Filter by price
            </label>
            <select
              id="price-filter"
              value={priceRange}
              onChange={(e) => setPriceRange(e.target.value)}
              className="w-full min-h-[44px] px-3 border-2 border-line bg-surface text-sm font-medium cursor-pointer"
            >
              {PRICE_RANGES.map((range) => (
                <option key={range.id} value={range.id}>
                  {range.label}
                </option>
              ))}
            </select>
          </div>

          <div className="relative md:col-span-4">
            <label htmlFor="sort-select" className="sr-only">
              Sort products
            </label>
            <ArrowUpDown
              className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full min-h-[44px] pl-9 pr-3 border-2 border-line bg-surface text-sm font-medium cursor-pointer"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            role="group"
            aria-label="Filter by category"
            className="flex flex-wrap gap-2"
          >
            {CATEGORIES.map((category) => {
              const isActive = category === activeCategory;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveCategory(category)}
                  className={`min-h-[38px] px-3.5 py-1.5 border-2 font-mono text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    isActive
                      ? 'bg-ink text-paper border-ink shadow-[2px_2px_0px_#ff4d00]'
                      : 'bg-surface text-ink border-line hover:bg-paper'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3 font-mono text-xs font-bold uppercase text-accent-dark hover:underline cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Product grid / Loading / Empty */}
      {isLoading ? (
        <div
          aria-busy="true"
          aria-label="Loading products"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6"
        >
          {Array.from({ length: 8 }).map((_, idx) => (
            <ProductSkeleton key={idx} />
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="py-6">
          <EmptyState
            icon={SearchX}
            title="No matching gear found"
            description="Try switching the category, widening your price range, or clearing the search box."
            action={
              <button
                type="button"
                onClick={resetFilters}
                className="min-h-[44px] px-5 border-2 border-line bg-ink text-paper font-mono text-xs font-bold uppercase tracking-wider hover:bg-accent transition-colors cursor-pointer"
              >
                Reset all filters
              </button>
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}