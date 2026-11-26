import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import './i18n';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthProvider } from './context/AuthContext';
import { CatalogProvider } from './context/CatalogContext';
import { CartProvider } from './context/CartContext';
import { SocketProvider, useSocket } from './context/SocketContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { CategoriesPage } from './pages/CategoriesPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ProductJourneyPage } from './pages/ProductJourneyPage';
import { SellProductPage } from './pages/SellProductPage';
import { RepairServicesPage } from './pages/RepairServicesPage';
import { RepairDetailsPage } from './pages/RepairDetailsPage';
import { LoginPage } from './pages/AuthPages';
import { DashboardsPage } from './pages/DashboardsPage';
import { OrdersPage } from './pages/OrdersPage';
import {
  MyListingsPage,
  NotificationsPage,
  ProfilePage,
  WishlistPage,
} from './pages/AccountCollectionPages';
import { SubscriptionsPage } from './pages/SubscriptionsPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { MessagesPage } from './pages/MessagesPage';
import {
  AboutPage,
  ContactPage,
  HelpPage,
  PrivacyPage,
  TermsPage,
} from './pages/StaticInfoPages';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

const LiveNotificationBanner: React.FC = () => {
  const { liveToast, dismissToast } = useSocket();
  if (!liveToast) return null;
  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-sm bg-white border border-[#14532D] rounded-xl shadow-lg p-4 flex items-start justify-between gap-4">
      <div>
        <p className="text-xs font-semibold text-[#14532D]">{liveToast.title}</p>
        <p className="text-xs text-[#5C635E] mt-0.5">{liveToast.body}</p>
      </div>
      <button type="button" onClick={dismissToast} className="text-xs text-[#5C635E] hover:text-[#1A1D1B]">
        Dismiss
      </button>
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <CatalogProvider>
          <CartProvider>
            <SocketProvider>
              <BrowserRouter>
                <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#1A1D1B]">
                  <Navbar />
                  <CartDrawer />
                  <main className="flex-1">
                    <Routes>
                      <Route path="/" element={<HomePage />} />
                      <Route path="/explore" element={<ExplorePage />} />
                      <Route path="/categories" element={<CategoriesPage />} />
                      <Route path="/product/:id" element={<ProductDetailPage />} />
                      <Route path="/product/:id/journey" element={<ProductJourneyPage />} />
                      <Route path="/sell" element={<SellProductPage />} />
                      <Route path="/repairs" element={<RepairServicesPage />} />
                      <Route path="/repairs/:id" element={<RepairDetailsPage />} />
                      <Route path="/login" element={<LoginPage mode="login" />} />
                      <Route path="/register" element={<LoginPage mode="register" />} />
                      <Route path="/dashboard" element={<DashboardsPage section="overview" />} />
                      <Route path="/dashboard/buyer" element={<DashboardsPage section="buyer" />} />
                      <Route path="/dashboard/seller" element={<DashboardsPage section="seller" />} />
                      <Route path="/dashboard/reseller" element={<DashboardsPage section="reseller" />} />
                      <Route path="/dashboard/repairer" element={<DashboardsPage section="repairer" />} />
                      <Route path="/orders" element={<OrdersPage />} />
                      <Route path="/wishlist" element={<WishlistPage />} />
                      <Route path="/my-listings" element={<MyListingsPage />} />
                      <Route path="/subscriptions" element={<SubscriptionsPage />} />
                      <Route path="/checkout" element={<CheckoutPage />} />
                      <Route path="/payment" element={<CheckoutPage />} />
                      <Route path="/notifications" element={<NotificationsPage />} />
                      <Route path="/messages" element={<MessagesPage />} />
                      <Route path="/profile" element={<ProfilePage />} />
                      <Route path="/about" element={<AboutPage />} />
                      <Route path="/contact" element={<ContactPage />} />
                      <Route path="/help" element={<HelpPage />} />
                      <Route path="/privacy" element={<PrivacyPage />} />
                      <Route path="/terms" element={<TermsPage />} />
                      <Route path="/admin" element={<AdminDashboardPage />} />
                    </Routes>
                  </main>
                  <Footer />
                  <LiveNotificationBanner />
                </div>
              </BrowserRouter>
            </SocketProvider>
          </CartProvider>
        </CatalogProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
