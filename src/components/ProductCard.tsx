import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, GitCommitHorizontal, Package } from 'lucide-react';
import type { Product } from '../types/marketplace';
import { useAuth } from '../context/AuthContext';
import { MARKETPLACE_CATEGORIES } from '../data/categories';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { wishlistIds, toggleWishlist } = useAuth();
  const [imgFailed, setImgFailed] = useState(false);
  const isSaved = wishlistIds.includes(product.productId);
  const categoryName =
    MARKETPLACE_CATEGORIES.find((c) => c.id === product.categoryId)?.name || product.categoryId;

  const discountPct =
    product.originalPrice && product.originalPrice > product.sellingPrice
      ? Math.round(((product.originalPrice - product.sellingPrice) / product.originalPrice) * 100)
      : 0;

  return (
    <article className="group bg-white border border-[#E4E2DC] rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-[4/3] bg-[#F3F2EE] overflow-hidden">
        <Link to={`/product/${product.productId}`} className="block w-full h-full">
          {!imgFailed && product.images?.[0] ? (
            <img
              src={product.images[0]}
              alt={product.title}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-[#F3F2EE] text-[#5C635E] p-4 text-center">
              <Package className="w-8 h-8 mb-2 opacity-60" />
              <span className="text-xs font-medium line-clamp-2">{product.title}</span>
            </div>
          )}
        </Link>
        <button
          type="button"
          onClick={() => toggleWishlist(product.productId)}
          aria-label={isSaved ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute top-3 right-3 w-8 h-8 rounded-lg bg-white/90 backdrop-blur border border-[#E4E2DC] flex items-center justify-center text-[#1A1D1B] hover:bg-white transition-colors"
        >
          <Heart className={`w-4 h-4 ${isSaved ? 'fill-[#14532D] text-[#14532D]' : ''}`} />
        </button>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-[#5C635E] mb-1.5 truncate">
            <span>{product.condition}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{product.ownerCount} {product.ownerCount === 1 ? 'Owner' : 'Owners'}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{product.location}</span>
          </div>

          <Link to={`/product/${product.productId}`}>
            <h3 className="font-display text-base font-semibold text-[#1A1D1B] leading-snug line-clamp-2 group-hover:text-[#14532D] transition-colors">
              {product.title}
            </h3>
          </Link>

          <p className="text-xs text-[#5C635E] mt-1 truncate">
            {categoryName} · {product.brand}
          </p>
        </div>

        <div className="pt-3 border-t border-[#F3F2EE] flex items-end justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-base font-semibold text-[#1A1D1B] tabular-nums">
                ₹{product.sellingPrice.toLocaleString('en-IN')}
              </span>
              {product.originalPrice && product.originalPrice > product.sellingPrice && (
                <span className="font-mono text-xs text-[#5C635E] line-through tabular-nums">
                  ₹{product.originalPrice.toLocaleString('en-IN')}
                </span>
              )}
            </div>
            {discountPct > 0 && (
              <p className="text-[11px] font-medium text-[#14532D] tabular-nums">
                {discountPct}% below original retail
              </p>
            )}
          </div>

          <Link
            to={`/product/${product.productId}/journey`}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#14532D] hover:underline whitespace-nowrap shrink-0"
          >
            <GitCommitHorizontal className="w-3.5 h-3.5" />
            <span>Journey</span>
          </Link>
        </div>
      </div>
    </article>
  );
};
