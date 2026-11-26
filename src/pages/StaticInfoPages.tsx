import React, { useState } from 'react';
import { Link } from 'react-router-dom';

export const AboutPage: React.FC = () => (
  <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
    <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1A1D1B]">About ReUseX</h1>
    <p className="text-base text-[#5C635E] leading-relaxed">
      ReUseX was built around one circular principle: <strong>One Product. Multiple Owners. Unlimited Resale. One Connected Journey.</strong>
    </p>
    <div className="bg-white border border-[#E4E2DC] rounded-xl p-6 space-y-4 text-sm text-[#1A1D1B] leading-relaxed">
      <p>
        Traditional resale platforms erase a product’s history every time it changes hands. On ReUseX, every item receives a permanent Product ID that preserves its original condition, repair logs, and verified ownership transfers across its entire lifespan—while keeping previous owners’ personal information confidential.
      </p>
      <p>
        Whether you are buying an affordable laptop, booking a repair technician, refurbishing vintage audio equipment, or passing an item to its fourth owner, ReUseX connects every step in one transparent ledger.
      </p>
    </div>
    <Link to="/explore" className="inline-block px-5 py-2.5 bg-[#14532D] text-white text-sm font-medium rounded-lg">
      Explore Marketplace
    </Link>
  </div>
);

export const ContactPage: React.FC = () => {
  const [sent, setSent] = useState(false);
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <h1 className="font-display text-3xl font-bold text-[#1A1D1B]">Contact Us</h1>
      <p className="text-sm text-[#5C635E]">Questions about orders, Product IDs, or partner repair workshops? Reach our support desk.</p>
      {sent ? (
        <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-[#14532D]">
          Thank you for reaching out. Our circular support team has logged your inquiry.
        </div>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} className="bg-white border border-[#E4E2DC] rounded-xl p-6 space-y-4">
          <input type="text" required placeholder="Full Name" className="w-full px-3.5 py-2.5 text-sm border border-[#E4E2DC] rounded-lg" />
          <input type="email" required placeholder="Email Address" className="w-full px-3.5 py-2.5 text-sm border border-[#E4E2DC] rounded-lg" />
          <textarea required rows={4} placeholder="How can we help?" className="w-full p-3.5 text-sm border border-[#E4E2DC] rounded-lg" />
          <button type="submit" className="px-6 py-2.5 bg-[#14532D] text-white text-sm font-medium rounded-lg">Send Message</button>
        </form>
      )}
    </div>
  );
};

export const HelpPage: React.FC = () => (
  <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
    <h1 className="font-display text-3xl font-bold text-[#1A1D1B]">Help & Support Center</h1>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="bg-white border border-[#E4E2DC] rounded-xl p-6 space-y-2">
        <h2 className="font-display text-lg font-semibold text-[#1A1D1B]">Permanent Product IDs</h2>
        <p className="text-sm text-[#5C635E]">Every product gets a unique RUX ID at first listing. Duplicate active listings for the same Product ID are automatically prevented.</p>
      </div>
      <div className="bg-white border border-[#E4E2DC] rounded-xl p-6 space-y-2">
        <h2 className="font-display text-lg font-semibold text-[#1A1D1B]">Ownership Transfers</h2>
        <p className="text-sm text-[#5C635E]">Ownership transfers only after server-verified payment and buyer delivery confirmation inside My Orders.</p>
      </div>
      <div className="bg-white border border-[#E4E2DC] rounded-xl p-6 space-y-2">
        <h2 className="font-display text-lg font-semibold text-[#1A1D1B]">Repair & Refurbishment Logs</h2>
        <p className="text-sm text-[#5C635E]">Completed repairs and damage reports append permanently to the Product Journey timeline and cannot be erased.</p>
      </div>
      <div className="bg-white border border-[#E4E2DC] rounded-xl p-6 space-y-2">
        <h2 className="font-display text-lg font-semibold text-[#1A1D1B]">Refunds & Disputes</h2>
        <p className="text-sm text-[#5C635E]">Buyers can request refunds or open disputes before order completion inside My Orders for Admin review.</p>
      </div>
    </div>
  </div>
);

export const PrivacyPage: React.FC = () => (
  <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
    <h1 className="font-display text-3xl font-bold text-[#1A1D1B]">Privacy Policy</h1>
    <div className="bg-white border border-[#E4E2DC] rounded-xl p-6 space-y-4 text-sm text-[#5C635E] leading-relaxed">
      <p><strong className="text-[#1A1D1B]">Previous Owner Confidentiality:</strong> Product Journey timelines display anonymized owner indices (e.g., Owner #1, Owner #2) and never expose past owners’ emails, phone numbers, or home addresses.</p>
      <p><strong className="text-[#1A1D1B]">Isolated Private Data:</strong> Personal contact details and shipping addresses are stored in owner-restricted subcollections and order records accessible solely to transaction counterparties and authorized administrators.</p>
      <p><strong className="text-[#1A1D1B]">Payment Security:</strong> ReUseX never stores raw credit/debit card details. All transactions are verified via Razorpay HMAC signatures.</p>
    </div>
  </div>
);

export const TermsPage: React.FC = () => (
  <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
    <h1 className="font-display text-3xl font-bold text-[#1A1D1B]">Terms & Conditions</h1>
    <div className="bg-white border border-[#E4E2DC] rounded-xl p-6 space-y-4 text-sm text-[#5C635E] leading-relaxed">
      <p><strong className="text-[#1A1D1B]">Permitted Goods Only:</strong> Illegal, stolen, counterfeit, hazardous, or prohibited goods are strictly forbidden and blocked from listing.</p>
      <p><strong className="text-[#1A1D1B]">Condition Disclosures:</strong> Sellers must truthfully disclose defects, missing parts, and working status. Seller-provided descriptions are not labeled as independently verified unless an inspection has been recorded.</p>
      <p><strong className="text-[#1A1D1B]">Subscriptions:</strong> Paid plans unlock direct-to-customer tools and analytics for any eligible owner. Subscriptions do not guarantee a sale.</p>
    </div>
  </div>
);
