import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ShieldCheck, Lock } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { createPurchaseOrder } from '../services/marketplaceService';

async function loadRazorpayCheckout(): Promise<boolean> {
  if (window.Razorpay) return true;
  return new Promise((resolve) => {
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

export const CheckoutPage: React.FC = () => {
  const { items, subtotal, clearCart, removeFromCart } = useCart();
  const { firebaseUser, profile, getIdToken, signInWithGoogle } = useAuth();
  const navigate = useNavigate();

  const [deliveryOption, setDeliveryOption] = useState<'delivery' | 'pickup'>('delivery');
  const [shippingAddress, setShippingAddress] = useState('');
  const [razorpayConfigured, setRazorpayConfigured] = useState<boolean | null>(null);
  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const platformFeePercent = 3;
  const platformFee = Math.round((subtotal * platformFeePercent) / 100);
  const grandTotal = subtotal + platformFee;

  useEffect(() => {
    axios.get('/api/payments/config').then((r) => {
      setRazorpayConfigured(Boolean(r.data?.razorpayConfigured));
    }).catch(() => setRazorpayConfigured(false));
  }, []);

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-[#1A1D1B]">Your Bag is Empty</h1>
        <p className="text-sm text-[#5C635E]">Add a product from the marketplace before proceeding to payment.</p>
        <Link to="/explore" className="inline-block px-6 py-2.5 bg-[#14532D] text-white text-sm rounded-lg">
          Explore Marketplace
        </Link>
      </div>
    );
  }

  const handlePayNow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !profile) {
      await signInWithGoogle();
      return;
    }
    if (deliveryOption === 'delivery' && shippingAddress.trim().length < 6) {
      setErrorMsg('Please enter a complete shipping address.');
      return;
    }
    const selfOwned = items.find((p) => p.currentOwnerUid === firebaseUser.uid);
    if (selfOwned) {
      setErrorMsg(`Self-purchase blocked: you already own ${selfOwned.productId}.`);
      return;
    }

    setErrorMsg('');
    setProcessing(true);
    try {
      const token = await getIdToken();
      const orderRes = await axios.post(
        '/api/payments/razorpay/create-order',
        {
          amountInr: grandTotal,
          receipt: `ord_${Date.now()}`,
          notes: { productIds: items.map((i) => i.productId).join(',') },
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const { order, keyId } = orderRes.data;
      const scriptReady = await loadRazorpayCheckout();
      if (!scriptReady || !window.Razorpay) {
        setErrorMsg('Razorpay Checkout script failed to load.');
        setProcessing(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: keyId,
        amount: order.amount,
        currency: order.currency,
        name: 'ReUseX Marketplace',
        description: `${items.length} item(s) — Verified Escrow Checkout`,
        order_id: order.id,
        handler: async (resp: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verifyRes = await axios.post(
            '/api/payments/razorpay/verify',
            resp,
            { headers: { Authorization: `Bearer ${token}` } }
          );
          if (!verifyRes.data?.verified) {
            setErrorMsg('Payment signature verification failed.');
            return;
          }
          for (const product of items) {
            await createPurchaseOrder({
              product,
              buyerUid: firebaseUser.uid,
              buyerName: profile.displayName,
              deliveryOption,
              shippingAddress: deliveryOption === 'pickup' ? 'Local Pickup' : shippingAddress.trim(),
              platformFeePercent,
              razorpayOrderId: resp.razorpay_order_id,
              razorpayPaymentId: resp.razorpay_payment_id,
            });
          }
          clearCart();
          navigate('/orders');
        },
        prefill: {
          name: profile.displayName,
          email: firebaseUser.email || '',
        },
        theme: { color: '#14532D' },
      });

      rzp.open();
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.data?.code === 'RAZORPAY_NOT_CONFIGURED') {
        setErrorMsg(
          'Razorpay Test Mode keys (RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET) are not configured in server Secrets. Please add your Razorpay Test Keys in Settings -> Secrets so real server-verified payment checkout can run.'
        );
      } else {
        setErrorMsg(err instanceof Error ? err.message : 'Unable to initiate Razorpay payment.');
      }
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#1A1D1B]">Order Summary & Payment</h1>
        <p className="text-sm text-[#5C635E] mt-1">
          Payments are verified server-side via Razorpay HMAC signature checks. Raw card details are never stored on ReUseX.
        </p>
      </div>

      {razorpayConfigured === false && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
          <strong>Razorpay Test Mode Configuration Required:</strong> Configure{' '}
          <code className="font-mono">RAZORPAY_KEY_ID</code> and{' '}
          <code className="font-mono">RAZORPAY_KEY_SECRET</code> in environment secrets to complete live test-mode payments. Ownership transfers never occur without verified payment.
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">{errorMsg}</div>
      )}

      <form onSubmit={handlePayNow} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-[#E4E2DC] rounded-xl p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-[#1A1D1B]">Items in Order</h2>
            <div className="divide-y divide-[#F3F2EE]">
              {items.map((item) => (
                <div key={item.productId} className="py-3 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <img src={item.images[0]} alt={item.title} referrerPolicy="no-referrer" className="w-16 h-12 rounded-lg object-cover bg-[#F3F2EE]" />
                    <div className="min-w-0">
                      <p className="font-mono text-xs text-[#14532D]">{item.productId}</p>
                      <p className="text-sm font-medium text-[#1A1D1B] truncate">{item.title}</p>
                      <p className="text-xs text-[#5C635E]">{item.condition} · Seller: {item.currentOwnerName}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono text-sm font-semibold text-[#1A1D1B] tabular-nums">
                      ₹{item.sellingPrice.toLocaleString('en-IN')}
                    </p>
                    <button type="button" onClick={() => removeFromCart(item.productId)} className="text-xs text-red-600 hover:underline">
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-[#E4E2DC] rounded-xl p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-[#1A1D1B]">Delivery & Address</h2>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setDeliveryOption('delivery')}
                className={`py-2.5 px-4 rounded-lg text-sm font-medium border ${
                  deliveryOption === 'delivery' ? 'bg-[#14532D] text-white border-[#14532D]' : 'bg-white border-[#E4E2DC]'
                }`}
              >
                Platform Delivery
              </button>
              <button
                type="button"
                onClick={() => setDeliveryOption('pickup')}
                className={`py-2.5 px-4 rounded-lg text-sm font-medium border ${
                  deliveryOption === 'pickup' ? 'bg-[#14532D] text-white border-[#14532D]' : 'bg-white border-[#E4E2DC]'
                }`}
              >
                Local Pickup
              </button>
            </div>
            {deliveryOption === 'delivery' && (
              <div>
                <label className="block text-xs font-medium text-[#5C635E] mb-1">Shipping Address *</label>
                <textarea
                  rows={3}
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="House/Flat No, Street, City, State, PIN Code"
                  className="w-full p-3 text-sm border border-[#E4E2DC] rounded-lg"
                />
              </div>
            )}
          </div>
        </div>

        <aside className="lg:col-span-5 bg-white border border-[#E4E2DC] rounded-xl p-6 space-y-5">
          <h2 className="font-display text-lg font-semibold text-[#1A1D1B]">Payment Breakdown</h2>
          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between text-[#5C635E]">
              <span>Items Subtotal</span>
              <span className="font-mono text-[#1A1D1B] tabular-nums">₹{subtotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-[#5C635E]">
              <span>Escrow & Verification Fee ({platformFeePercent}%)</span>
              <span className="font-mono text-[#1A1D1B] tabular-nums">₹{platformFee.toLocaleString('en-IN')}</span>
            </div>
            <div className="pt-3 border-t border-[#E4E2DC] flex justify-between font-semibold text-base text-[#1A1D1B]">
              <span>Total Payable</span>
              <span className="font-mono tabular-nums">₹{grandTotal.toLocaleString('en-IN')}</span>
            </div>
          </div>

          <div className="p-3.5 rounded-lg bg-[#F3F2EE] text-xs text-[#5C635E] flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-[#14532D] shrink-0 mt-0.5" />
            <span>
              Ownership transfers permanently to your account only after delivery confirmation.
            </span>
          </div>

          <button
            type="submit"
            disabled={processing}
            className="w-full py-3 px-4 bg-[#14532D] text-white text-sm font-medium rounded-lg hover:bg-[#166534] disabled:opacity-50 inline-flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" />
            <span>{processing ? 'Connecting Razorpay...' : `Pay ₹${grandTotal.toLocaleString('en-IN')} via Razorpay (Test)`}</span>
          </button>
        </aside>
      </form>
    </div>
  );
};
