import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import {
  completeOrderAndTransferOwnership,
  fetchUserOrders,
  submitReport,
  updateOrderStatus,
} from '../services/marketplaceService';
import type { Order } from '../types/marketplace';

export const OrdersPage: React.FC = () => {
  const { firebaseUser, profile, signInWithGoogle } = useAuth();
  const { refreshCatalog } = useCatalog();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState('');
  const [errMsg, setErrMsg] = useState('');

  const loadOrders = async () => {
    if (!firebaseUser) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      setOrders(await fetchUserOrders(firebaseUser.uid));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firebaseUser]);

  if (!firebaseUser || !profile) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold">My Orders</h1>
        <p className="text-sm text-[#5C635E]">Sign in to track orders, verify deliveries, and complete ownership transfers.</p>
        <button type="button" onClick={signInWithGoogle} className="px-6 py-2.5 bg-[#14532D] text-white text-sm rounded-lg">
          Sign in with Google
        </button>
      </div>
    );
  }

  const handleConfirmDelivery = async (order: Order) => {
    setErrMsg('');
    setStatusMsg('');
    try {
      await completeOrderAndTransferOwnership(order, firebaseUser.uid, profile.displayName);
      setStatusMsg(`Order ${order.orderId} completed. Ownership of ${order.productId} transferred to your account!`);
      await refreshCatalog();
      await loadOrders();
    } catch (err) {
      setErrMsg(err instanceof Error ? err.message : 'Unable to complete ownership transfer.');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#1A1D1B]">My Orders & Ownership Transfers</h1>
        <p className="text-sm text-[#5C635E] mt-1">
          Ownership transfers atomically to the buyer’s Permanent Product ID ledger only after delivery confirmation.
        </p>
      </div>

      {statusMsg && <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-[#14532D]">{statusMsg}</div>}
      {errMsg && <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">{errMsg}</div>}

      {loading ? (
        <div className="h-48 bg-[#F3F2EE] rounded-xl animate-pulse" />
      ) : orders.length === 0 ? (
        <div className="bg-white border border-[#E4E2DC] rounded-xl p-10 text-center space-y-3">
          <p className="text-sm text-[#5C635E]">You have no purchase or sale orders yet.</p>
          <Link to="/explore" className="inline-block px-5 py-2 bg-[#14532D] text-white text-sm rounded-lg">
            Explore Marketplace
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((ord) => {
            const isBuyer = ord.buyerUid === firebaseUser.uid;
            return (
              <div key={ord.orderId} className="bg-white border border-[#E4E2DC] rounded-xl p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-xs text-[#5C635E]">
                      {ord.orderId} · {ord.productId} · {isBuyer ? 'Purchase' : 'Sale'}
                    </p>
                    <Link to={`/product/${ord.productId}`} className="font-display text-base font-semibold text-[#1A1D1B] hover:text-[#14532D]">
                      {ord.productTitle}
                    </Link>
                    <p className="text-xs text-[#5C635E] mt-0.5">
                      Payment: {ord.paymentStatus} · Status: <strong className="text-[#1A1D1B] uppercase">{ord.orderStatus}</strong>
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="font-mono text-lg font-bold text-[#1A1D1B] tabular-nums">
                      ₹{ord.amount.toLocaleString('en-IN')}
                    </p>
                    <p className="text-xs text-[#5C635E]">{ord.deliveryOption === 'pickup' ? 'Local Pickup' : 'Delivery'}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#F3F2EE]">
                  {isBuyer && ['confirmed', 'shipped', 'delivered'].includes(ord.orderStatus) && (
                    <button
                      type="button"
                      onClick={() => handleConfirmDelivery(ord)}
                      className="px-4 py-2 bg-[#14532D] text-white text-xs font-medium rounded-lg hover:bg-[#166534]"
                    >
                      Confirm Receipt & Transfer Ownership
                    </button>
                  )}

                  {isBuyer && ord.orderStatus === 'confirmed' && (
                    <button
                      type="button"
                      onClick={async () => {
                        await updateOrderStatus(ord.orderId, 'cancelled');
                        await loadOrders();
                      }}
                      className="px-3 py-2 border border-[#E4E2DC] text-xs font-medium rounded-lg"
                    >
                      Cancel Order
                    </button>
                  )}

                  {isBuyer && ['shipped', 'delivered'].includes(ord.orderStatus) && (
                    <button
                      type="button"
                      onClick={async () => {
                        await updateOrderStatus(ord.orderId, 'refund_requested');
                        await loadOrders();
                      }}
                      className="px-3 py-2 border border-[#E4E2DC] text-xs font-medium rounded-lg"
                    >
                      Request Refund
                    </button>
                  )}

                  {!['completed', 'refunded', 'cancelled'].includes(ord.orderStatus) && (
                    <button
                      type="button"
                      onClick={async () => {
                        await updateOrderStatus(ord.orderId, 'disputed');
                        await submitReport({
                          targetType: 'order',
                          targetId: ord.orderId,
                          reporterUid: firebaseUser.uid,
                          reason: `Order dispute opened by ${profile.displayName}`,
                        });
                        setStatusMsg(`Dispute opened for order ${ord.orderId}. Admin team notified.`);
                        await loadOrders();
                      }}
                      className="px-3 py-2 border border-red-200 text-red-700 text-xs font-medium rounded-lg"
                    >
                      Open Dispute
                    </button>
                  )}

                  <Link
                    to={`/product/${ord.productId}/journey`}
                    className="ml-auto text-xs font-medium text-[#14532D] hover:underline"
                  >
                    View Product Journey →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
