import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { ShieldAlert, Upload } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { MARKETPLACE_CATEGORIES, PRODUCT_CONDITIONS, WORKING_STATUSES } from '../data/categories';
import { createProductListing } from '../services/marketplaceService';
import type { DeliveryOption, ProductCondition, WorkingStatus } from '../types/marketplace';

const DEFAULT_CATEGORY_IMAGES: Record<string, string> = {
  laptops_computers: '/src/assets/images/product_refurb_laptop_1795673632871.jpg',
  bicycles: '/src/assets/images/product_commuter_bike_1795673631631.jpg',
  kitchen_household: '/src/assets/images/product_espresso_maker_1795673633042.jpg',
  clothes_fashion: '/src/assets/images/product_denim_jacket_1795673632510.jpg',
  electronics_gadgets: '/src/assets/images/product_vinyl_turntable_1795673634204.jpg',
};

export const SellProductPage: React.FC = () => {
  const { firebaseUser, profile, getIdToken, signInWithGoogle } = useAuth();
  const { refreshCatalog } = useCatalog();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialCatId = searchParams.get('category') || MARKETPLACE_CATEGORIES[0].id;
  const [categoryId, setCategoryId] = useState(initialCatId);
  const selectedCategory = MARKETPLACE_CATEGORIES.find((c) => c.id === categoryId) || MARKETPLACE_CATEGORIES[0];

  const [subcategory, setSubcategory] = useState(selectedCategory.subcategories[0]);
  const [title, setTitle] = useState('');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrlInput, setImageUrlInput] = useState(DEFAULT_CATEGORY_IMAGES[initialCatId] || '/src/assets/images/product_refurb_laptop_1795673632871.jpg');
  const [videoUrl, setVideoUrl] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [sellingPrice, setSellingPrice] = useState('');
  const [purchaseDateOrAge, setPurchaseDateOrAge] = useState('');
  const [condition, setCondition] = useState<ProductCondition>('Used');
  const [workingStatus, setWorkingStatus] = useState<WorkingStatus>('Fully Working');
  const [damagedComponents, setDamagedComponents] = useState('');
  const [repairRequirements, setRepairRequirements] = useState('');
  const [accessoriesIncluded, setAccessoriesIncluded] = useState('');
  const [warrantyDetails, setWarrantyDetails] = useState('');
  const [location, setLocation] = useState(profile?.city || 'Bengaluru, KA');
  const [deliveryOption, setDeliveryOption] = useState<DeliveryOption>('both');
  const [attributes, setAttributes] = useState<Record<string, string>>({});
  const [listingType, setListingType] = useState<'standard' | 'direct_premium'>('standard');
  const [disclosureConfirmed, setDisclosureConfirmed] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);

  const handleCategoryChange = (nextCatId: string) => {
    setCategoryId(nextCatId);
    const cat = MARKETPLACE_CATEGORIES.find((c) => c.id === nextCatId);
    if (cat) setSubcategory(cat.subcategories[0]);
    if (DEFAULT_CATEGORY_IMAGES[nextCatId]) {
      setImageUrlInput(DEFAULT_CATEGORY_IMAGES[nextCatId]);
    }
    setAttributes({});
  };

  const handleImageFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setErrorMsg('Only JPEG, PNG, and WebP images are permitted.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('Image size must be under 5MB.');
      return;
    }
    setErrorMsg('');
    setUploadingImage(true);
    try {
      const cfg = await axios.get('/api/payments/config');
      if (cfg.data?.cloudinaryConfigured && cfg.data?.cloudName && cfg.data?.uploadPreset) {
        const form = new FormData();
        form.append('file', file);
        form.append('upload_preset', cfg.data.uploadPreset);
        const upRes = await axios.post(
          `https://api.cloudinary.com/v1_1/${cfg.data.cloudName}/image/upload`,
          form
        );
        if (upRes.data?.secure_url) {
          setImageUrlInput(upRes.data.secure_url);
        }
      } else {
        setErrorMsg('Cloudinary unsigned upload preset is not configured in Secrets; please paste a valid image URL or keep the studio photo path.');
      }
    } catch {
      setErrorMsg('Image upload failed. Please provide a valid image URL.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !profile) {
      await signInWithGoogle();
      return;
    }
    if (!disclosureConfirmed) {
      setErrorMsg('Please confirm that your defect and condition disclosures are accurate and that this item is legally permitted.');
      return;
    }

    setErrorMsg('');
    setSubmitting(true);
    try {
      const token = await getIdToken();
      const modRes = await axios.post(
        '/api/moderation/validate-listing',
        {
          title,
          description,
          sellingPrice: Number(sellingPrice),
          categoryId,
          condition,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (!modRes.data?.allowed) {
        setErrorMsg(modRes.data?.reason || 'Listing did not pass safety checks.');
        setSubmitting(false);
        return;
      }

      const productId = await createProductListing({
        title,
        categoryId,
        subcategory,
        brand,
        model,
        description,
        images: imageUrlInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        videoUrl: videoUrl.trim() || undefined,
        originalPrice: originalPrice ? Number(originalPrice) : undefined,
        sellingPrice: Number(sellingPrice),
        purchaseDateOrAge,
        condition,
        workingStatus,
        damagedComponents,
        repairRequirements,
        accessoriesIncluded,
        warrantyDetails,
        location,
        deliveryOption,
        attributes,
        listingType: profile.subscriptionTier !== 'free' ? listingType : 'standard',
        ownerUid: firebaseUser.uid,
        ownerName: profile.displayName,
      });

      await refreshCatalog();
      navigate(`/product/${productId}/journey`);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setErrorMsg(err.response?.data?.reason || err.response?.data?.error || 'Moderation validation failed.');
      } else {
        setErrorMsg(err instanceof Error ? err.message : 'Failed to publish listing.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#1A1D1B]">Sell a Product</h1>
        <p className="text-sm text-[#5C635E] mt-1">
          Create a Permanent Product ID listing. All defect and working-status disclosures are shown transparently to future buyers.
        </p>
      </div>

      {!firebaseUser && (
        <div className="bg-white border border-[#E4E2DC] rounded-xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="font-medium text-[#1A1D1B]">Sign in required to publish</p>
            <p className="text-xs text-[#5C635E] mt-0.5">Your account manages listings, orders, and permanent ownership history.</p>
          </div>
          <button
            type="button"
            onClick={signInWithGoogle}
            className="px-4 py-2 bg-[#14532D] text-white text-sm font-medium rounded-lg hover:bg-[#166534]"
          >
            Sign in with Google
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white border border-[#E4E2DC] rounded-xl p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#5C635E] mb-1">Category *</label>
            <select
              value={categoryId}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="w-full px-3 py-2.5 text-sm border border-[#E4E2DC] rounded-lg bg-[#FAF9F6]"
            >
              {MARKETPLACE_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5C635E] mb-1">Subcategory *</label>
            <select
              value={subcategory}
              onChange={(e) => setSubcategory(e.target.value)}
              className="w-full px-3 py-2.5 text-sm border border-[#E4E2DC] rounded-lg bg-[#FAF9F6]"
            >
              {selectedCategory.subcategories.map((sub) => (
                <option key={sub} value={sub}>{sub}</option>
              ))}
            </select>
          </div>
        </div>

        {selectedCategory.safetyCritical && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
            <span><strong>Safety-Critical Category:</strong> {selectedCategory.safetyNote}</span>
          </div>
        )}

        <div>
          <label className="block text-xs font-medium text-[#5C635E] mb-1">Product Name *</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Dell XPS 15 9520 — 32GB RAM / 1TB SSD"
            className="w-full px-3.5 py-2.5 text-sm border border-[#E4E2DC] rounded-lg"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#5C635E] mb-1">Brand *</label>
            <input
              type="text"
              required
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              placeholder="e.g. Dell / Bosch / Specialized"
              className="w-full px-3.5 py-2.5 text-sm border border-[#E4E2DC] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5C635E] mb-1">Model *</label>
            <input
              type="text"
              required
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="e.g. XPS 9520"
              className="w-full px-3.5 py-2.5 text-sm border border-[#E4E2DC] rounded-lg"
            />
          </div>
        </div>

        {/* Dynamic Category Fields */}
        {selectedCategory.fields.length > 0 && (
          <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E4E2DC] space-y-3">
            <p className="text-xs font-semibold text-[#1A1D1B]">Category-Specific Specifications</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {selectedCategory.fields.map((f) => (
                <div key={f.key}>
                  <label className="block text-xs text-[#5C635E] mb-1">{f.label}</label>
                  <input
                    type="text"
                    value={attributes[f.key] || ''}
                    onChange={(e) => setAttributes((prev) => ({ ...prev, [f.key]: e.target.value }))}
                    placeholder={f.placeholder}
                    className="w-full px-3 py-2 text-sm border border-[#E4E2DC] rounded-lg bg-white"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-medium text-[#5C635E] mb-1">Product Description *</label>
          <textarea
            required
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe usage history, upgrades, and full condition..."
            className="w-full p-3.5 text-sm border border-[#E4E2DC] rounded-lg"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#5C635E] mb-1">Product Image URLs (comma-separated) *</label>
            <input
              type="text"
              required
              value={imageUrlInput}
              onChange={(e) => setImageUrlInput(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-[#E4E2DC] rounded-lg"
            />
            <label className="mt-2 inline-flex items-center gap-1.5 text-xs text-[#14532D] cursor-pointer hover:underline">
              <Upload className="w-3.5 h-3.5" />
              <span>{uploadingImage ? 'Uploading to Cloudinary...' : 'Upload via Cloudinary (if configured)'}</span>
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageFileSelect} className="hidden" />
            </label>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5C635E] mb-1">Optional Video URL</label>
            <input
              type="url"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="https://..."
              className="w-full px-3.5 py-2.5 text-sm border border-[#E4E2DC] rounded-lg"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#5C635E] mb-1">Original Purchase Price (₹, optional)</label>
            <input
              type="number"
              min="0"
              value={originalPrice}
              onChange={(e) => setOriginalPrice(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-[#E4E2DC] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5C635E] mb-1">Expected Selling Price (₹) *</label>
            <input
              type="number"
              required
              min="0"
              value={sellingPrice}
              onChange={(e) => setSellingPrice(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-[#E4E2DC] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5C635E] mb-1">Purchase Date / Age</label>
            <input
              type="text"
              value={purchaseDateOrAge}
              onChange={(e) => setPurchaseDateOrAge(e.target.value)}
              placeholder="e.g. 2023 (2 years)"
              className="w-full px-3.5 py-2.5 text-sm border border-[#E4E2DC] rounded-lg"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#5C635E] mb-1">Product Condition *</label>
            <select
              value={condition}
              onChange={(e) => setCondition(e.target.value as ProductCondition)}
              className="w-full px-3.5 py-2.5 text-sm border border-[#E4E2DC] rounded-lg bg-[#FAF9F6]"
            >
              {PRODUCT_CONDITIONS.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5C635E] mb-1">Working Status *</label>
            <select
              value={workingStatus}
              onChange={(e) => setWorkingStatus(e.target.value as WorkingStatus)}
              className="w-full px-3.5 py-2.5 text-sm border border-[#E4E2DC] rounded-lg bg-[#FAF9F6]"
            >
              {WORKING_STATUSES.map((w) => <option key={w} value={w}>{w}</option>)}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#5C635E] mb-1">Damaged or Missing Components</label>
            <textarea
              rows={2}
              value={damagedComponents}
              onChange={(e) => setDamagedComponents(e.target.value)}
              placeholder="Disclose all known scratches, dents, worn parts..."
              className="w-full p-3 text-sm border border-[#E4E2DC] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5C635E] mb-1">Repair Requirements</label>
            <textarea
              rows={2}
              value={repairRequirements}
              onChange={(e) => setRepairRequirements(e.target.value)}
              placeholder="e.g. Needs stylus needle replacement or none"
              className="w-full p-3 text-sm border border-[#E4E2DC] rounded-lg"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#5C635E] mb-1">Accessories Included</label>
            <input
              type="text"
              value={accessoriesIncluded}
              onChange={(e) => setAccessoriesIncluded(e.target.value)}
              placeholder="Charger, box, manual, case..."
              className="w-full px-3.5 py-2.5 text-sm border border-[#E4E2DC] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5C635E] mb-1">Warranty Details</label>
            <input
              type="text"
              value={warrantyDetails}
              onChange={(e) => setWarrantyDetails(e.target.value)}
              placeholder="Remaining brand/repairer warranty or None"
              className="w-full px-3.5 py-2.5 text-sm border border-[#E4E2DC] rounded-lg"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#5C635E] mb-1">City / Location *</label>
            <input
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-[#E4E2DC] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5C635E] mb-1">Delivery Preference *</label>
            <select
              value={deliveryOption}
              onChange={(e) => setDeliveryOption(e.target.value as DeliveryOption)}
              className="w-full px-3.5 py-2.5 text-sm border border-[#E4E2DC] rounded-lg bg-[#FAF9F6]"
            >
              <option value="both">Delivery or Local Pickup</option>
              <option value="delivery">Platform Shipping Only</option>
              <option value="pickup">Local Pickup Only</option>
            </select>
          </div>
        </div>

        {profile && profile.subscriptionTier !== 'free' && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
            <label className="block text-xs font-semibold text-[#14532D] mb-1">
              Premium Direct-to-Customer Listing Option
            </label>
            <select
              value={listingType}
              onChange={(e) => setListingType(e.target.value as 'standard' | 'direct_premium')}
              className="px-3 py-2 text-sm border border-emerald-300 rounded-lg bg-white"
            >
              <option value="direct_premium">Direct-to-Customer Premium Listing</option>
              <option value="standard">Standard Resale Marketplace</option>
            </select>
          </div>
        )}

        <label className="flex items-start gap-2.5 text-xs text-[#5C635E] cursor-pointer">
          <input
            type="checkbox"
            checked={disclosureConfirmed}
            onChange={(e) => setDisclosureConfirmed(e.target.checked)}
            className="mt-0.5 rounded border-[#E4E2DC]"
          />
          <span>
            I confirm this item is legally permitted (not stolen, counterfeit, or hazardous), all defects are truthfully disclosed, and condition info will be displayed as seller-provided until inspected.
          </span>
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="w-full sm:w-auto px-8 py-3 bg-[#14532D] text-white text-sm font-medium rounded-lg hover:bg-[#166534] disabled:opacity-50 transition-colors"
        >
          {submitting ? 'Generating Permanent ID & Publishing...' : 'Publish Listing & Generate Product ID'}
        </button>
      </form>
    </div>
  );
};
