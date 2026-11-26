import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ShoppingBag, Globe, Menu, X, User, Bell, MessageSquare } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { SUPPORTED_LANGUAGES } from '../i18n';

export const Navbar: React.FC = () => {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const { firebaseUser, profile, isAdmin, unreadCount } = useAuth();
  const { items, openDrawer } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { to: '/explore', label: t('nav.marketplace') },
    { to: '/categories', label: t('nav.categories') },
    { to: '/repairs', label: t('nav.repairs') },
    { to: '/#how-it-works', label: t('nav.howItWorks') },
    { to: '/sell', label: t('nav.sell') },
  ];

  const handleNavClick = (to: string) => {
    setMobileOpen(false);
    if (to === '/#how-it-works') {
      if (location.pathname !== '/') {
        navigate('/');
        setTimeout(() => {
          document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      } else {
        document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }
    navigate(to);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F6]/95 backdrop-blur border-b border-[#E4E2DC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        <Link
          to="/"
          className="font-display text-xl font-bold tracking-tight text-[#1A1D1B] whitespace-nowrap shrink-0"
        >
          ReUseX
        </Link>

        <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#5C635E]">
          {navLinks.map((link) => {
            const active = location.pathname === link.to;
            return (
              <button
                key={link.to}
                type="button"
                onClick={() => handleNavClick(link.to)}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  active
                    ? 'text-[#1A1D1B] border-[#14532D]'
                    : 'border-transparent hover:text-[#1A1D1B]'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <label className="hidden sm:flex items-center gap-1.5 text-xs text-[#5C635E] border border-[#E4E2DC] bg-white rounded-lg px-2.5 py-1.5">
            <Globe className="w-3.5 h-3.5 shrink-0" />
            <select
              aria-label="Language Selector"
              value={i18n.language}
              onChange={(e) => i18n.changeLanguage(e.target.value)}
              className="bg-transparent text-xs font-medium text-[#1A1D1B] focus:outline-none cursor-pointer"
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.nativeName} ({lang.name})
                </option>
              ))}
            </select>
          </label>

          {firebaseUser && (
            <>
              <Link
                to="/messages"
                aria-label={t('nav.messages')}
                className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#E4E2DC] bg-white text-[#1A1D1B] hover:bg-[#F3F2EE] transition-colors shrink-0"
              >
                <MessageSquare className="w-4 h-4" />
              </Link>
              <Link
                to="/notifications"
                aria-label={t('nav.notifications')}
                className="relative hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#E4E2DC] bg-white text-[#1A1D1B] hover:bg-[#F3F2EE] transition-colors shrink-0"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 text-[10px] font-mono font-semibold bg-[#14532D] text-white rounded-full flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </Link>
            </>
          )}

          <button
            type="button"
            onClick={openDrawer}
            aria-label="Shopping Bag"
            className="relative inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#E4E2DC] bg-white text-[#1A1D1B] hover:bg-[#F3F2EE] transition-colors shrink-0"
          >
            <ShoppingBag className="w-4 h-4" />
            {items.length > 0 && (
              <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 text-[10px] font-mono font-semibold bg-[#14532D] text-white rounded-full flex items-center justify-center tabular-nums">
                {items.length}
              </span>
            )}
          </button>

          {firebaseUser ? (
            <Link
              to={isAdmin && profile?.activeRole === 'admin' ? '/admin' : '/dashboard'}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-white bg-[#14532D] rounded-lg hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0"
            >
              <User className="w-3.5 h-3.5 shrink-0" />
              <span className="max-w-[100px] truncate">{profile?.displayName || t('nav.dashboard')}</span>
            </Link>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center px-4 py-2 text-xs font-medium text-white bg-[#14532D] rounded-lg hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0"
            >
              {t('nav.login')}
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#E4E2DC] bg-white text-[#1A1D1B]"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E4E2DC] bg-white px-4 py-4 space-y-3">
          <div className="flex flex-col space-y-2">
            {navLinks.map((link) => (
              <button
                key={link.to}
                type="button"
                onClick={() => handleNavClick(link.to)}
                className="text-left py-2 text-sm font-medium text-[#1A1D1B] border-b border-[#F3F2EE]"
              >
                {link.label}
              </button>
            ))}
            <Link to="/orders" onClick={() => setMobileOpen(false)} className="py-2 text-sm text-[#5C635E]">
              {t('nav.orders')}
            </Link>
            <Link to="/wishlist" onClick={() => setMobileOpen(false)} className="py-2 text-sm text-[#5C635E]">
              {t('nav.wishlist')}
            </Link>
            <Link to="/subscriptions" onClick={() => setMobileOpen(false)} className="py-2 text-sm text-[#5C635E]">
              {t('nav.subscriptions')}
            </Link>
          </div>
          <div className="pt-2">
            <select
              aria-label="Mobile Language Selector"
              value={i18n.language}
              onChange={(e) => i18n.changeLanguage(e.target.value)}
              className="w-full border border-[#E4E2DC] rounded-lg px-3 py-2 text-xs text-[#1A1D1B] bg-[#FAF9F6]"
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.nativeName} ({lang.name})
                </option>
              ))}
            </select>
          </div>
        </div>
      )}
    </header>
  );
};
