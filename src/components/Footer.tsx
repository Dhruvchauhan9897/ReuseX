import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const Footer: React.FC = () => {
  const { isAdmin } = useAuth();

  return (
    <footer className="bg-[#F3F2EE] border-t border-[#E4E2DC] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="space-y-3">
            <Link to="/" className="font-display text-xl font-bold text-[#1A1D1B]">
              ReUseX
            </Link>
            <p className="text-sm text-[#5C635E] leading-relaxed">
              Buy Smart. Repair Smart. Sell Smart. Every product carries one permanent ID across unlimited owners and repairs.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#1A1D1B] mb-3">Marketplace</h3>
            <ul className="space-y-2 text-sm text-[#5C635E]">
              <li><Link to="/explore" className="hover:text-[#1A1D1B]">Explore Products</Link></li>
              <li><Link to="/categories" className="hover:text-[#1A1D1B]">All 16 Categories</Link></li>
              <li><Link to="/repairs" className="hover:text-[#1A1D1B]">Repair Services</Link></li>
              <li><Link to="/sell" className="hover:text-[#1A1D1B]">Sell or Resell Product</Link></li>
              <li><Link to="/subscriptions" className="hover:text-[#1A1D1B]">Membership Plans</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#1A1D1B] mb-3">Account & Roles</h3>
            <ul className="space-y-2 text-sm text-[#5C635E]">
              <li><Link to="/dashboard" className="hover:text-[#1A1D1B]">Unified Dashboard</Link></li>
              <li><Link to="/orders" className="hover:text-[#1A1D1B]">My Orders & Transfers</Link></li>
              <li><Link to="/my-listings" className="hover:text-[#1A1D1B]">My Listings</Link></li>
              <li><Link to="/wishlist" className="hover:text-[#1A1D1B]">Saved Wishlist</Link></li>
              <li><Link to="/messages" className="hover:text-[#1A1D1B]">Messages</Link></li>
              {isAdmin && <li><Link to="/admin" className="text-[#14532D] font-medium hover:underline">Admin Console</Link></li>}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#1A1D1B] mb-3">Trust & Policies</h3>
            <ul className="space-y-2 text-sm text-[#5C635E]">
              <li><Link to="/about" className="hover:text-[#1A1D1B]">About ReUseX</Link></li>
              <li><Link to="/help" className="hover:text-[#1A1D1B]">Help & Support</Link></li>
              <li><Link to="/contact" className="hover:text-[#1A1D1B]">Contact Us</Link></li>
              <li><Link to="/privacy" className="hover:text-[#1A1D1B]">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-[#1A1D1B]">Terms & Conditions</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#E4E2DC] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#5C635E]">
          <p>© {new Date().getFullYear()} ReUseX Circular Commerce. Give Your Unused Things a New Life.</p>
          <p>One Product. Multiple Owners. Unlimited Resale. One Connected Journey.</p>
        </div>
      </div>
    </footer>
  );
};
