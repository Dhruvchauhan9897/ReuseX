import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Heart,
  GitCommitHorizontal,
  MessageSquare,
  Wrench,
  Flag,
  AlertTriangle,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import {
  fetchProductById,
  fetchProductJourney,
  fetchReviewsForTarget,
  getOrCreateConversation,
  submitReport,
  submitReview,
} from '../services/marketplaceService';
import { STARTER_JOURNEYS } from '../data/catalogSeed';
import { MARKETPLACE_CATEGORIES } from '../data/categories';
import type { JourneyEvent, Product, Review } from '../types/marketplace';

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { products } = useCatalog();
  const { firebaseUser, profile, wishlistIds, toggleWishlist, signInWithGoogle } = useAuth();
  const { addToCart } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [journey, setJourney] = useState<JourneyEvent[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [activeImage, setActiveImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [feedbackMsg, setFeedbackMsg] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      if (!id) return;
      setLoading(true);
      const fromCatalog = products.find((p) => p.productId === id) || null;
      let loaded = fromCatalog;
      try {
        const live = await fetchProductById(id);
        if (live) loaded = live;
      } catch {
        // fallback to catalog item
      }
      if (!active) return;
      setProduct(loaded);

      try {
        const [evts, revs] = await Promise.all([
          fetchProductJourney(id),
          fetchReviewsForTarget('product', id),
        ]);
        if (!active) return;
        setJourney(evts.length > 0 ? evts : STARTER_JOURNEYS[id] || []);
        setReviews(revs);
      } catch {
        if (active) setJourney(STARTER_JOURNEYS[id] || []);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id, products]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="h-96 bg-[#F3F2EE] rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-[#1A1D1B]">Product not found</h1>
        <Link to="/explore" className="inline-block px-5 py-2.5 bg-[#14532D] text-white text-sm rounded-lg">
          Back to Marketplace
        </Link>
      </div>
    );
  }

  const isSaved = wishlistIds.includes(product.productId);
  const isOwner = firebaseUser?.uid === product.currentOwnerUid;
  const categoryName = MARKETPLACE_CATEGORIES.find((c) => c.id === product.categoryId)?.name || product.categoryId;

  const handleMessageSeller = async () => {
    if (!firebaseUser) {
      await signInWithGoogle();
      return;
    }
    if (isOwner) {
      setFeedbackMsg('You are the current owner of this product.');
      return;
    }
    const conv = await getOrCreateConversation({
      productId: product.productId,
      productTitle: product.title,
      buyerUid: firebaseUser.uid,
      sellerUid: product.currentOwnerUid,
    });
    navigate(`/messages?conv=${conv.conversationId}`);
  };

  const handleReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) {
      await signInWithGoogle();
      return;
    }
    if (reportReason.trim().length < 3) return;
    await submitReport({
      targetType: 'product',
      targetId: product.productId,
      reporterUid: firebaseUser.uid,
      reason: reportReason,
    });
    setReportOpen(false);
    setReportReason('');
    setFeedbackMsg('Report submitted to ReUseX moderation team.');
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !profile) {
      await signInWithGoogle();
      return;
    }
    if (reviewComment.trim().length < 2) return;
    await submitReview({
      targetType: 'product',
      targetId: product.productId,
      authorUid: firebaseUser.uid,
      authorName: profile.displayName,
      rating: reviewRating,
      comment: reviewComment,
      verifiedTransaction: false,
    });
    const revs = await fetchReviewsForTarget('product', product.productId);
    setReviews(revs);
    setReviewComment('');
    setFeedbackMsg('Review posted.');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      <div className="text-xs text-[#5C635E] flex items-center gap-2">
        <Link to="/explore" className="hover:text-[#1A1D1B]">Marketplace</Link>
        <span>/</span>
        <span>{categoryName}</span>
        <span>/</span>
        <span className="font-mono text-[#1A1D1B]">{product.productId}</span>
      </div>

      {feedbackMsg && (
        <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-[#14532D]">
          {feedbackMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Gallery */}
        <div className="lg:col-span-7 space-y-4">
          <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-[#E4E2DC] bg-[#F3F2EE]">
            <img
              src={product.images[activeImage] || product.images[0]}
              alt={product.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  className={`aspect-[4/3] rounded-lg overflow-hidden border ${
                    activeImage === i ? 'border-[#14532D] ring-2 ring-[#14532D]/20' : 'border-[#E4E2DC]'
                  }`}
                >
                  <img src={img} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {/* Description & Condition Disclosures */}
          <div className="bg-white border border-[#E4E2DC] rounded-xl p-6 space-y-6">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#1A1D1B] mb-2">Product Details</h2>
              <p className="text-sm text-[#1A1D1B] leading-relaxed">{product.description}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#F3F2EE] text-sm">
              <div>
                <p className="text-xs text-[#5C635E]">Brand & Model</p>
                <p className="font-medium text-[#1A1D1B]">{product.brand} · {product.model}</p>
              </div>
              <div>
                <p className="text-xs text-[#5C635E]">Working Status</p>
                <p className="font-medium text-[#1A1D1B]">{product.workingStatus}</p>
              </div>
              <div>
                <p className="text-xs text-[#5C635E]">Accessories Included</p>
                <p className="font-medium text-[#1A1D1B]">{product.accessoriesIncluded || 'None specified'}</p>
              </div>
              <div>
                <p className="text-xs text-[#5C635E]">Warranty Details</p>
                <p className="font-medium text-[#1A1D1B]">{product.warrantyDetails || 'None'}</p>
              </div>
            </div>

            {product.attributes && Object.keys(product.attributes).length > 0 && (
              <div className="pt-4 border-t border-[#F3F2EE]">
                <p className="text-xs font-medium text-[#5C635E] mb-3">Category Specifications</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  {Object.entries(product.attributes).map(([k, v]) => (
                    <div key={k} className="flex justify-between bg-[#FAF9F6] px-3 py-2 rounded-lg border border-[#E4E2DC]">
                      <span className="text-[#5C635E] capitalize">{k}</span>
                      <span className="font-medium text-[#1A1D1B]">{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Mandatory Defect & Inspection Transparency */}
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-amber-900">
                <AlertTriangle className="w-4 h-4 text-amber-700" />
                <span>Condition & Defect Disclosure</span>
              </div>
              <p className="text-sm text-amber-900">
                <strong>Damaged or missing components:</strong> {product.damagedComponents || 'No structural defects disclosed by seller.'}
              </p>
              {product.repairRequirements && (
                <p className="text-sm text-amber-900">
                  <strong>Repair requirements:</strong> {product.repairRequirements}
                </p>
              )}
              <p className="text-xs text-amber-800 pt-1">
                {product.sellerVerifiedInspection
                  ? 'Inspection note: Physical/technical inspection record attached.'
                  : 'Disclosure notice: Condition details above are seller-provided and have not been independently verified.'}
              </p>
            </div>
          </div>
        </div>

        {/* Right Contiguous Purchase Module */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
          <div className="bg-white border border-[#E4E2DC] rounded-xl p-6 space-y-5">
            <div className="flex items-center justify-between gap-2 text-xs text-[#5C635E]">
              <span className="font-mono font-semibold text-[#14532D]">{product.productId}</span>
              <span>{product.listingType === 'direct_premium' ? 'Direct Seller Listing' : 'Standard Resale'}</span>
            </div>

            <h1 className="font-display text-2xl font-bold text-[#1A1D1B] leading-snug">
              {product.title}
            </h1>

            <div className="flex items-center gap-2 text-xs text-[#5C635E]">
              <span>Condition: <strong className="text-[#1A1D1B]">{product.condition}</strong></span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{product.ownerCount} {product.ownerCount === 1 ? 'Owner' : 'Owners'}</span>
              <span aria-hidden="true">·</span>
              <span>{product.location}</span>
            </div>

            <div className="pt-3 border-t border-[#F3F2EE]">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-3xl font-bold text-[#1A1D1B] tabular-nums">
                  ₹{product.sellingPrice.toLocaleString('en-IN')}
                </span>
                {product.originalPrice && product.originalPrice > product.sellingPrice && (
                  <span className="font-mono text-sm text-[#5C635E] line-through tabular-nums">
                    ₹{product.originalPrice.toLocaleString('en-IN')}
                  </span>
                )}
              </div>
              <p className="text-xs text-[#5C635E] mt-1">
                Delivery: {product.deliveryOption === 'both' ? 'Shipping or Local Pickup' : product.deliveryOption === 'pickup' ? 'Local Pickup Only' : 'Platform Delivery'}
              </p>
            </div>

            {isOwner ? (
              <div className="space-y-3 pt-2">
                <p className="text-xs text-[#14532D] font-medium">You are the verified current owner of this Product ID.</p>
                <Link
                  to={`/product/${product.productId}/journey`}
                  className="block w-full text-center py-3 px-4 bg-[#14532D] text-white text-sm font-medium rounded-lg hover:bg-[#166534]"
                >
                  Manage Journey / Relist for Resale
                </Link>
              </div>
            ) : (
              <div className="space-y-3 pt-2">
                <button
                  type="button"
                  disabled={product.status !== 'active'}
                  onClick={() => {
                    addToCart(product);
                    navigate('/checkout');
                  }}
                  className="w-full py-3 px-4 bg-[#14532D] text-white text-sm font-medium rounded-lg hover:bg-[#166534] disabled:opacity-50 transition-colors"
                >
                  {product.status === 'active' ? 'Buy Now' : `Currently ${product.status}`}
                </button>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    disabled={product.status !== 'active'}
                    onClick={() => addToCart(product)}
                    className="py-2.5 px-4 bg-white border border-[#E4E2DC] text-[#1A1D1B] text-sm font-medium rounded-lg hover:bg-[#F3F2EE] disabled:opacity-50"
                  >
                    Add to Cart
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.productId)}
                    className="py-2.5 px-4 bg-white border border-[#E4E2DC] text-[#1A1D1B] text-sm font-medium rounded-lg hover:bg-[#F3F2EE] inline-flex items-center justify-center gap-1.5"
                  >
                    <Heart className={`w-4 h-4 ${isSaved ? 'fill-[#14532D] text-[#14532D]' : ''}`} />
                    <span>{isSaved ? 'Saved' : 'Wishlist'}</span>
                  </button>
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-[#F3F2EE] flex flex-col gap-2.5 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[#5C635E]">Current Seller</span>
                <span className="font-medium text-[#1A1D1B]">{product.currentOwnerName}</span>
              </div>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleMessageSeller}
                  className="flex-1 py-2 px-3 border border-[#E4E2DC] rounded-lg text-xs font-medium text-[#1A1D1B] hover:bg-[#F3F2EE] inline-flex items-center justify-center gap-1.5"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Message Seller</span>
                </button>
                <Link
                  to={`/repairs?productId=${product.productId}`}
                  className="flex-1 py-2 px-3 border border-[#E4E2DC] rounded-lg text-xs font-medium text-[#1A1D1B] hover:bg-[#F3F2EE] inline-flex items-center justify-center gap-1.5"
                >
                  <Wrench className="w-3.5 h-3.5" />
                  <span>Estimate Repair</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Product Journey Summary Card */}
          <div className="bg-[#F3F2EE] border border-[#E4E2DC] rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#1A1D1B]">
                <GitCommitHorizontal className="w-4 h-4 text-[#14532D]" />
                <span>Product Journey ({journey.length} events)</span>
              </div>
              <ShieldCheck className="w-4 h-4 text-[#14532D]" />
            </div>
            <p className="text-xs text-[#5C635E] leading-relaxed">
              Inspect original listing condition, previous owner transfers, and attached repair logs before buying. Previous owners’ private information remains confidential.
            </p>
            <Link
              to={`/product/${product.productId}/journey`}
              className="inline-block text-xs font-semibold text-[#14532D] hover:underline"
            >
              Open Full Visual Timeline →
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setReportOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs text-[#5C635E] hover:text-red-700"
          >
            <Flag className="w-3.5 h-3.5" />
            <span>Report suspicious or prohibited listing</span>
          </button>

          {reportOpen && (
            <form onSubmit={handleReport} className="bg-white border border-[#E4E2DC] rounded-xl p-4 space-y-3">
              <textarea
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                required
                placeholder="Describe counterfeit, stolen, hazardous, or misleading concern..."
                className="w-full p-2.5 text-xs border border-[#E4E2DC] rounded-lg"
                rows={3}
              />
              <button type="submit" className="px-4 py-2 bg-red-700 text-white text-xs font-medium rounded-lg">
                Submit Report
              </button>
            </form>
          )}
        </aside>
      </div>

      {/* Reviews Section */}
      <section className="bg-white border border-[#E4E2DC] rounded-xl p-6 space-y-6">
        <h2 className="font-display text-xl font-semibold text-[#1A1D1B]">
          Product & Seller Reviews ({reviews.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            {reviews.length === 0 ? (
              <p className="text-sm text-[#5C635E]">No reviews posted yet for this Product ID.</p>
            ) : (
              reviews.map((rev) => (
                <div key={rev.reviewId} className="border-b border-[#F3F2EE] pb-4 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-[#1A1D1B]">{rev.authorName}</span>
                    <span className="inline-flex items-center gap-1 font-mono text-xs text-[#14532D]">
                      <Star className="w-3.5 h-3.5 fill-[#14532D]" /> {rev.rating}/5
                    </span>
                  </div>
                  <p className="text-sm text-[#5C635E]">{rev.comment}</p>
                  {rev.verifiedTransaction && (
                    <p className="text-[11px] text-[#14532D] font-medium">Verified Platform Transaction</p>
                  )}
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleSubmitReview} className="space-y-3 bg-[#FAF9F6] p-4 rounded-xl border border-[#E4E2DC]">
            <h3 className="text-sm font-semibold text-[#1A1D1B]">Leave Feedback</h3>
            <select
              value={reviewRating}
              onChange={(e) => setReviewRating(Number(e.target.value))}
              className="w-full px-3 py-2 text-xs border border-[#E4E2DC] rounded-lg bg-white"
            >
              {[5, 4, 3, 2, 1].map((r) => (
                <option key={r} value={r}>{r} Stars</option>
              ))}
            </select>
            <textarea
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Share feedback on condition accuracy, communication, or repairs..."
              rows={3}
              className="w-full p-3 text-sm border border-[#E4E2DC] rounded-lg bg-white"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-[#14532D] text-white text-xs font-medium rounded-lg hover:bg-[#166534]"
            >
              Post Review
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};
