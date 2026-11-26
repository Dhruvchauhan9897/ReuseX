import React from 'react';
import { Wrench, ArrowRightLeft, AlertTriangle, PlusCircle, RefreshCw, ShieldCheck } from 'lucide-react';
import type { JourneyEvent, Product } from '../types/marketplace';

interface JourneyTimelineProps {
  product: Product;
  events: JourneyEvent[];
}

function getEventLabel(type: JourneyEvent['eventType']) {
  switch (type) {
    case 'original_listing':
      return { label: 'Original Listing', Icon: PlusCircle };
    case 'ownership_transfer':
      return { label: 'Ownership Transfer', Icon: ArrowRightLeft };
    case 'repair_record':
      return { label: 'Repair & Refurbishment', Icon: Wrench };
    case 'damage_report':
      return { label: 'Damage Disclosure', Icon: AlertTriangle };
    case 'condition_update':
      return { label: 'Condition Update', Icon: ShieldCheck };
    case 'relist_for_resale':
      return { label: 'Relisted for Resale', Icon: RefreshCw };
  }
}

function formatDate(val: unknown): string {
  if (!val) return 'Recorded';
  if (typeof val === 'string') {
    const d = new Date(val);
    return Number.isNaN(d.getTime()) ? val : d.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
  }
  if (typeof val === 'object' && val !== null && 'toDate' in val && typeof (val as { toDate: () => Date }).toDate === 'function') {
    return (val as { toDate: () => Date }).toDate().toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
  }
  return 'Recorded';
}

export const JourneyTimeline: React.FC<JourneyTimelineProps> = ({ product, events }) => {
  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E4E2DC] rounded-xl p-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
          <div>
            <p className="text-xs text-[#5C635E] mb-1">Permanent Product ID</p>
            <p className="font-mono text-sm font-semibold text-[#1A1D1B] tabular-nums">{product.productId}</p>
          </div>
          <div>
            <p className="text-xs text-[#5C635E] mb-1">Original Listing Date</p>
            <p className="text-sm font-medium text-[#1A1D1B]">{formatDate(product.originalListingDate)}</p>
          </div>
          <div>
            <p className="text-xs text-[#5C635E] mb-1">Original / Current Condition</p>
            <p className="text-sm font-medium text-[#1A1D1B]">
              {product.originalCondition} → {product.condition}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#5C635E] mb-1">Verified Owners & Resales</p>
            <p className="font-mono text-sm font-semibold text-[#14532D] tabular-nums">
              {product.ownerCount} Owners · {product.resaleCount} Resales
            </p>
          </div>
        </div>
      </div>

      <div className="relative pl-6 border-l border-[#E4E2DC] space-y-6">
        {events.length === 0 ? (
          <div className="bg-white border border-[#E4E2DC] rounded-xl p-5 text-sm text-[#5C635E]">
            Initial product record registered under {product.productId}. Future ownership transfers and repairs append permanently here.
          </div>
        ) : (
          events.map((evt, idx) => {
            const { label, Icon } = getEventLabel(evt.eventType);
            return (
              <div key={evt.eventId} className="relative bg-white border border-[#E4E2DC] rounded-xl p-5">
                <div className="absolute -left-[33px] top-5 w-4 h-4 rounded-full bg-[#FAF9F6] border-2 border-[#14532D]" />
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#1A1D1B]">
                    <Icon className="w-4 h-4 text-[#14532D]" />
                    <span>0{idx + 1}. {label}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[#5C635E]">
                    <span>{evt.actorAlias}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatDate(evt.createdAt)}</span>
                  </div>
                </div>
                <p className="text-sm text-[#1A1D1B] leading-relaxed">{evt.summary}</p>
                <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[#5C635E]">
                  {evt.conditionBefore && evt.conditionAfter && (
                    <span>Condition: {evt.conditionBefore} → {evt.conditionAfter}</span>
                  )}
                  {!evt.conditionBefore && evt.conditionAfter && (
                    <span>Condition: {evt.conditionAfter}</span>
                  )}
                  {typeof evt.price === 'number' && evt.price > 0 && (
                    <span className="font-mono tabular-nums text-[#1A1D1B]">
                      Transaction Price: ₹{evt.price.toLocaleString('en-IN')}
                    </span>
                  )}
                </div>
                {((evt.beforeImages && evt.beforeImages.length > 0) || (evt.afterImages && evt.afterImages.length > 0)) && (
                  <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {evt.beforeImages?.map((src, i) => (
                      <div key={`b_${i}`} className="border border-[#E4E2DC] rounded-lg overflow-hidden bg-[#F3F2EE]">
                        <img src={src} alt="Before repair" referrerPolicy="no-referrer" className="w-full h-24 object-cover" />
                        <p className="text-[11px] px-2 py-1 text-[#5C635E]">Before Repair</p>
                      </div>
                    ))}
                    {evt.afterImages?.map((src, i) => (
                      <div key={`a_${i}`} className="border border-[#E4E2DC] rounded-lg overflow-hidden bg-[#F3F2EE]">
                        <img src={src} alt="After repair" referrerPolicy="no-referrer" className="w-full h-24 object-cover" />
                        <p className="text-[11px] px-2 py-1 text-[#14532D] font-medium">After Repair</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
