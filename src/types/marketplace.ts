export type UserRole = 'buyer' | 'seller' | 'reseller' | 'repairer' | 'admin';

export type ProductCondition =
  | 'New'
  | 'Like New'
  | 'Used'
  | 'Damaged'
  | 'For Parts'
  | 'Refurbished';

export type WorkingStatus =
  | 'Fully Working'
  | 'Partially Working'
  | 'Not Working'
  | 'Not Applicable';

export type DeliveryOption = 'delivery' | 'pickup' | 'both';

export type ProductStatus =
  | 'active'
  | 'sold'
  | 'unlisted'
  | 'pending_moderation'
  | 'suspended'
  | 'in_repair';

export type SubscriptionTier = 'free' | 'monthly' | 'yearly';

export interface UserProfile {
  uid: string;
  displayName: string;
  roles: Exclude<UserRole, 'admin'>[];
  activeRole: UserRole;
  city?: string;
  subscriptionTier: SubscriptionTier;
  subscriptionExpiresAt?: string;
  rating?: number;
  reviewCount?: number;
  suspended: boolean;
  createdAt: unknown;
  updatedAt: unknown;
}

export interface UserPrivateInfo {
  uid: string;
  email: string;
  phone?: string;
  addresses?: string[];
  updatedAt: unknown;
}

export interface Product {
  productId: string;
  title: string;
  categoryId: string;
  subcategory: string;
  brand: string;
  model: string;
  description: string;
  images: string[];
  videoUrl?: string;
  originalPrice?: number;
  sellingPrice: number;
  purchaseDateOrAge?: string;
  originalCondition: ProductCondition;
  condition: ProductCondition;
  workingStatus: WorkingStatus;
  damagedComponents?: string;
  repairRequirements?: string;
  accessoriesIncluded?: string;
  warrantyDetails?: string;
  location: string;
  deliveryOption: DeliveryOption;
  attributes?: Record<string, string>;
  currentOwnerUid: string;
  currentOwnerName: string;
  originalOwnerUid: string;
  originalListingDate: string;
  ownerCount: number;
  resaleCount: number;
  status: ProductStatus;
  listingType: 'standard' | 'direct_premium';
  sellerVerifiedInspection: boolean;
  viewsCount?: number;
  dealScore?: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type JourneyEventType =
  | 'original_listing'
  | 'ownership_transfer'
  | 'repair_record'
  | 'damage_report'
  | 'condition_update'
  | 'relist_for_resale';

export interface JourneyEvent {
  eventId: string;
  productId: string;
  eventType: JourneyEventType;
  actorUid: string;
  actorAlias: string;
  summary: string;
  conditionBefore?: string;
  conditionAfter?: string;
  price?: number;
  beforeImages?: string[];
  afterImages?: string[];
  createdAt?: unknown;
}

export type OrderStatus =
  | 'pending_payment'
  | 'confirmed'
  | 'shipped'
  | 'delivered'
  | 'completed'
  | 'cancelled'
  | 'refund_requested'
  | 'refunded'
  | 'disputed';

export interface Order {
  orderId: string;
  productId: string;
  productTitle: string;
  productImage?: string;
  buyerUid: string;
  buyerName: string;
  sellerUid: string;
  sellerName: string;
  amount: number;
  platformFee: number;
  deliveryOption: 'delivery' | 'pickup';
  shippingAddress?: string;
  paymentMethod: string;
  paymentStatus: 'pending' | 'verified' | 'refunded';
  orderStatus: OrderStatus;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface RepairService {
  serviceId: string;
  repairerUid: string;
  shopName: string;
  categories: string[];
  servicesOffered: string[];
  basePrice: number;
  location: string;
  turnaroundDays?: number;
  rating?: number;
  reviewCount?: number;
  image?: string;
  createdAt: string;
}

export type RepairStatus =
  | 'Request Received'
  | 'Inspection'
  | 'Repair in Progress'
  | 'Completed'
  | 'Cancelled';

export interface RepairRequest {
  requestId: string;
  productId: string;
  productTitle?: string;
  serviceId: string;
  ownerUid: string;
  repairerUid: string;
  issueDescription: string;
  status: RepairStatus;
  estimatedCost?: number;
  technicianNotes?: string;
  beforeImages?: string[];
  afterImages?: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SubscriptionPlan {
  planId: SubscriptionTier;
  name: string;
  price: number;
  billingCycle: string;
  features: string[];
  active: boolean;
}

export interface Review {
  reviewId: string;
  targetType: 'product' | 'seller' | 'repairer';
  targetId: string;
  orderId?: string;
  authorUid: string;
  authorName: string;
  rating: number;
  comment: string;
  verifiedTransaction: boolean;
  reported: boolean;
  createdAt?: unknown;
}

export interface Conversation {
  conversationId: string;
  productId: string;
  orderId?: string;
  buyerUid: string;
  sellerUid: string;
  productTitle: string;
  lastMessage?: string;
  updatedAt?: unknown;
}

export interface ChatMessage {
  messageId: string;
  senderUid: string;
  senderName: string;
  text: string;
  createdAt?: unknown;
}

export interface NotificationItem {
  notificationId: string;
  uid: string;
  type: string;
  title: string;
  body: string;
  link?: string;
  read: boolean;
  createdAt?: unknown;
}

export interface ReportItem {
  reportId: string;
  targetType: 'product' | 'review' | 'order' | 'user';
  targetId: string;
  reporterUid: string;
  reason: string;
  status: 'pending' | 'resolved' | 'dismissed';
  createdAt?: unknown;
}
