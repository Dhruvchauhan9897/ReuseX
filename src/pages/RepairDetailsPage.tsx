import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Star, Wrench } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { useAuth } from '../context/AuthContext';
import { fetchReviewsForTarget, submitReview } from '../services/marketplaceService';
import { MARKETPLACE_CATEGORIES } from '../data/categories';
import type { Review } from '../types/marketplace';

export const RepairDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { repairServices } = useCatalog();
  const { firebaseUser, profile, signInWithGoogle } = useAuth();

  const service = repairServices.find((s) => s.serviceId === id);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  useEffect(() => {
    if (!id) return;
    fetchReviewsForTarget('repairer', id).then(setReviews);
  }, [id]);

  if (!service) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold">Repair Service Not Found</h1>
        <Link to="/repairs" className="text-sm text-[#14532D] hover:underline">Back to Repair Services</Link>
      </div>
    );
  }

  const handleReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !profile) {
      await signInWithGoogle();
      return;
    }
    if (!comment.trim()) return;
    await submitReview({
      targetType: 'repairer',
      targetId: service.serviceId,
      authorUid: firebaseUser.uid,
      authorName: profile.displayName,
      rating,
      comment,
      verifiedTransaction: false,
    });
    setComment('');
    setReviews(await fetchReviewsForTarget('repairer', service.serviceId));
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <Link to="/repairs" className="inline-flex items-center gap-1.5 text-xs text-[#5C635E] hover:text-[#1A1D1B]">
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>All Repair Services</span>
      </Link>

      <div className="bg-white border border-[#E4E2DC] rounded-xl overflow-hidden grid grid-cols-1 md:grid-cols-12">
        <div className="md:col-span-5 bg-[#F3F2EE]">
          <img
            src={service.image || '/src/assets/images/repair_artisan_workbench_1795673633532.jpg'}
            alt={service.shopName}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover min-h-[260px]"
          />
        </div>
        <div className="md:col-span-7 p-6 sm:p-8 space-y-4">
          <div className="flex items-center justify-between text-xs text-[#5C635E]">
            <span>{service.location}</span>
            <span className="inline-flex items-center gap-1 font-mono text-[#14532D] font-semibold">
              <Star className="w-3.5 h-3.5 fill-[#14532D]" /> {service.rating || 5.0} ({service.reviewCount || 0} reviews)
            </span>
          </div>
          <h1 className="font-display text-2xl font-bold text-[#1A1D1B]">{service.shopName}</h1>
          <p className="text-sm text-[#5C635E]">
            Typical Turnaround: <strong className="text-[#1A1D1B]">{service.turnaroundDays || 3} days</strong> · Starting Inspection Fee:{' '}
            <strong className="font-mono text-[#1A1D1B]">₹{service.basePrice.toLocaleString('en-IN')}</strong>
          </p>

          <div>
            <p className="text-xs font-semibold text-[#1A1D1B] mb-2">Covered Categories</p>
            <p className="text-xs text-[#5C635E]">
              {service.categories
                .map((cid) => MARKETPLACE_CATEGORIES.find((c) => c.id === cid)?.name || cid)
                .join(' · ')}
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold text-[#1A1D1B] mb-2">Available Services</p>
            <ul className="space-y-1 text-sm text-[#5C635E]">
              {service.servicesOffered.map((s, i) => (
                <li key={i} className="flex items-center gap-2">
                  <Wrench className="w-3.5 h-3.5 text-[#14532D]" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-3">
            <Link
              to="/repairs"
              className="inline-block px-5 py-2.5 bg-[#14532D] text-white text-sm font-medium rounded-lg hover:bg-[#166534]"
            >
              Book Service for a Product ID
            </Link>
          </div>
        </div>
      </div>

      {/* Repair Status Lifecycle Reference */}
      <div className="bg-[#F3F2EE] border border-[#E4E2DC] rounded-xl p-6">
        <h2 className="font-display text-base font-semibold text-[#1A1D1B] mb-3">Tracked Repair Lifecycle</h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
          {['Request Received', 'Inspection', 'Repair in Progress', 'Completed', 'Attached to Product ID'].map((step, i) => (
            <div key={step} className="bg-white border border-[#E4E2DC] rounded-lg p-3">
              <p className="font-mono text-[#14532D] mb-1">0{i + 1}</p>
              <p className="font-medium text-[#1A1D1B]">{step}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Customer Reviews */}
      <div className="bg-white border border-[#E4E2DC] rounded-xl p-6 space-y-5">
        <h2 className="font-display text-lg font-semibold text-[#1A1D1B]">Workshop Reviews ({reviews.length})</h2>
        <div className="space-y-3">
          {reviews.length === 0 ? (
            <p className="text-sm text-[#5C635E]">No workshop reviews yet.</p>
          ) : (
            reviews.map((r) => (
              <div key={r.reviewId} className="border-b border-[#F3F2EE] pb-3">
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-[#1A1D1B]">{r.authorName}</span>
                  <span className="font-mono text-xs text-[#14532D]">{r.rating}/5</span>
                </div>
                <p className="text-sm text-[#5C635E] mt-1">{r.comment}</p>
              </div>
            ))
          )}
        </div>

        <form onSubmit={handleReview} className="space-y-3 pt-2">
          <div className="flex items-center gap-3">
            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="px-3 py-2 text-xs border border-[#E4E2DC] rounded-lg"
            >
              {[5, 4, 3, 2, 1].map((v) => <option key={v} value={v}>{v} Stars</option>)}
            </select>
            <input
              type="text"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Write a review of repair quality..."
              className="flex-1 px-3 py-2 text-sm border border-[#E4E2DC] rounded-lg"
            />
            <button type="submit" className="px-4 py-2 bg-[#14532D] text-white text-xs font-medium rounded-lg">
              Submit
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
