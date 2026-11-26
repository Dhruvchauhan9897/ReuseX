import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowRight } from 'lucide-react';
import { MARKETPLACE_CATEGORIES } from '../data/categories';
import { useCatalog } from '../context/CatalogContext';

export const CategoriesPage: React.FC = () => {
  const { products } = useCatalog();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl font-bold text-[#1A1D1B]">All 16 Marketplace Categories</h1>
        <p className="text-sm text-[#5C635E] mt-2 leading-relaxed">
          ReUseX supports universal reuse across electronics, mobility, fashion, appliances, tools, and legally permitted goods—with dynamic category fields and extra safety moderation where required.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {MARKETPLACE_CATEGORIES.map((cat, idx) => {
          const count = products.filter((p) => p.categoryId === cat.id && p.status === 'active').length;
          return (
            <div key={cat.id} className="bg-white border border-[#E4E2DC] rounded-xl p-6 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <span className="font-mono text-xs text-[#5C635E] tabular-nums">
                    Category {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="font-mono text-xs text-[#14532D] tabular-nums">
                    {count} active
                  </span>
                </div>

                <h2 className="font-display text-xl font-semibold text-[#1A1D1B]">{cat.name}</h2>

                <div className="text-xs text-[#5C635E]">
                  <span className="font-medium text-[#1A1D1B]">Subcategories: </span>
                  {cat.subcategories.join(' · ')}
                </div>

                <div className="text-xs text-[#5C635E]">
                  <span className="font-medium text-[#1A1D1B]">Tracked Specifications: </span>
                  {cat.fields.map((f) => f.label).join(', ')}
                </div>

                {cat.safetyCritical && (
                  <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
                    <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                    <span>{cat.safetyNote}</span>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-[#F3F2EE] flex items-center justify-between">
                <Link
                  to={`/explore?category=${cat.id}`}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#14532D] hover:underline"
                >
                  <span>Browse {cat.name}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to={`/sell?category=${cat.id}`}
                  className="text-xs font-medium text-[#5C635E] hover:text-[#1A1D1B]"
                >
                  List in category
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
