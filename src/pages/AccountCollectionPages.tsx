import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { ProductCard } from '../components/ProductCard';
import {
  fetchUserPrivateInfo,
  markNotificationRead,
  saveUserPrivateInfo,
  updateUserProfileFields,
} from '../services/marketplaceService';

export const WishlistPage: React.FC = () => {
  const { wishlistIds, firebaseUser, signInWithGoogle } = useAuth();
  const { products } = useCatalog();
  const savedProducts = products.filter((p) => wishlistIds.includes(p.productId));

  if (!firebaseUser) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold">Saved Wishlist</h1>
        <button type="button" onClick={signInWithGoogle} className="px-6 py-2.5 bg-[#14532D] text-white text-sm rounded-lg">
          Sign in to view wishlist
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <h1 className="font-display text-3xl font-bold text-[#1A1D1B]">Saved Wishlist ({savedProducts.length})</h1>
      {savedProducts.length === 0 ? (
        <div className="bg-white border border-[#E4E2DC] rounded-xl p-10 text-center space-y-3">
          <p className="text-sm text-[#5C635E]">No saved products yet.</p>
          <Link to="/explore" className="inline-block px-5 py-2 bg-[#14532D] text-white text-sm rounded-lg">Browse Marketplace</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {savedProducts.map((p) => <ProductCard key={p.productId} product={p} />)}
        </div>
      )}
    </div>
  );
};

export const MyListingsPage: React.FC = () => {
  const { firebaseUser, signInWithGoogle } = useAuth();
  const { products } = useCatalog();
  const mine = products.filter((p) => firebaseUser && p.currentOwnerUid === firebaseUser.uid);

  if (!firebaseUser) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold">My Listings</h1>
        <button type="button" onClick={signInWithGoogle} className="px-6 py-2.5 bg-[#14532D] text-white text-sm rounded-lg">
          Sign in to manage listings
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-bold text-[#1A1D1B]">My Listings & Owned Items ({mine.length})</h1>
        <Link to="/sell" className="px-4 py-2 bg-[#14532D] text-white text-sm font-medium rounded-lg">+ New Listing</Link>
      </div>
      {mine.length === 0 ? (
        <div className="bg-white border border-[#E4E2DC] rounded-xl p-10 text-center space-y-3">
          <p className="text-sm text-[#5C635E]">You haven’t listed or acquired any products yet.</p>
          <Link to="/sell" className="inline-block px-5 py-2 bg-[#14532D] text-white text-sm rounded-lg">Sell a Product</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {mine.map((p) => <ProductCard key={p.productId} product={p} />)}
        </div>
      )}
    </div>
  );
};

export const NotificationsPage: React.FC = () => {
  const { notifications, refreshNotifications, firebaseUser, signInWithGoogle } = useAuth();

  if (!firebaseUser) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold">Notifications</h1>
        <button type="button" onClick={signInWithGoogle} className="px-6 py-2.5 bg-[#14532D] text-white text-sm rounded-lg">Sign In</button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <h1 className="font-display text-3xl font-bold text-[#1A1D1B]">Notifications</h1>
      {notifications.length === 0 ? (
        <div className="bg-white border border-[#E4E2DC] rounded-xl p-10 text-center text-sm text-[#5C635E]">
          No notifications yet. Order updates, repair progress, and chat alerts appear here.
        </div>
      ) : (
        <div className="divide-y divide-[#E4E2DC] bg-white border border-[#E4E2DC] rounded-xl">
          {notifications.map((n) => (
            <div key={n.notificationId} className="p-5 flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <Bell className={`w-4 h-4 mt-1 ${n.read ? 'text-[#5C635E]' : 'text-[#14532D]'}`} />
                <div>
                  <p className="text-sm font-semibold text-[#1A1D1B]">{n.title}</p>
                  <p className="text-sm text-[#5C635E] mt-0.5">{n.body}</p>
                  {n.link && <Link to={n.link} className="text-xs text-[#14532D] font-medium hover:underline mt-1 inline-block">Open →</Link>}
                </div>
              </div>
              {!n.read && (
                <button
                  type="button"
                  onClick={async () => {
                    await markNotificationRead(n.notificationId);
                    await refreshNotifications();
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs border border-[#E4E2DC] rounded-lg hover:bg-[#F3F2EE]"
                >
                  <Check className="w-3.5 h-3.5" /> Read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const ProfilePage: React.FC = () => {
  const { firebaseUser, profile, refreshProfile, signInWithGoogle } = useAuth();
  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [city, setCity] = useState(profile?.city || '');
  const [phone, setPhone] = useState('');
  const [addressText, setAddressText] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    if (!firebaseUser) return;
    setDisplayName(profile?.displayName || '');
    setCity(profile?.city || '');
    fetchUserPrivateInfo(firebaseUser.uid).then((priv) => {
      if (priv) {
        setPhone(priv.phone || '');
        setAddressText((priv.addresses || []).join('\n'));
      }
    });
  }, [firebaseUser, profile]);

  if (!firebaseUser || !profile) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold">User Profile</h1>
        <button type="button" onClick={signInWithGoogle} className="px-6 py-2.5 bg-[#14532D] text-white text-sm rounded-lg">Sign In</button>
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateUserProfileFields(firebaseUser.uid, { displayName, city });
    await saveUserPrivateInfo(
      firebaseUser.uid,
      firebaseUser.email || '',
      phone,
      addressText.split('\n').map((s) => s.trim()).filter(Boolean)
    );
    await refreshProfile();
    setSavedMsg('Profile and confidential address settings updated.');
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#1A1D1B]">Account Profile</h1>
        <p className="text-sm text-[#5C635E] mt-1">
          Private details (email, phone, addresses) are stored in an isolated private vault and never exposed to previous or future owners.
        </p>
      </div>

      {savedMsg && <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-[#14532D]">{savedMsg}</div>}

      <form onSubmit={handleSave} className="bg-white border border-[#E4E2DC] rounded-xl p-6 space-y-4">
        <div>
          <label className="block text-xs font-medium text-[#5C635E] mb-1">Display Name</label>
          <input type="text" required value={displayName} onChange={(e) => setDisplayName(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-[#E4E2DC] rounded-lg" />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#5C635E] mb-1">Primary City</label>
          <input type="text" value={city} onChange={(e) => setCity(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-[#E4E2DC] rounded-lg" />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#5C635E] mb-1">Phone Number (Private)</label>
          <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-[#E4E2DC] rounded-lg" />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#5C635E] mb-1">Saved Shipping Addresses (one per line, Private)</label>
          <textarea rows={3} value={addressText} onChange={(e) => setAddressText(e.target.value)} className="w-full p-3.5 text-sm border border-[#E4E2DC] rounded-lg" />
        </div>
        <button type="submit" className="px-6 py-2.5 bg-[#14532D] text-white text-sm font-medium rounded-lg hover:bg-[#166534]">
          Save Profile
        </button>
      </form>
    </div>
  );
};
