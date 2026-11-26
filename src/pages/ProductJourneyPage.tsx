import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { RefreshCw, ArrowLeft } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { useAuth } from '../context/AuthContext';
import {
  fetchProductById,
  fetchProductJourney,
  relistProductForResale,
} from '../services/marketplaceService';
import { STARTER_JOURNEYS } from '../data/catalogSeed';
import { PRODUCT_CONDITIONS, WORKING_STATUSES } from '../data/categories';
import { JourneyTimeline } from '../components/JourneyTimeline';
import type { JourneyEvent, Product, ProductCondition, WorkingStatus } from '../types/marketplace';

export const ProductJourneyPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { products, refreshCatalog } = useCatalog();
  const { firebaseUser, profile } = useAuth();

  const [product, setProduct] = useState<Product | null>(null);
  const [events, setEvents] = useState<JourneyEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [resellOpen, setResellOpen] = useState(false);

  const [resellPrice, setResellPrice] = useState('');
  const [resellCondition, setResellCondition] = useState<ProductCondition>('Refurbished');
  const [resellWorking, setResellWorking] = useState<WorkingStatus>('Fully Working');
  const [resellDamaged, setResellDamaged] = useState('');
  const [resellLocation, setResellLocation] = useState('');
  const [resellNote, setResellNote] = useState('');
  const [listingType, setListingType] = useState<'standard' | 'direct_premium'>('standard');
  const [statusMsg, setStatusMsg] = useState('');
  const [errMsg, setErrMsg] = useState('');

  const loadJourney = async () => {
    if (!id) return;
    setLoading(true);
    let prod = products.find((p) => p.productId === id) || null;
    try {
      const live = await fetchProductById(id);
      if (live) prod = live;
    } catch {
      // use catalog
    }
    setProduct(prod);
    if (prod) {
      setResellPrice(String(prod.sellingPrice));
      setResellCondition(prod.condition);
      setResellWorking(prod.workingStatus);
      setResellLocation(prod.location);
    }
    try {
      const evts = await fetchProductJourney(id);
      setEvents(evts.length > 0 ? evts : STARTER_JOURNEYS[id] || []);
    } catch {
      setEvents(STARTER_JOURNEYS[id] || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJourney();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleRelist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product || !firebaseUser) return;
    setErrMsg('');
    setStatusMsg('');
    try {
      await relistProductForResale({
        product,
        ownerUid: firebaseUser.uid,
        sellingPrice: Number(resellPrice),
        condition: resellCondition,
        workingStatus: resellWorking,
        damagedComponents: resellDamaged,
        location: resellLocation,
        listingType: profile?.subscriptionTier !== 'free' ? listingType : 'standard',
        resaleNote: resellNote,
      });
      setResellOpen(false);
      setStatusMsg('Product relisted for resale under the same Permanent Product ID.');
      await refreshCatalog();
      await loadJourney();
    } catch (err) {
      setErrMsg(err instanceof Error ? err.message : 'Unable to relist product.');
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14">
        <div className="h-72 bg-[#F3F2EE] rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold">Product Journey Not Found</h1>
        <Link to="/explore" className="text-sm text-[#14532D] hover:underline">Return to Marketplace</Link>
      </div>
    );
  }

  const canResell =
    firebaseUser?.uid === product.currentOwnerUid && product.status !== 'active';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to={`/product/${product.productId}`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C635E] hover:text-[#1A1D1B] mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Product Listing</span>
          </Link>
          <h1 className="font-display text-3xl font-bold text-[#1A1D1B]">
            Product Journey & Ownership History
          </h1>
          <p className="text-sm text-[#5C635E] mt-1">
            {product.title} · Previous owners’ private data remains confidential.
          </p>
        </div>

        {canResell && (
          <button
            type="button"
            onClick={() => setResellOpen((v) => !v)}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#14532D] text-white text-sm font-medium rounded-lg hover:bg-[#166534]"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Resell This Product</span>
          </button>
        )}
      </div>

      {statusMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-[#14532D]">
          {statusMsg}
        </div>
      )}
      {errMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
          {errMsg}
        </div>
      )}

      {resellOpen && canResell && (
        <form onSubmit={handleRelist} className="bg-white border border-[#E4E2DC] rounded-xl p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-[#1A1D1B]">
            Relist {product.productId} for Resale Cycle #{product.resaleCount + 1}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#5C635E] mb-1">Resale Price (₹)</label>
              <input
                type="number"
                required
                min="0"
                value={resellPrice}
                onChange={(e) => setResellPrice(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#E4E2DC] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C635E] mb-1">Updated Condition</label>
              <select
                value={resellCondition}
                onChange={(e) => setResellCondition(e.target.value as ProductCondition)}
                className="w-full px-3 py-2 text-sm border border-[#E4E2DC] rounded-lg"
              >
                {PRODUCT_CONDITIONS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C635E] mb-1">Working Status</label>
              <select
                value={resellWorking}
                onChange={(e) => setResellWorking(e.target.value as WorkingStatus)}
                className="w-full px-3 py-2 text-sm border border-[#E4E2DC] rounded-lg"
              >
                {WORKING_STATUSES.map((w) => <option key={w} value={w}>{w}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#5C635E] mb-1">Location</label>
              <input
                type="text"
                required
                value={resellLocation}
                onChange={(e) => setResellLocation(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#E4E2DC] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C635E] mb-1">Updated Defect Disclosure</label>
              <input
                type="text"
                value={resellDamaged}
                onChange={(e) => setResellDamaged(e.target.value)}
                placeholder="Any new wear or replaced parts..."
                className="w-full px-3 py-2 text-sm border border-[#E4E2DC] rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#5C635E] mb-1">Resale Summary for Timeline</label>
            <textarea
              required
              rows={2}
              value={resellNote}
              onChange={(e) => setResellNote(e.target.value)}
              placeholder="Explain usage, refurbishment, or why you are passing this product to the next owner..."
              className="w-full p-3 text-sm border border-[#E4E2DC] rounded-lg"
            />
          </div>

          {profile?.subscriptionTier !== 'free' && (
            <div>
              <label className="block text-xs font-medium text-[#5C635E] mb-1">Listing Mode (Premium Unlocked)</label>
              <select
                value={listingType}
                onChange={(e) => setListingType(e.target.value as 'standard' | 'direct_premium')}
                className="px-3 py-2 text-sm border border-[#E4E2DC] rounded-lg"
              >
                <option value="standard">Standard Resale Marketplace</option>
                <option value="direct_premium">Direct-to-Customer Premium</option>
              </select>
            </div>
          )}

          <div className="flex gap-3">
            <button type="submit" className="px-5 py-2.5 bg-[#14532D] text-white text-sm font-medium rounded-lg">
              Publish Resale Listing
            </button>
            <button type="button" onClick={() => setResellOpen(false)} className="px-5 py-2.5 border border-[#E4E2DC] text-sm rounded-lg">
              Cancel
            </button>
          </div>
        </form>
      )}

      <JourneyTimeline product={product} events={events} />
    </div>
  );
};
