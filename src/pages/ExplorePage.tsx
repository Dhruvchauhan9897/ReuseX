import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { MARKETPLACE_CATEGORIES, PRODUCT_CONDITIONS, WORKING_STATUSES } from '../data/categories';
import { ProductCard } from '../components/ProductCard';

export const ExplorePage: React.FC = () => {
  const { products, loading } = useCatalog();
  const [searchParams] = useSearchParams();

  const [queryText, setQueryText] = useState(searchParams.get('q') || '');
  const [categoryId, setCategoryId] = useState(searchParams.get('category') || 'all');
  const [condition, setCondition] = useState('all');
  const [workingStatus, setWorkingStatus] = useState('all');
  const [locationFilter, setLocationFilter] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'price_asc' | 'price_desc' | 'popular' | 'deals'>('newest');
  const [page, setPage] = useState(1);
  const perPage = 9;

  const filtered = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    const loc = locationFilter.trim().toLowerCase();
    const maxP = maxPrice ? Number(maxPrice) : Infinity;

    const result = products.filter((p) => {
      if (p.status !== 'active') return false;
      if (categoryId !== 'all' && p.categoryId !== categoryId) return false;
      if (condition !== 'all' && p.condition !== condition) return false;
      if (workingStatus !== 'all' && p.workingStatus !== workingStatus) return false;
      if (loc && !p.location.toLowerCase().includes(loc)) return false;
      if (p.sellingPrice > maxP) return false;
      if (q) {
        const hay = `${p.title} ${p.brand} ${p.model} ${p.productId} ${p.location} ${p.subcategory}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...result].sort((a, b) => {
      if (sortBy === 'price_asc') return a.sellingPrice - b.sellingPrice;
      if (sortBy === 'price_desc') return b.sellingPrice - a.sellingPrice;
      if (sortBy === 'popular') return (b.viewsCount || 0) - (a.viewsCount || 0);
      if (sortBy === 'deals') return (b.dealScore || 0) - (a.dealScore || 0);
      return 0;
    });
  }, [products, queryText, categoryId, condition, workingStatus, locationFilter, maxPrice, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#1A1D1B]">Explore Marketplace</h1>
          <p className="text-sm text-[#5C635E] mt-1">
            Search verified reusable, repaired, and refurbished products by Permanent ID, brand, model, or city.
          </p>
        </div>
        <p className="font-mono text-xs text-[#5C635E] tabular-nums">
          {filtered.length} active {filtered.length === 1 ? 'listing' : 'listings'}
        </p>
      </div>

      {/* Search and Filter Bar */}
      <div className="bg-white border border-[#E4E2DC] rounded-xl p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-[#5C635E] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={queryText}
              onChange={(e) => { setQueryText(e.target.value); setPage(1); }}
              placeholder="Search name, brand, model, or RUX ID..."
              className="w-full pl-10 pr-4 py-2.5 text-sm border border-[#E4E2DC] rounded-lg bg-[#FAF9F6] focus:outline-none focus:border-[#14532D]"
            />
          </div>

          <div className="md:col-span-3">
            <input
              type="text"
              value={locationFilter}
              onChange={(e) => { setLocationFilter(e.target.value); setPage(1); }}
              placeholder="Filter by city (e.g. Pune)"
              className="w-full px-3.5 py-2.5 text-sm border border-[#E4E2DC] rounded-lg bg-[#FAF9F6] focus:outline-none focus:border-[#14532D]"
            />
          </div>

          <div className="md:col-span-2">
            <input
              type="number"
              min="0"
              value={maxPrice}
              onChange={(e) => { setMaxPrice(e.target.value); setPage(1); }}
              placeholder="Max Price (₹)"
              className="w-full px-3.5 py-2.5 text-sm border border-[#E4E2DC] rounded-lg bg-[#FAF9F6] focus:outline-none focus:border-[#14532D]"
            />
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Sort products"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="w-full px-3 py-2.5 text-sm border border-[#E4E2DC] rounded-lg bg-[#FAF9F6] focus:outline-none focus:border-[#14532D]"
            >
              <option value="newest">Newest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="popular">Most Popular</option>
              <option value="deals">Best Deals</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#F3F2EE]">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C635E]">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters:</span>
          </span>

          <select
            aria-label="Filter by category"
            value={categoryId}
            onChange={(e) => { setCategoryId(e.target.value); setPage(1); }}
            className="px-3 py-1.5 text-xs border border-[#E4E2DC] rounded-lg bg-white"
          >
            <option value="all">All 16 Categories</option>
            {MARKETPLACE_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>

          <select
            aria-label="Filter by condition"
            value={condition}
            onChange={(e) => { setCondition(e.target.value); setPage(1); }}
            className="px-3 py-1.5 text-xs border border-[#E4E2DC] rounded-lg bg-white"
          >
            <option value="all">Any Condition</option>
            {PRODUCT_CONDITIONS.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <select
            aria-label="Filter by working status"
            value={workingStatus}
            onChange={(e) => { setWorkingStatus(e.target.value); setPage(1); }}
            className="px-3 py-1.5 text-xs border border-[#E4E2DC] rounded-lg bg-white"
          >
            <option value="all">Any Working Status</option>
            {WORKING_STATUSES.map((ws) => (
              <option key={ws} value={ws}>{ws}</option>
            ))}
          </select>

          {(queryText || categoryId !== 'all' || condition !== 'all' || workingStatus !== 'all' || locationFilter || maxPrice) && (
            <button
              type="button"
              onClick={() => {
                setQueryText('');
                setCategoryId('all');
                setCondition('all');
                setWorkingStatus('all');
                setLocationFilter('');
                setMaxPrice('');
                setPage(1);
              }}
              className="text-xs font-medium text-[#14532D] hover:underline ml-auto"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Product Grid */}
      {loading && products.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-80 rounded-xl bg-[#F3F2EE] animate-pulse" />
          ))}
        </div>
      ) : paginated.length === 0 ? (
        <div className="bg-white border border-[#E4E2DC] rounded-xl p-12 text-center space-y-2">
          <p className="text-base font-semibold text-[#1A1D1B]">No matching products found</p>
          <p className="text-sm text-[#5C635E]">Try broadening your search keywords or clearing filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {paginated.map((p) => (
            <ProductCard key={p.productId} product={p} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((pNum) => (
            <button
              key={pNum}
              type="button"
              onClick={() => setPage(pNum)}
              className={`w-9 h-9 rounded-lg text-xs font-mono font-medium transition-colors ${
                page === pNum
                  ? 'bg-[#14532D] text-white'
                  : 'bg-white border border-[#E4E2DC] text-[#1A1D1B] hover:bg-[#F3F2EE]'
              }`}
            >
              {pNum}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
