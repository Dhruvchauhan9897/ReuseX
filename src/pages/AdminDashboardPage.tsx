import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import {
  adminResolveReport,
  adminSaveSubscriptionPlan,
  adminSetProductStatus,
  adminSetUserSuspended,
  fetchAdminDashboardData,
  seedStarterCatalogForAdmin,
  updateOrderStatus,
} from '../services/marketplaceService';
import type { Order, Product, ReportItem, SubscriptionPlan, UserProfile } from '../types/marketplace';

export const AdminDashboardPage: React.FC = () => {
  const { firebaseUser, isAdmin, signInWithGoogle } = useAuth();
  const { plans, refreshCatalog } = useCatalog();

  const [users, setUsers] = useState<UserProfile[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [subs, setSubs] = useState<{ subId: string; amount: number; status: string; planId: string }[]>([]);
  const [editablePlans, setEditablePlans] = useState<SubscriptionPlan[]>(plans);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState('');

  const loadAdmin = async () => {
    setLoading(true);
    try {
      const data = await fetchAdminDashboardData();
      setUsers(data.users);
      setProducts(data.products);
      setOrders(data.orders);
      setReports(data.reports);
      setSubs(data.subscriptions);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setEditablePlans(plans);
  }, [plans]);

  useEffect(() => {
    if (isAdmin) loadAdmin();
    else setLoading(false);
  }, [isAdmin]);

  if (!firebaseUser) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold">Admin Console</h1>
        <button type="button" onClick={signInWithGoogle} className="px-6 py-2.5 bg-[#14532D] text-white text-sm rounded-lg">
          Sign in with Admin Account
        </button>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-3">
        <h1 className="font-display text-2xl font-bold text-[#1A1D1B]">Restricted Access</h1>
        <p className="text-sm text-[#5C635E]">
          Only authorized ReUseX administrators can access platform moderation, revenue metrics, and subscription controls.
        </p>
      </div>
    );
  }

  const totalRevenue =
    orders.filter((o) => o.paymentStatus === 'verified').reduce((s, o) => s + (o.platformFee || 0), 0) +
    subs.reduce((s, x) => s + (x.amount || 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#1A1D1B]">Admin Control Center</h1>
          <p className="text-sm text-[#5C635E] mt-1">
            Platform governance, moderation, subscription pricing, and dispute resolution.
          </p>
        </div>
        <button
          type="button"
          onClick={async () => {
            await seedStarterCatalogForAdmin();
            await refreshCatalog();
            await loadAdmin();
            setStatusMsg('Starter marketplace catalog, product journeys, repair services, and subscription plans synced to Firestore.');
          }}
          className="px-4 py-2.5 bg-[#14532D] text-white text-xs font-medium rounded-lg hover:bg-[#166534]"
        >
          Sync Starter Catalog to Firestore
        </button>
      </div>

      {statusMsg && <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-[#14532D]">{statusMsg}</div>}

      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-white border border-[#E4E2DC] rounded-xl p-4">
          <p className="text-xs text-[#5C635E]">Registered Users</p>
          <p className="font-mono text-2xl font-bold mt-1 tabular-nums">{users.length}</p>
        </div>
        <div className="bg-white border border-[#E4E2DC] rounded-xl p-4">
          <p className="text-xs text-[#5C635E]">Total / Active Products</p>
          <p className="font-mono text-2xl font-bold mt-1 tabular-nums">
            {products.length} / {products.filter((p) => p.status === 'active').length}
          </p>
        </div>
        <div className="bg-white border border-[#E4E2DC] rounded-xl p-4">
          <p className="text-xs text-[#5C635E]">Orders / Completed</p>
          <p className="font-mono text-2xl font-bold mt-1 tabular-nums">
            {orders.length} / {orders.filter((o) => o.orderStatus === 'completed').length}
          </p>
        </div>
        <div className="bg-white border border-[#E4E2DC] rounded-xl p-4">
          <p className="text-xs text-[#5C635E]">Platform Revenue</p>
          <p className="font-mono text-2xl font-bold text-[#14532D] mt-1 tabular-nums">
            ₹{totalRevenue.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="bg-white border border-[#E4E2DC] rounded-xl p-4">
          <p className="text-xs text-[#5C635E]">Pending Reports</p>
          <p className="font-mono text-2xl font-bold text-amber-700 mt-1 tabular-nums">
            {reports.filter((r) => r.status === 'pending').length}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="h-48 bg-[#F3F2EE] rounded-xl animate-pulse" />
      ) : (
        <div className="space-y-8">
          {/* Subscription Plan Management */}
          <section className="bg-white border border-[#E4E2DC] rounded-xl p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-[#1A1D1B]">Subscription Plan Pricing & Features</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {editablePlans.map((plan, idx) => (
                <div key={plan.planId} className="border border-[#E4E2DC] rounded-xl p-4 space-y-3">
                  <p className="text-sm font-semibold text-[#1A1D1B]">{plan.name}</p>
                  <div>
                    <label className="block text-xs text-[#5C635E] mb-1">Price (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={plan.price}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setEditablePlans((prev) => prev.map((p, i) => (i === idx ? { ...p, price: val } : p)));
                      }}
                      className="w-full px-3 py-1.5 text-sm border border-[#E4E2DC] rounded-lg font-mono"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await adminSaveSubscriptionPlan(editablePlans[idx]);
                      await refreshCatalog();
                      setStatusMsg(`Updated ${plan.name} pricing to ₹${editablePlans[idx].price}.`);
                    }}
                    className="px-3 py-1.5 bg-[#14532D] text-white text-xs font-medium rounded-lg"
                  >
                    Save Plan
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Product Moderation */}
          <section className="bg-white border border-[#E4E2DC] rounded-xl p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-[#1A1D1B]">Product Moderation ({products.length})</h2>
            <div className="divide-y divide-[#F3F2EE]">
              {products.map((p) => (
                <div key={p.productId} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-xs text-[#14532D]">{p.productId} · {p.status}</p>
                    <p className="text-sm font-medium text-[#1A1D1B]">{p.title}</p>
                    <p className="text-xs text-[#5C635E]">Owner: {p.currentOwnerName} · Inspected: {p.sellerVerifiedInspection ? 'Yes' : 'No'}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await adminSetProductStatus(p.productId, 'active', true);
                        await loadAdmin();
                        await refreshCatalog();
                      }}
                      className="px-3 py-1.5 bg-[#14532D] text-white text-xs rounded-lg"
                    >
                      Approve & Verify Inspection
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await adminSetProductStatus(p.productId, 'suspended');
                        await loadAdmin();
                        await refreshCatalog();
                      }}
                      className="px-3 py-1.5 border border-red-200 text-red-700 text-xs rounded-lg"
                    >
                      Suspend
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Users & Reports */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="bg-white border border-[#E4E2DC] rounded-xl p-6 space-y-4">
              <h2 className="font-display text-lg font-semibold text-[#1A1D1B]">User Accounts ({users.length})</h2>
              <div className="divide-y divide-[#F3F2EE]">
                {users.map((u) => (
                  <div key={u.uid} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-[#1A1D1B]">{u.displayName}</p>
                      <p className="text-xs text-[#5C635E]">{u.activeRole} · {u.subscriptionTier} · {u.suspended ? 'Suspended' : 'Active'}</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await adminSetUserSuspended(u.uid, !u.suspended);
                        await loadAdmin();
                      }}
                      className="px-3 py-1.5 border border-[#E4E2DC] text-xs rounded-lg"
                    >
                      {u.suspended ? 'Activate' : 'Suspend'}
                    </button>
                  </div>
                ))}
              </div>
            </section>

            <section className="bg-white border border-[#E4E2DC] rounded-xl p-6 space-y-4">
              <h2 className="font-display text-lg font-semibold text-[#1A1D1B]">Reports & Disputes ({reports.length})</h2>
              {reports.length === 0 ? (
                <p className="text-sm text-[#5C635E]">No open reports.</p>
              ) : (
                <div className="divide-y divide-[#F3F2EE]">
                  {reports.map((r) => (
                    <div key={r.reportId} className="py-3 space-y-2">
                      <div className="flex justify-between text-xs">
                        <span className="font-mono text-[#1A1D1B]">{r.targetType}: {r.targetId}</span>
                        <span className="uppercase font-semibold">{r.status}</span>
                      </div>
                      <p className="text-sm text-[#5C635E]">{r.reason}</p>
                      {r.status === 'pending' && (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={async () => {
                              await adminResolveReport(r.reportId, 'resolved');
                              if (r.targetType === 'order') await updateOrderStatus(r.targetId, 'refunded');
                              await loadAdmin();
                            }}
                            className="px-3 py-1 bg-[#14532D] text-white text-xs rounded-lg"
                          >
                            Resolve
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await adminResolveReport(r.reportId, 'dismissed');
                              await loadAdmin();
                            }}
                            className="px-3 py-1 border border-[#E4E2DC] text-xs rounded-lg"
                          >
                            Dismiss
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  );
};
