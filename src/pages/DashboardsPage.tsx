import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import {
  createRepairServiceProfile,
  fetchRepairRequestsForUser,
  fetchUserOrders,
  updateOrderStatus,
  updateRepairRequestStatus,
} from '../services/marketplaceService';
import { MARKETPLACE_CATEGORIES } from '../data/categories';
import type { Order, RepairRequest, RepairStatus, UserRole } from '../types/marketplace';

export const DashboardsPage: React.FC<{ section?: 'overview' | 'buyer' | 'seller' | 'reseller' | 'repairer' }> = ({
  section = 'overview',
}) => {
  const { firebaseUser, profile, isAdmin, switchActiveRole, signInWithGoogle, logout } = useAuth();
  const { products, refreshCatalog } = useCatalog();
  const [orders, setOrders] = useState<Order[]>([]);
  const [repairJobs, setRepairJobs] = useState<RepairRequest[]>([]);
  const [shopName, setShopName] = useState('');
  const [shopLocation, setShopLocation] = useState('Bengaluru');
  const [basePrice, setBasePrice] = useState('900');
  const [selectedCats, setSelectedCats] = useState<string[]>(['electronics_gadgets']);
  const [servicesList, setServicesList] = useState('Diagnostics, Battery Replacement, Calibration');
  const [repairCostInputs, setRepairCostInputs] = useState<Record<string, string>>({});
  const [repairNotesInputs, setRepairNotesInputs] = useState<Record<string, string>>({});
  const [afterImgInputs, setAfterImgInputs] = useState<Record<string, string>>({});
  const [statusMsg, setStatusMsg] = useState('');

  const loadDashboardData = async () => {
    if (!firebaseUser) return;
    const [ords, jobs] = await Promise.all([
      fetchUserOrders(firebaseUser.uid),
      fetchRepairRequestsForUser(firebaseUser.uid, section === 'repairer'),
    ]);
    setOrders(ords);
    setRepairJobs(jobs);
  };

  useEffect(() => {
    loadDashboardData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firebaseUser, section]);

  if (!firebaseUser || !profile) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-[#1A1D1B]">Sign in to access your Dashboard</h1>
        <button
          type="button"
          onClick={signInWithGoogle}
          className="px-6 py-3 bg-[#14532D] text-white text-sm font-medium rounded-lg"
        >
          Sign in with Google
        </button>
      </div>
    );
  }

  const myOwnedProducts = products.filter((p) => p.currentOwnerUid === firebaseUser.uid);
  const myPurchases = orders.filter((o) => o.buyerUid === firebaseUser.uid);
  const mySales = orders.filter((o) => o.sellerUid === firebaseUser.uid);

  const handleCreateRepairProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await createRepairServiceProfile({
      repairerUid: firebaseUser.uid,
      shopName,
      categories: selectedCats,
      servicesOffered: servicesList.split(',').map((s) => s.trim()).filter(Boolean),
      basePrice: Number(basePrice) || 500,
      location: shopLocation,
      turnaroundDays: 3,
      image: '/src/assets/images/repair_artisan_workbench_1795673633532.jpg',
    });
    setShopName('');
    setStatusMsg('Repair service profile published to marketplace directory.');
    await refreshCatalog();
  };

  const handleAdvanceRepair = async (job: RepairRequest, nextStatus: RepairStatus) => {
    await updateRepairRequestStatus({
      request: job,
      actorUid: firebaseUser.uid,
      actorName: profile.displayName,
      status: nextStatus,
      estimatedCost: repairCostInputs[job.requestId] ? Number(repairCostInputs[job.requestId]) : job.estimatedCost,
      technicianNotes: repairNotesInputs[job.requestId] || job.technicianNotes,
      afterImages: afterImgInputs[job.requestId] ? [afterImgInputs[job.requestId]] : job.afterImages,
    });
    setStatusMsg(`Repair request ${job.requestId} updated to ${nextStatus}.`);
    await loadDashboardData();
  };

  const rolesList: UserRole[] = isAdmin
    ? ['buyer', 'seller', 'reseller', 'repairer', 'admin']
    : ['buyer', 'seller', 'reseller', 'repairer'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Header & Role Switcher */}
      <div className="bg-white border border-[#E4E2DC] rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <p className="text-xs text-[#5C635E]">
            Plan: <strong className="text-[#14532D] uppercase">{profile.subscriptionTier}</strong> · {profile.city || 'India'}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1A1D1B] mt-1">
            {profile.displayName}’s Workspace
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-[#5C635E] mr-1">Switch Role:</span>
          {rolesList.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => switchActiveRole(r)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
                profile.activeRole === r
                  ? 'bg-[#14532D] text-white'
                  : 'bg-[#F3F2EE] text-[#1A1D1B] hover:bg-[#E4E2DC]'
              }`}
            >
              {r}
            </button>
          ))}
          <button
            type="button"
            onClick={logout}
            className="ml-2 px-3 py-1.5 border border-[#E4E2DC] rounded-lg text-xs text-[#5C635E] hover:text-red-700"
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* Sub-navigation across role dashboards */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#E4E2DC] pb-3 text-sm">
        <Link to="/dashboard" className={`px-3 py-1.5 rounded-lg ${section === 'overview' ? 'bg-[#14532D] text-white' : 'text-[#5C635E] hover:text-[#1A1D1B]'}`}>Overview</Link>
        <Link to="/dashboard/buyer" className={`px-3 py-1.5 rounded-lg ${section === 'buyer' ? 'bg-[#14532D] text-white' : 'text-[#5C635E] hover:text-[#1A1D1B]'}`}>Buyer</Link>
        <Link to="/dashboard/seller" className={`px-3 py-1.5 rounded-lg ${section === 'seller' ? 'bg-[#14532D] text-white' : 'text-[#5C635E] hover:text-[#1A1D1B]'}`}>Seller</Link>
        <Link to="/dashboard/reseller" className={`px-3 py-1.5 rounded-lg ${section === 'reseller' ? 'bg-[#14532D] text-white' : 'text-[#5C635E] hover:text-[#1A1D1B]'}`}>Reseller</Link>
        <Link to="/dashboard/repairer" className={`px-3 py-1.5 rounded-lg ${section === 'repairer' ? 'bg-[#14532D] text-white' : 'text-[#5C635E] hover:text-[#1A1D1B]'}`}>Repairer</Link>
        <Link to="/orders" className="px-3 py-1.5 rounded-lg text-[#5C635E] hover:text-[#1A1D1B]">Orders</Link>
        <Link to="/my-listings" className="px-3 py-1.5 rounded-lg text-[#5C635E] hover:text-[#1A1D1B]">My Listings</Link>
        <Link to="/profile" className="px-3 py-1.5 rounded-lg text-[#5C635E] hover:text-[#1A1D1B]">Profile</Link>
        {isAdmin && <Link to="/admin" className="px-3 py-1.5 rounded-lg text-[#14532D] font-medium hover:underline">Admin Console</Link>}
      </div>

      {statusMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-[#14532D]">{statusMsg}</div>
      )}

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E4E2DC] rounded-xl p-5">
          <p className="text-xs text-[#5C635E]">Owned Products</p>
          <p className="font-mono text-2xl font-bold text-[#1A1D1B] mt-1 tabular-nums">{myOwnedProducts.length}</p>
        </div>
        <div className="bg-white border border-[#E4E2DC] rounded-xl p-5">
          <p className="text-xs text-[#5C635E]">Purchases</p>
          <p className="font-mono text-2xl font-bold text-[#1A1D1B] mt-1 tabular-nums">{myPurchases.length}</p>
        </div>
        <div className="bg-white border border-[#E4E2DC] rounded-xl p-5">
          <p className="text-xs text-[#5C635E]">Sales Orders</p>
          <p className="font-mono text-2xl font-bold text-[#1A1D1B] mt-1 tabular-nums">{mySales.length}</p>
        </div>
        <div className="bg-white border border-[#E4E2DC] rounded-xl p-5">
          <p className="text-xs text-[#5C635E]">Repair Jobs</p>
          <p className="font-mono text-2xl font-bold text-[#14532D] mt-1 tabular-nums">{repairJobs.length}</p>
        </div>
      </div>

      {/* Reseller View */}
      {(section === 'reseller' || section === 'overview') && (
        <section className="bg-white border border-[#E4E2DC] rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-[#1A1D1B]">Reseller Inventory & Unlimited Resale</h2>
            <Link to="/sell" className="text-xs font-medium text-[#14532D] hover:underline">+ List New Product</Link>
          </div>
          {myOwnedProducts.length === 0 ? (
            <p className="text-sm text-[#5C635E]">
              Products you buy or list appear here so you can attach repairs and relist them for future owners.
            </p>
          ) : (
            <div className="divide-y divide-[#F3F2EE]">
              {myOwnedProducts.map((p) => (
                <div key={p.productId} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="font-mono text-xs text-[#14532D]">{p.productId} · {p.status}</p>
                    <p className="text-sm font-semibold text-[#1A1D1B]">{p.title}</p>
                    <p className="text-xs text-[#5C635E]">
                      Owners: {p.ownerCount} · Resales: {p.resaleCount} · Value: ₹{p.sellingPrice.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/repairs?productId=${p.productId}`}
                      className="px-3 py-1.5 border border-[#E4E2DC] rounded-lg text-xs font-medium"
                    >
                      Book Repair
                    </Link>
                    <Link
                      to={`/product/${p.productId}/journey`}
                      className="px-3 py-1.5 bg-[#14532D] text-white rounded-lg text-xs font-medium"
                    >
                      {p.status === 'active' ? 'View Journey' : 'Resell Product'}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Seller Fulfillment View */}
      {(section === 'seller' || section === 'overview') && (
        <section className="bg-white border border-[#E4E2DC] rounded-xl p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-[#1A1D1B]">Seller Incoming Orders</h2>
          {mySales.length === 0 ? (
            <p className="text-sm text-[#5C635E]">No incoming orders yet.</p>
          ) : (
            <div className="divide-y divide-[#F3F2EE]">
              {mySales.map((ord) => (
                <div key={ord.orderId} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="font-mono text-xs text-[#5C635E]">{ord.orderId} · {ord.productId}</p>
                    <p className="text-sm font-semibold text-[#1A1D1B]">{ord.productTitle}</p>
                    <p className="text-xs text-[#5C635E]">Buyer: {ord.buyerName} · Status: <strong>{ord.orderStatus}</strong></p>
                  </div>
                  <div className="flex items-center gap-2">
                    {ord.orderStatus === 'confirmed' && (
                      <button
                        type="button"
                        onClick={async () => {
                          await updateOrderStatus(ord.orderId, 'shipped');
                          await loadDashboardData();
                        }}
                        className="px-3 py-1.5 bg-[#14532D] text-white rounded-lg text-xs font-medium"
                      >
                        Mark Shipped
                      </button>
                    )}
                    {ord.orderStatus === 'shipped' && (
                      <button
                        type="button"
                        onClick={async () => {
                          await updateOrderStatus(ord.orderId, 'delivered');
                          await loadDashboardData();
                        }}
                        className="px-3 py-1.5 bg-[#14532D] text-white rounded-lg text-xs font-medium"
                      >
                        Mark Delivered
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Repairer Dashboard View */}
      {section === 'repairer' && (
        <div className="space-y-8">
          <form onSubmit={handleCreateRepairProfile} className="bg-white border border-[#E4E2DC] rounded-xl p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-[#1A1D1B]">Create / Add Repair Service Profile</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <input
                type="text"
                required
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                placeholder="Workshop / Technician Name"
                className="px-3 py-2 text-sm border border-[#E4E2DC] rounded-lg"
              />
              <input
                type="text"
                required
                value={shopLocation}
                onChange={(e) => setShopLocation(e.target.value)}
                placeholder="City & Area"
                className="px-3 py-2 text-sm border border-[#E4E2DC] rounded-lg"
              />
              <input
                type="number"
                required
                value={basePrice}
                onChange={(e) => setBasePrice(e.target.value)}
                placeholder="Base Fee (₹)"
                className="px-3 py-2 text-sm border border-[#E4E2DC] rounded-lg"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <select
                value={selectedCats[0]}
                onChange={(e) => setSelectedCats([e.target.value])}
                className="px-3 py-2 text-sm border border-[#E4E2DC] rounded-lg"
              >
                {MARKETPLACE_CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <input
                type="text"
                required
                value={servicesList}
                onChange={(e) => setServicesList(e.target.value)}
                placeholder="Comma-separated services offered"
                className="px-3 py-2 text-sm border border-[#E4E2DC] rounded-lg"
              />
            </div>
            <button type="submit" className="px-5 py-2 bg-[#14532D] text-white text-sm font-medium rounded-lg">
              Publish Repair Service
            </button>
          </form>

          <section className="bg-white border border-[#E4E2DC] rounded-xl p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-[#1A1D1B]">Assigned Repair Requests</h2>
            {repairJobs.length === 0 ? (
              <p className="text-sm text-[#5C635E]">No repair requests assigned to your account yet.</p>
            ) : (
              <div className="space-y-4">
                {repairJobs.map((job) => (
                  <div key={job.requestId} className="border border-[#E4E2DC] rounded-xl p-4 space-y-3">
                    <div className="flex flex-wrap justify-between gap-2">
                      <div>
                        <p className="font-mono text-xs text-[#14532D]">{job.requestId} · {job.productId}</p>
                        <p className="text-sm font-semibold text-[#1A1D1B]">{job.productTitle || job.productId}</p>
                        <p className="text-xs text-[#5C635E]">{job.issueDescription}</p>
                      </div>
                      <span className="text-xs font-semibold text-[#1A1D1B]">{job.status}</span>
                    </div>
                    {job.status !== 'Completed' && job.status !== 'Cancelled' && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                        <input
                          type="number"
                          placeholder="Final cost (₹)"
                          value={repairCostInputs[job.requestId] || ''}
                          onChange={(e) => setRepairCostInputs((p) => ({ ...p, [job.requestId]: e.target.value }))}
                          className="px-3 py-2 text-xs border border-[#E4E2DC] rounded-lg"
                        />
                        <input
                          type="text"
                          placeholder="Technician notes for Product Journey"
                          value={repairNotesInputs[job.requestId] || ''}
                          onChange={(e) => setRepairNotesInputs((p) => ({ ...p, [job.requestId]: e.target.value }))}
                          className="px-3 py-2 text-xs border border-[#E4E2DC] rounded-lg"
                        />
                        <input
                          type="text"
                          placeholder="After-repair image URL"
                          value={afterImgInputs[job.requestId] || ''}
                          onChange={(e) => setAfterImgInputs((p) => ({ ...p, [job.requestId]: e.target.value }))}
                          className="px-3 py-2 text-xs border border-[#E4E2DC] rounded-lg"
                        />
                      </div>
                    )}
                    {job.status !== 'Completed' && job.status !== 'Cancelled' && (
                      <div className="flex flex-wrap gap-2">
                        {(['Inspection', 'Repair in Progress', 'Completed'] as const).map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => handleAdvanceRepair(job, st)}
                            className="px-3 py-1.5 bg-[#F3F2EE] hover:bg-[#14532D] hover:text-white rounded-lg text-xs font-medium transition-colors"
                          >
                            Mark {st}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};
