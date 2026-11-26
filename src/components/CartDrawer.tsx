import React from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Trash2, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';

export const CartDrawer: React.FC = () => {
  const { items, isDrawerOpen, closeDrawer, removeFromCart, subtotal } = useCart();
  const navigate = useNavigate();

  if (!isDrawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/30 backdrop-blur-[1px]">
      <div className="w-full max-w-md bg-white h-full border-l border-[#E4E2DC] flex flex-col">
        <div className="px-6 py-4 border-b border-[#E4E2DC] flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-[#1A1D1B]">
            Shopping Bag ({items.length})
          </h2>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close bag"
            className="w-8 h-8 rounded-lg border border-[#E4E2DC] flex items-center justify-center text-[#5C635E] hover:text-[#1A1D1B]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {items.length === 0 ? (
            <div className="text-center py-16 text-sm text-[#5C635E]">
              Your shopping bag is empty. Explore verified pre-owned and refurbished items to add one.
            </div>
          ) : (
            items.map((item) => (
              <div key={item.productId} className="flex gap-4 border-b border-[#F3F2EE] pb-4">
                <img
                  src={item.images[0]}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="w-20 h-16 rounded-lg object-cover bg-[#F3F2EE] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-mono text-[#5C635E]">{item.productId}</p>
                  <p className="text-sm font-medium text-[#1A1D1B] truncate">{item.title}</p>
                  <p className="text-xs text-[#5C635E]">{item.condition} · {item.location}</p>
                  <p className="font-mono text-sm font-semibold text-[#1A1D1B] mt-1 tabular-nums">
                    ₹{item.sellingPrice.toLocaleString('en-IN')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeFromCart(item.productId)}
                  aria-label="Remove item"
                  className="text-[#5C635E] hover:text-red-600 self-start p-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 border-t border-[#E4E2DC] bg-[#FAF9F6] space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#5C635E]">Subtotal</span>
              <span className="font-mono text-lg font-semibold text-[#1A1D1B] tabular-nums">
                ₹{subtotal.toLocaleString('en-IN')}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                closeDrawer();
                navigate('/checkout');
              }}
              className="w-full py-3 px-4 bg-[#14532D] text-white text-sm font-medium rounded-lg hover:bg-[#166534] transition-colors flex items-center justify-center gap-2"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
