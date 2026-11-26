import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Wrench, GitCommitHorizontal, ShieldCheck, ChevronDown } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { MARKETPLACE_CATEGORIES } from '../data/categories';
import { ProductCard } from '../components/ProductCard';

const FAQS = [
  {
    q: 'How does the Permanent Product ID work?',
    a: 'Every item listed on ReUseX receives a unique, permanent ID (for example RUX-8421-LP). Its original condition, ownership transfers, repair records, and damage disclosures stay linked to that ID forever.',
  },
  {
    q: 'Is there a limit on how many times a product can be resold?',
    a: 'No. Owner 1 sells to Owner 2, who can use, repair, refurbish, and resell to Owner 3, Owner 4, and every future owner with no cap on resales.',
  },
  {
    q: 'When does ownership transfer to a buyer?',
    a: 'Ownership transfers atomically only after payment is verified and the order reaches delivery completion according to platform rules. Self-purchases and duplicate active listings are blocked.',
  },
  {
    q: 'Can any owner subscribe to the Premium Plan?',
    a: 'Yes. Original sellers, second owners, third owners, and future resellers can subscribe to unlock direct-to-customer selling tools. Subscription provides selling tools and does not guarantee a sale.',
  },
];

export const HomePage: React.FC = () => {
  const { t } = useTranslation();
  const { products, repairServices, plans } = useCatalog();
  const [activeTab, setActiveTab] = useState<'recent' | 'trending' | 'deals' | 'refurbished'>('recent');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const activeProducts = products.filter((p) => p.status === 'active');

  const showcasedProducts = [...activeProducts]
    .sort((a, b) => {
      if (activeTab === 'trending') return (b.viewsCount || 0) - (a.viewsCount || 0);
      if (activeTab === 'deals') return (b.dealScore || 0) - (a.dealScore || 0);
      if (activeTab === 'refurbished') {
        return (b.condition === 'Refurbished' ? 1 : 0) - (a.condition === 'Refurbished' ? 1 : 0);
      }
      return 0;
    })
    .slice(0, 6);

  return (
    <div className="space-y-24">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 sm:pt-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <p className="text-xs font-medium tracking-wide text-[#14532D]">
              {t('hero.tagline')}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#1A1D1B] leading-[1.1] text-balance">
              {t('hero.heading')}
            </h1>
            <p className="text-base sm:text-lg text-[#5C635E] max-w-xl leading-relaxed">
              {t('hero.subheading')} {t('hero.usp')}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#14532D] text-white text-sm font-medium rounded-lg hover:bg-[#166534] transition-colors whitespace-nowrap"
              >
                <span>{t('hero.exploreCta')}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/sell"
                className="inline-flex items-center gap-2 px-6 py-3 bg-white border border-[#E4E2DC] text-[#1A1D1B] text-sm font-medium rounded-lg hover:bg-[#F3F2EE] transition-colors whitespace-nowrap"
              >
                <span>{t('hero.sellCta')}</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[320px] rounded-2xl overflow-hidden border border-[#E4E2DC] bg-[#F3F2EE]">
              <img
                src="/src/assets/images/hero_reusex_showcase_1795673630526.jpg"
                alt="Refurbished everyday products including laptop, film camera, espresso maker, and commuter bicycle"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-6 border-t border-b border-[#E4E2DC] py-6">
          <div>
            <p className="font-mono text-2xl font-semibold text-[#1A1D1B] tabular-nums">16</p>
            <p className="text-xs text-[#5C635E] mt-1">Supported Product Categories</p>
          </div>
          <div>
            <p className="font-mono text-2xl font-semibold text-[#1A1D1B] tabular-nums">Unlimited</p>
            <p className="text-xs text-[#5C635E] mt-1">Verified Ownership Transfers</p>
          </div>
          <div>
            <p className="font-mono text-2xl font-semibold text-[#1A1D1B] tabular-nums">24</p>
            <p className="text-xs text-[#5C635E] mt-1">Supported Marketplace Languages</p>
          </div>
          <div>
            <p className="font-mono text-2xl font-semibold text-[#14532D] tabular-nums">100%</p>
            <p className="text-xs text-[#5C635E] mt-1">Immutable Repair & Damage History</p>
          </div>
        </div>
      </section>

      {/* Featured & Filterable Marketplace Collection */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1A1D1B]">
              Circular Marketplace Collection
            </h2>
            <p className="text-sm text-[#5C635E] mt-1">
              Every listing carries a permanent Product ID, transparent condition disclosure, and full ownership timeline.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#F3F2EE] rounded-lg self-start sm:self-auto overflow-x-auto max-w-full">
            {(
              [
                { id: 'recent', label: 'Recently Listed' },
                { id: 'trending', label: 'Trending' },
                { id: 'deals', label: 'Best Deals' },
                { id: 'refurbished', label: 'Refurbished' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === tab.id
                    ? 'bg-white text-[#1A1D1B] shadow-sm'
                    : 'text-[#5C635E] hover:text-[#1A1D1B]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {showcasedProducts.map((product) => (
            <ProductCard key={product.productId} product={product} />
          ))}
        </div>

        <div className="flex justify-center pt-2">
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#E4E2DC] bg-white rounded-lg text-sm font-medium text-[#1A1D1B] hover:bg-[#F3F2EE] transition-colors"
          >
            <span>Browse All Listings</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1A1D1B]">
              Popular Categories
            </h2>
            <p className="text-sm text-[#5C635E] mt-1">
              From daily electronics and bicycles to industrial tools and apparel.
            </p>
          </div>
          <Link to="/categories" className="text-sm font-medium text-[#14532D] hover:underline whitespace-nowrap">
            View all 16
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {MARKETPLACE_CATEGORIES.slice(0, 8).map((cat, idx) => (
            <Link
              key={cat.id}
              to={`/explore?category=${cat.id}`}
              className="bg-white border border-[#E4E2DC] rounded-xl p-4 hover:border-[#14532D] transition-colors flex flex-col justify-between gap-3"
            >
              <span className="font-mono text-xs text-[#5C635E] tabular-nums">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <div>
                <h3 className="text-sm font-semibold text-[#1A1D1B]">{cat.name}</h3>
                <p className="text-xs text-[#5C635E] mt-1 truncate">
                  {cat.subcategories.slice(0, 2).join(' · ')}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* How ReUseX Works & Unlimited Resale Journey */}
      <section id="how-it-works" className="bg-[#F3F2EE] border-y border-[#E4E2DC] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1A1D1B]">
              One Product. Multiple Owners. Unlimited Resale.
            </h2>
            <p className="text-sm text-[#5C635E] mt-2 leading-relaxed">
              Every product gets an immutable passport that records repairs, condition changes, and verified ownership transfers across its entire lifespan while keeping previous owners’ personal details private.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white border border-[#E4E2DC] rounded-xl p-6 space-y-3">
              <GitCommitHorizontal className="w-5 h-5 text-[#14532D]" />
              <h3 className="font-display text-base font-semibold text-[#1A1D1B]">01. Permanent Product ID</h3>
              <p className="text-sm text-[#5C635E] leading-relaxed">
                Owner #1 lists an item and generates a permanent ID (RUX-XXXX) with original condition and defect disclosures.
              </p>
            </div>
            <div className="bg-white border border-[#E4E2DC] rounded-xl p-6 space-y-3">
              <ShieldCheck className="w-5 h-5 text-[#14532D]" />
              <h3 className="font-display text-base font-semibold text-[#1A1D1B]">02. Verified Transfer</h3>
              <p className="text-sm text-[#5C635E] leading-relaxed">
                Owner #2 buys through verified checkout. Ownership transfers only after payment and delivery rules are met.
              </p>
            </div>
            <div className="bg-white border border-[#E4E2DC] rounded-xl p-6 space-y-3">
              <Wrench className="w-5 h-5 text-[#14532D]" />
              <h3 className="font-display text-base font-semibold text-[#1A1D1B]">03. Repair & Refurbish</h3>
              <p className="text-sm text-[#5C635E] leading-relaxed">
                Partner repairers or owners attach permanent repair logs and before/after images directly to the Product ID.
              </p>
            </div>
            <div className="bg-white border border-[#E4E2DC] rounded-xl p-6 space-y-3">
              <ArrowRight className="w-5 h-5 text-[#14532D]" />
              <h3 className="font-display text-base font-semibold text-[#1A1D1B]">04. Unlimited Resales</h3>
              <p className="text-sm text-[#5C635E] leading-relaxed">
                Owner #2, #3, #4 and beyond can relist the exact same Product ID with zero cap on future owners.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Repair Services Spotlight */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-[#E4E2DC] bg-[#F3F2EE]">
            <img
              src="/src/assets/images/repair_artisan_workbench_1795673633532.jpg"
              alt="Technician repairing audio electronics at workbench"
              referrerPolicy="no-referrer"
              className="w-full h-80 object-cover"
            />
          </div>
          <div className="lg:col-span-7 space-y-5">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1A1D1B]">
              Verified Repair & Refurbishment Guilds
            </h2>
            <p className="text-sm text-[#5C635E] leading-relaxed">
              Need a battery replacement, bicycle drivetrain overhaul, or espresso boiler descaling before reselling? Book a repair partner and attach the completed service record permanently to your product journey.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {repairServices.slice(0, 3).map((svc) => (
                <Link
                  key={svc.serviceId}
                  to={`/repairs/${svc.serviceId}`}
                  className="bg-white border border-[#E4E2DC] rounded-xl p-4 hover:border-[#14532D] transition-colors"
                >
                  <p className="text-sm font-semibold text-[#1A1D1B] line-clamp-1">{svc.shopName}</p>
                  <p className="text-xs text-[#5C635E] mt-1">{svc.location}</p>
                  <p className="font-mono text-xs font-semibold text-[#14532D] mt-2 tabular-nums">
                    From ₹{svc.basePrice.toLocaleString('en-IN')}
                  </p>
                </Link>
              ))}
            </div>
            <Link
              to="/repairs"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#14532D] hover:underline"
            >
              <span>Explore Repair Services</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Membership Plans & Customer Reviews */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1A1D1B]">
              {t('subscriptions.title')}
            </h2>
            <p className="text-sm text-[#5C635E] mt-1">{t('subscriptions.subtitle')}</p>
          </div>
          <Link to="/subscriptions" className="text-sm font-medium text-[#14532D] hover:underline">
            Compare full benefits
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <div key={plan.planId} className="bg-white border border-[#E4E2DC] rounded-xl p-6 flex flex-col justify-between gap-6">
              <div>
                <h3 className="font-display text-lg font-semibold text-[#1A1D1B]">{plan.name}</h3>
                <div className="mt-3 flex items-baseline gap-1.5">
                  <span className="font-mono text-3xl font-bold text-[#1A1D1B] tabular-nums">
                    ₹{plan.price}
                  </span>
                  <span className="text-xs text-[#5C635E]">{plan.billingCycle}</span>
                </div>
                <ul className="mt-5 space-y-2.5 text-sm text-[#5C635E]">
                  {plan.features.slice(0, 4).map((feat, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-[#14532D] font-bold">·</span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                to="/subscriptions"
                className={`text-center py-2.5 px-4 rounded-lg text-sm font-medium transition-colors ${
                  plan.planId === 'yearly'
                    ? 'bg-[#14532D] text-white hover:bg-[#166534]'
                    : 'bg-[#F3F2EE] text-[#1A1D1B] hover:bg-[#E4E2DC]'
                }`}
              >
                {plan.price === 0 ? 'Included Free' : 'Upgrade Plan'}
              </Link>
            </div>
          ))}
        </div>

        {/* Testimonials adjacent to value claims */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
          <div className="bg-white border border-[#E4E2DC] rounded-xl p-6 space-y-3">
            <p className="text-sm text-[#1A1D1B] leading-relaxed">
              “Bought a 2nd-owner commuter bike, replaced the chain through CycleWorks, and resold it 14 months later with the full service log attached.”
            </p>
            <p className="text-xs text-[#5C635E]">Meera Kulkarni · Verified Reseller, Pune</p>
          </div>
          <div className="bg-white border border-[#E4E2DC] rounded-xl p-6 space-y-3">
            <p className="text-sm text-[#1A1D1B] leading-relaxed">
              “Seeing the actual worn-stylus disclosure and three previous owner transfers gave me confidence to buy and refurbish the turntable myself.”
            </p>
            <p className="text-xs text-[#5C635E]">Karthik Rajagopal · Audio Collector, Chennai</p>
          </div>
          <div className="bg-white border border-[#E4E2DC] rounded-xl p-6 space-y-3">
            <p className="text-sm text-[#1A1D1B] leading-relaxed">
              “Every repair job we complete appends directly to the product’s permanent ID, helping honest resellers prove real workmanship.”
            </p>
            <p className="text-xs text-[#5C635E]">Siddharth Nair · VoltCare Lab, Bengaluru</p>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 space-y-6">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1A1D1B] text-center">
          Frequently Asked Questions
        </h2>
        <div className="divide-y divide-[#E4E2DC] bg-white border border-[#E4E2DC] rounded-xl">
          {FAQS.map((item, idx) => (
            <div key={idx} className="p-5">
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full flex items-center justify-between gap-4 text-left font-medium text-[#1A1D1B]"
              >
                <span className="text-sm sm:text-base">{item.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#5C635E] transition-transform shrink-0 ${
                    openFaq === idx ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {openFaq === idx && (
                <p className="mt-3 text-sm text-[#5C635E] leading-relaxed">{item.a}</p>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
