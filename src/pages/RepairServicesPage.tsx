import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Wrench, Star, MapPin, ArrowRight } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { useAuth } from '../context/AuthContext';
import { MARKETPLACE_CATEGORIES } from '../data/categories';
import { createRepairRequest } from '../services/marketplaceService';
import type { RepairService } from '../types/marketplace';

export const RepairServicesPage: React.FC = () => {
  const { repairServices, products } = useCatalog();
  const { firebaseUser, signInWithGoogle } = useAuth();
  const [searchParams] = useSearchParams();

  const preselectedProductId = searchParams.get('productId') || '';
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [locationQuery, setLocationQuery] = useState('');
  const [selectedService, setSelectedService] = useState<RepairService | null>(null);
  const [productId, setProductId] = useState(preselectedProductId);
  const [issueDescription, setIssueDescription] = useState('');
  const [beforeImageUrl, setBeforeImageUrl] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [errMsg, setErrMsg] = useState('');

  const filtered = useMemo(() => {
    const loc = locationQuery.trim().toLowerCase();
    return repairServices.filter((svc) => {
      if (categoryFilter !== 'all' && !svc.categories.includes(categoryFilter)) return false;
      if (loc && !svc.location.toLowerCase().includes(loc) && !svc.shopName.toLowerCase().includes(loc)) return false;
      return true;
    });
  }, [repairServices, categoryFilter, locationQuery]);

  const myProducts = products.filter((p) => firebaseUser && p.currentOwnerUid === firebaseUser.uid);

  const handleBookRepair = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) {
      await signInWithGoogle();
      return;
    }
    if (!selectedService) return;
    setErrMsg('');
    setStatusMsg('');
    try {
      const targetProd = products.find((p) => p.productId === productId.trim());
      const reqId = await createRepairRequest({
        productId: productId.trim(),
        productTitle: targetProd?.title || productId.trim(),
        service: selectedService,
        ownerUid: firebaseUser.uid,
        issueDescription,
        beforeImages: beforeImageUrl.trim() ? [beforeImageUrl.trim()] : [],
      });
      setStatusMsg(`Repair request ${reqId} submitted to ${selectedService.shopName}. Track updates in your dashboard.`);
      setSelectedService(null);
      setIssueDescription('');
    } catch (err) {
      setErrMsg(err instanceof Error ? err.message : 'Unable to create repair request. Ensure the Product ID exists.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#1A1D1B]">Repair & Refurbishment Services</h1>
          <p className="text-sm text-[#5C635E] mt-1">
            Find workshops by category or city, book repairs, and permanently attach service records to your Product ID.
          </p>
        </div>
        <Link
          to="/dashboard/repairer"
          className="px-4 py-2 bg-white border border-[#E4E2DC] rounded-lg text-xs font-medium text-[#1A1D1B] hover:bg-[#F3F2EE] whitespace-nowrap"
        >
          Manage Repair Partner Profile
        </Link>
      </div>

      {statusMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-[#14532D]">{statusMsg}</div>
      )}
      {errMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">{errMsg}</div>
      )}

      {/* Filter Bar */}
      <div className="bg-white border border-[#E4E2DC] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <input
          type="text"
          value={locationQuery}
          onChange={(e) => setLocationQuery(e.target.value)}
          placeholder="Search repair shop or city (e.g. Bengaluru, Pune)..."
          className="px-3.5 py-2.5 text-sm border border-[#E4E2DC] rounded-lg bg-[#FAF9F6]"
        />
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3.5 py-2.5 text-sm border border-[#E4E2DC] rounded-lg bg-[#FAF9F6]"
        >
          <option value="all">All Categories</option>
          {MARKETPLACE_CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      {/* Repair Booking Form Drawer/Inline */}
      {selectedService && (
        <form onSubmit={handleBookRepair} className="bg-white border border-[#14532D] rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-[#1A1D1B]">
              Request Repair with {selectedService.shopName}
            </h2>
            <button type="button" onClick={() => setSelectedService(null)} className="text-xs text-[#5C635E]">
              Close
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#5C635E] mb-1">Permanent Product ID *</label>
              <input
                type="text"
                required
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                placeholder="e.g. RUX-8421-LP"
                list="owned-products-list"
                className="w-full px-3.5 py-2 text-sm border border-[#E4E2DC] rounded-lg font-mono"
              />
              <datalist id="owned-products-list">
                {myProducts.map((p) => (
                  <option key={p.productId} value={p.productId}>{p.title}</option>
                ))}
              </datalist>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C635E] mb-1">Before-Repair Photo URL (optional)</label>
              <input
                type="text"
                value={beforeImageUrl}
                onChange={(e) => setBeforeImageUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-3.5 py-2 text-sm border border-[#E4E2DC] rounded-lg"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5C635E] mb-1">Issue Description *</label>
            <textarea
              required
              rows={3}
              value={issueDescription}
              onChange={(e) => setIssueDescription(e.target.value)}
              placeholder="Describe faults, battery health, noise, or parts needing replacement..."
              className="w-full p-3 text-sm border border-[#E4E2DC] rounded-lg"
            />
          </div>
          <button type="submit" className="px-5 py-2.5 bg-[#14532D] text-white text-sm font-medium rounded-lg">
            Submit Repair Request
          </button>
        </form>
      )}

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {filtered.map((svc) => (
          <div key={svc.serviceId} className="bg-white border border-[#E4E2DC] rounded-xl overflow-hidden flex flex-col justify-between">
            <div>
              <div className="aspect-[4/3] bg-[#F3F2EE]">
                <img
                  src={svc.image || '/src/assets/images/repair_artisan_workbench_1795673633532.jpg'}
                  alt={svc.shopName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 space-y-3">
                <div className="flex items-center justify-between text-xs text-[#5C635E]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> {svc.location}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-[#14532D] font-semibold">
                    <Star className="w-3.5 h-3.5 fill-[#14532D]" /> {svc.rating || 5.0}
                  </span>
                </div>
                <h2 className="font-display text-lg font-semibold text-[#1A1D1B]">{svc.shopName}</h2>
                <ul className="space-y-1 text-xs text-[#5C635E]">
                  {svc.servicesOffered.map((s, idx) => (
                    <li key={idx}>· {s}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="p-5 pt-3 border-t border-[#F3F2EE] flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] text-[#5C635E]">Inspection from</p>
                <p className="font-mono text-base font-semibold text-[#1A1D1B] tabular-nums">
                  ₹{svc.basePrice.toLocaleString('en-IN')}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  to={`/repairs/${svc.serviceId}`}
                  className="px-3 py-2 border border-[#E4E2DC] rounded-lg text-xs font-medium text-[#1A1D1B] hover:bg-[#F3F2EE]"
                >
                  Details
                </Link>
                <button
                  type="button"
                  onClick={() => setSelectedService(svc)}
                  className="px-3.5 py-2 bg-[#14532D] text-white rounded-lg text-xs font-medium hover:bg-[#166534] inline-flex items-center gap-1"
                >
                  <Wrench className="w-3.5 h-3.5" />
                  <span>Book</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-[#F3F2EE] border border-[#E4E2DC] rounded-xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-lg font-semibold text-[#1A1D1B]">Already repaired a product yourself?</h3>
          <p className="text-sm text-[#5C635E]">Track active repair requests or attach completed repair logs to your Product ID.</p>
        </div>
        <Link
          to="/dashboard/repairer"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white border border-[#E4E2DC] rounded-lg text-sm font-medium text-[#1A1D1B]"
        >
          <span>Open Repair Dashboard</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};
