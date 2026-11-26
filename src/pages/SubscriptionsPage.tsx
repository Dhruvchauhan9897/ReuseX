import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { activateUserSubscription } from '../services/marketplaceService';
import type { SubscriptionPlan } from '../types/marketplace';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

async function loadRazorpayScript(): Promise<boolean> {
  if (window.Razorpay) return true;
  return new Promise((resolve) => {
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

export const SubscriptionsPage: React.FC = () => {
  const { firebaseUser, profile, getIdToken, refreshProfile, signInWithGoogle } = useAuth();
  const { plans } = useCatalog();
  const [razorpayConfigured, setRazorpayConfigured] = useState<boolean | null>(null);
  const [statusMsg, setStatusMsg] = useState('');
  const [errMsg, setErrMsg] = useState('');
  const [busyPlan, setBusyPlan] = useState<string | null>(null);

  useEffect(() => {
    axios.get('/api/payments/config').then((r) => {
      setRazorpayConfigured(Boolean(r.data?.razorpayConfigured));
    }).catch(() => setRazorpayConfigured(false));
  }, []);

  const handleSelectPlan = async (plan: SubscriptionPlan) => {
    if (!firebaseUser || !profile) {
      await signInWithGoogle();
      return;
    }
    setErrMsg('');
    setStatusMsg('');
    if (plan.price === 0) {
      await activateUserSubscription({ uid: firebaseUser.uid, plan, paymentId: 'free_tier' });
      await refreshProfile();
      setStatusMsg('Free Circular Plan is active on your account.');
      return;
    }

    setBusyPlan(plan.planId);
    try {
      const token = await getIdToken();
      const orderRes = await axios.post(
        '/api/payments/razorpay/create-order',
        { amountInr: plan.price, receipt: `sub_${plan.planId}_${Date.now()}` },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const { order, keyId } = orderRes.data;
      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        setErrMsg('Unable to load Razorpay Checkout script. Please check network connectivity.');
        setBusyPlan(null);
        return;
      }

      const rzp = new window.Razorpay({
        key: keyId,
        amount: order.amount,
        currency: order.currency,
        name: 'ReUseX Membership',
        description: plan.name,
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
          if (verifyRes.data?.verified) {
            await activateUserSubscription({
              uid: firebaseUser.uid,
              plan,
              paymentId: resp.razorpay_payment_id,
            });
            await refreshProfile();
            setStatusMsg(`${plan.name} activated after verified Razorpay payment!`);
          }
        },
        prefill: { name: profile.displayName, email: firebaseUser.email || '' },
        theme: { color: '#14532D' },
      });
      rzp.open();
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.data?.code === 'RAZORPAY_NOT_CONFIGURED') {
        setErrMsg(
          'Razorpay Test Mode keys (RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET) are not configured in server Secrets yet. Add them in Settings -> Secrets to enable live test-mode subscription checkout.'
        );
      } else {
        setErrMsg(err instanceof Error ? err.message : 'Unable to start Razorpay checkout.');
      }
    } finally {
      setBusyPlan(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div className="max-w-2xl space-y-2">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1A1D1B]">
          Free & Premium Membership Plans
        </h1>
        <p className="text-sm text-[#5C635E] leading-relaxed">
          Any eligible owner — original seller, second owner, third owner, or future reseller — can subscribe to unlock direct-to-customer selling privileges. Premium tools assist your listings and do not guarantee a sale.
        </p>
        {profile && (
          <p className="text-xs font-mono text-[#14532D]">
            Current Active Tier: {profile.subscriptionTier.toUpperCase()}
          </p>
        )}
      </div>

      {razorpayConfigured === false && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
          <strong>Razorpay Test Mode Setup Notice:</strong> Paid plan upgrades require{' '}
          <code className="font-mono">RAZORPAY_KEY_ID</code> and{' '}
          <code className="font-mono">RAZORPAY_KEY_SECRET</code> configured in your server environment secrets. Free Plan remains available immediately.
        </div>
      )}

      {statusMsg && <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-[#14532D]">{statusMsg}</div>}
      {errMsg && <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">{errMsg}</div>}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => {
          const isCurrent = profile?.subscriptionTier === plan.planId;
          return (
            <div key={plan.planId} className="bg-white border border-[#E4E2DC] rounded-2xl p-7 flex flex-col justify-between gap-6">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#1A1D1B]">{plan.name}</h2>
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="font-mono text-4xl font-bold text-[#1A1D1B] tabular-nums">
                    ₹{plan.price}
                  </span>
                  <span className="text-xs text-[#5C635E]">{plan.billingCycle}</span>
                </div>
                <ul className="mt-6 space-y-3 text-sm text-[#5C635E]">
                  {plan.features.map((feat, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-[#14532D] font-bold">·</span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                disabled={isCurrent || busyPlan === plan.planId}
                onClick={() => handleSelectPlan(plan)}
                className={`w-full py-3 px-4 rounded-lg text-sm font-medium transition-colors ${
                  isCurrent
                    ? 'bg-[#F3F2EE] text-[#5C635E] cursor-default'
                    : plan.planId === 'yearly'
                      ? 'bg-[#14532D] text-white hover:bg-[#166534]'
                      : 'bg-white border border-[#E4E2DC] text-[#1A1D1B] hover:bg-[#F3F2EE]'
                }`}
              >
                {isCurrent
                  ? 'Current Plan'
                  : busyPlan === plan.planId
                    ? 'Opening Checkout...'
                    : plan.price === 0
                      ? 'Select Free Plan'
                      : `Subscribe for ₹${plan.price}`}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
