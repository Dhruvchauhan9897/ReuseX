import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  deleteDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  STARTER_JOURNEYS,
  STARTER_PRODUCTS,
  STARTER_REPAIR_SERVICES,
  STARTER_SUBSCRIPTION_PLANS,
} from '../data/catalogSeed';
import type {
  ChatMessage,
  Conversation,
  JourneyEvent,
  NotificationItem,
  Order,
  OrderStatus,
  Product,
  ProductCondition,
  RepairRequest,
  RepairService,
  RepairStatus,
  ReportItem,
  Review,
  SubscriptionPlan,
  SubscriptionTier,
  UserPrivateInfo,
  UserProfile,
  UserRole,
} from '../types/marketplace';

export function generatePermanentProductId(): string {
  const digits = Math.floor(1000 + Math.random() * 9000);
  const suffix = Math.random().toString(36).substring(2, 4).toUpperCase();
  return `RUX-${digits}-${suffix}`;
}

export function generateShortId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 7)}`;
}

export async function ensureUserProfile(
  uid: string,
  displayName: string,
  email: string
): Promise<UserProfile> {
  const userRef = doc(db, 'users', uid);
  const privRef = doc(db, 'users', uid, 'private', 'info');
  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      const profile: UserProfile = {
        uid,
        displayName: displayName || 'ReUseX Member',
        roles: ['buyer', 'seller'],
        activeRole: 'buyer',
        city: 'Bengaluru',
        subscriptionTier: 'free',
        rating: 5,
        reviewCount: 0,
        suspended: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(userRef, profile);
      await setDoc(privRef, {
        uid,
        email,
        phone: '',
        addresses: [],
        updatedAt: serverTimestamp(),
      });
      return profile;
    }
    const existing = snap.data() as UserProfile;
    const privSnap = await getDoc(privRef);
    if (!privSnap.exists()) {
      await setDoc(privRef, {
        uid,
        email,
        phone: '',
        addresses: [],
        updatedAt: serverTimestamp(),
      });
    }
    return existing;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
  }
}

export async function updateUserProfileFields(
  uid: string,
  updates: Partial<Pick<UserProfile, 'displayName' | 'roles' | 'activeRole' | 'city'>>
) {
  try {
    await updateDoc(doc(db, 'users', uid), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
  }
}

export async function fetchUserPrivateInfo(uid: string): Promise<UserPrivateInfo | null> {
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'private', 'info'));
    return snap.exists() ? (snap.data() as UserPrivateInfo) : null;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `users/${uid}/private/info`);
  }
}

export async function saveUserPrivateInfo(
  uid: string,
  email: string,
  phone: string,
  addresses: string[]
) {
  try {
    await setDoc(
      doc(db, 'users', uid, 'private', 'info'),
      {
        uid,
        email,
        phone,
        addresses: addresses.slice(0, 10),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${uid}/private/info`);
  }
}

export async function fetchProducts(): Promise<Product[]> {
  try {
    const q = query(collection(db, 'products'), orderBy('updatedAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Product);
  } catch (err) {
    console.warn('Firestore fetchProducts fallback:', err);
    return [];
  }
}

export async function fetchProductById(productId: string): Promise<Product | null> {
  try {
    const snap = await getDoc(doc(db, 'products', productId));
    return snap.exists() ? (snap.data() as Product) : null;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `products/${productId}`);
  }
}

export async function fetchProductJourney(productId: string): Promise<JourneyEvent[]> {
  try {
    const q = query(collection(db, 'products', productId, 'journey'), orderBy('createdAt', 'asc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as JourneyEvent);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, `products/${productId}/journey`);
  }
}

export async function createProductListing(input: {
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
  condition: ProductCondition;
  workingStatus: Product['workingStatus'];
  damagedComponents?: string;
  repairRequirements?: string;
  accessoriesIncluded?: string;
  warrantyDetails?: string;
  location: string;
  deliveryOption: Product['deliveryOption'];
  attributes: Record<string, string>;
  listingType: 'standard' | 'direct_premium';
  ownerUid: string;
  ownerName: string;
}): Promise<string> {
  const productId = generatePermanentProductId();
  const nowIso = new Date().toISOString();
  const productRef = doc(db, 'products', productId);
  const eventId = generateShortId('evt');
  const eventRef = doc(db, 'products', productId, 'journey', eventId);

  const productDoc: Record<string, unknown> = {
    productId,
    title: input.title.trim(),
    categoryId: input.categoryId,
    subcategory: input.subcategory,
    brand: input.brand.trim(),
    model: input.model.trim(),
    description: input.description.trim(),
    images: input.images.slice(0, 8),
    sellingPrice: Number(input.sellingPrice),
    originalCondition: input.condition,
    condition: input.condition,
    workingStatus: input.workingStatus,
    location: input.location.trim(),
    deliveryOption: input.deliveryOption,
    attributes: input.attributes,
    currentOwnerUid: input.ownerUid,
    currentOwnerName: input.ownerName,
    originalOwnerUid: input.ownerUid,
    originalListingDate: nowIso,
    ownerCount: 1,
    resaleCount: 0,
    status: 'active',
    listingType: input.listingType,
    sellerVerifiedInspection: false,
    viewsCount: 0,
    dealScore: input.originalPrice && input.originalPrice > input.sellingPrice
      ? Math.min(98, Math.round(((input.originalPrice - input.sellingPrice) / input.originalPrice) * 100) + 40)
      : 75,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (input.videoUrl) productDoc.videoUrl = input.videoUrl;
  if (typeof input.originalPrice === 'number' && input.originalPrice > 0) {
    productDoc.originalPrice = input.originalPrice;
  }
  if (input.purchaseDateOrAge) productDoc.purchaseDateOrAge = input.purchaseDateOrAge;
  if (input.damagedComponents) productDoc.damagedComponents = input.damagedComponents;
  if (input.repairRequirements) productDoc.repairRequirements = input.repairRequirements;
  if (input.accessoriesIncluded) productDoc.accessoriesIncluded = input.accessoriesIncluded;
  if (input.warrantyDetails) productDoc.warrantyDetails = input.warrantyDetails;

  const batch = writeBatch(db);
  batch.set(productRef, productDoc);
  batch.set(eventRef, {
    eventId,
    productId,
    eventType: 'original_listing',
    actorUid: input.ownerUid,
    actorAlias: 'Owner #1 (Original Seller)',
    summary: `Initial listing created in ${input.condition} condition (${input.workingStatus}).`,
    conditionAfter: input.condition,
    price: Number(input.sellingPrice),
    createdAt: serverTimestamp(),
  });

  if (input.damagedComponents && input.damagedComponents.trim().length > 0) {
    const dmgId = generateShortId('dmg');
    batch.set(doc(db, 'products', productId, 'journey', dmgId), {
      eventId: dmgId,
      productId,
      eventType: 'damage_report',
      actorUid: input.ownerUid,
      actorAlias: 'Owner #1 Disclosure',
      summary: input.damagedComponents.trim(),
      conditionAfter: input.condition,
      createdAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
    return productId;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `products/${productId}`);
  }
}

export async function relistProductForResale(params: {
  product: Product;
  ownerUid: string;
  sellingPrice: number;
  condition: ProductCondition;
  workingStatus: Product['workingStatus'];
  damagedComponents?: string;
  repairRequirements?: string;
  location: string;
  listingType: 'standard' | 'direct_premium';
  resaleNote: string;
}) {
  if (params.product.currentOwnerUid !== params.ownerUid) {
    throw new Error('Only the verified current owner can list this product for resale.');
  }
  if (params.product.status === 'active') {
    throw new Error('Duplicate active listings for the same Product ID are blocked.');
  }

  const productRef = doc(db, 'products', params.product.productId);
  const evtId = generateShortId('resale');
  const evtRef = doc(db, 'products', params.product.productId, 'journey', evtId);

  const batch = writeBatch(db);
  batch.update(productRef, {
    sellingPrice: Number(params.sellingPrice),
    condition: params.condition,
    workingStatus: params.workingStatus,
    damagedComponents: params.damagedComponents || params.product.damagedComponents || '',
    repairRequirements: params.repairRequirements || '',
    location: params.location,
    listingType: params.listingType,
    status: 'active',
    resaleCount: (params.product.resaleCount || 0) + 1,
    updatedAt: serverTimestamp(),
  });
  batch.set(evtRef, {
    eventId: evtId,
    productId: params.product.productId,
    eventType: 'relist_for_resale',
    actorUid: params.ownerUid,
    actorAlias: `Owner #${params.product.ownerCount}`,
    summary: params.resaleNote || `Relisted for resale cycle #${(params.product.resaleCount || 0) + 1}.`,
    conditionBefore: params.product.condition,
    conditionAfter: params.condition,
    price: Number(params.sellingPrice),
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `products/${params.product.productId}`);
  }
}

export async function createPurchaseOrder(params: {
  product: Product;
  buyerUid: string;
  buyerName: string;
  deliveryOption: 'delivery' | 'pickup';
  shippingAddress: string;
  platformFeePercent: number;
  razorpayOrderId: string;
  razorpayPaymentId: string;
}): Promise<string> {
  if (params.buyerUid === params.product.currentOwnerUid) {
    throw new Error('Self-purchase fraud prevention: you cannot buy your own listing.');
  }
  if (params.product.status !== 'active') {
    throw new Error('This product is no longer available for purchase.');
  }

  const orderId = generateShortId('ord');
  const platformFee = Math.round((params.product.sellingPrice * params.platformFeePercent) / 100);

  try {
    await setDoc(doc(db, 'orders', orderId), {
      orderId,
      productId: params.product.productId,
      productTitle: params.product.title,
      productImage: params.product.images[0] || '',
      buyerUid: params.buyerUid,
      buyerName: params.buyerName,
      sellerUid: params.product.currentOwnerUid,
      sellerName: params.product.currentOwnerName,
      amount: params.product.sellingPrice,
      platformFee,
      deliveryOption: params.deliveryOption,
      shippingAddress: params.shippingAddress,
      paymentMethod: 'razorpay_test',
      paymentStatus: 'verified',
      orderStatus: 'confirmed',
      razorpayOrderId: params.razorpayOrderId,
      razorpayPaymentId: params.razorpayPaymentId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await createNotification({
      uid: params.product.currentOwnerUid,
      type: 'order',
      title: 'New Verified Order Received',
      body: `${params.buyerName} purchased ${params.product.title} (${params.product.productId}).`,
      link: '/orders',
    });

    return orderId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `orders/${orderId}`);
  }
}

export async function completeOrderAndTransferOwnership(order: Order, buyerUid: string, buyerDisplayName: string) {
  if (order.buyerUid !== buyerUid) {
    throw new Error('Only the verified buyer can confirm delivery and complete ownership transfer.');
  }
  if (order.paymentStatus !== 'verified') {
    throw new Error('Payment must be verified before ownership can transfer.');
  }

  const orderRef = doc(db, 'orders', order.orderId);
  const productRef = doc(db, 'products', order.productId);
  const evtId = generateShortId('own');
  const evtRef = doc(db, 'products', order.productId, 'journey', evtId);

  try {
    await runTransaction(db, async (tx) => {
      const prodSnap = await tx.get(productRef);
      if (!prodSnap.exists()) throw new Error('Product record missing.');
      const prod = prodSnap.data() as Product;
      if (prod.status !== 'active') {
        throw new Error('Product is not in an active transferable state.');
      }
      const nextOwnerNumber = (prod.ownerCount || 1) + 1;

      tx.update(orderRef, {
        orderStatus: 'completed',
        updatedAt: serverTimestamp(),
      });

      tx.update(productRef, {
        currentOwnerUid: buyerUid,
        currentOwnerName: buyerDisplayName,
        ownerCount: nextOwnerNumber,
        status: 'sold',
        updatedAt: serverTimestamp(),
      });

      tx.set(evtRef, {
        eventId: evtId,
        productId: order.productId,
        eventType: 'ownership_transfer',
        actorUid: buyerUid,
        actorAlias: `Owner #${nextOwnerNumber}`,
        summary: `Ownership transferred upon verified payment & delivery completion (Order ${order.orderId}).`,
        conditionBefore: prod.condition,
        conditionAfter: prod.condition,
        price: order.amount,
        createdAt: serverTimestamp(),
      });
    });

    await createNotification({
      uid: order.sellerUid,
      type: 'order',
      title: 'Order Completed & Ownership Transferred',
      body: `Order ${order.orderId} for ${order.productId} has been confirmed by the buyer.`,
      link: '/orders',
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `orders/${order.orderId}`);
  }
}

export async function updateOrderStatus(orderId: string, nextStatus: OrderStatus) {
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      orderStatus: nextStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
  }
}

export async function fetchUserOrders(uid: string): Promise<Order[]> {
  try {
    const buyerQ = query(collection(db, 'orders'), where('buyerUid', '==', uid));
    const sellerQ = query(collection(db, 'orders'), where('sellerUid', '==', uid));
    const [buyerSnap, sellerSnap] = await Promise.all([getDocs(buyerQ), getDocs(sellerQ)]);
    const map = new Map<string, Order>();
    buyerSnap.docs.forEach((d) => map.set(d.id, d.data() as Order));
    sellerSnap.docs.forEach((d) => map.set(d.id, d.data() as Order));
    return Array.from(map.values());
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'orders');
  }
}

export async function fetchRepairServices(): Promise<RepairService[]> {
  try {
    const snap = await getDocs(collection(db, 'repair_services'));
    return snap.docs.map((d) => d.data() as RepairService);
  } catch (err) {
    console.warn('fetchRepairServices fallback:', err);
    return [];
  }
}

export async function createRepairServiceProfile(service: Omit<RepairService, 'serviceId' | 'createdAt'>): Promise<string> {
  const serviceId = generateShortId('rep');
  try {
    await setDoc(doc(db, 'repair_services', serviceId), {
      ...service,
      serviceId,
      rating: 5,
      reviewCount: 0,
      createdAt: new Date().toISOString(),
    });
    return serviceId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `repair_services/${serviceId}`);
  }
}

export async function createRepairRequest(params: {
  productId: string;
  productTitle: string;
  service: RepairService;
  ownerUid: string;
  issueDescription: string;
  beforeImages?: string[];
}): Promise<string> {
  const requestId = generateShortId('rreq');
  try {
    await setDoc(doc(db, 'repair_requests', requestId), {
      requestId,
      productId: params.productId,
      productTitle: params.productTitle,
      serviceId: params.service.serviceId,
      ownerUid: params.ownerUid,
      repairerUid: params.service.repairerUid,
      issueDescription: params.issueDescription,
      status: 'Request Received',
      estimatedCost: params.service.basePrice,
      beforeImages: (params.beforeImages || []).slice(0, 4),
      afterImages: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await createNotification({
      uid: params.service.repairerUid,
      type: 'repair',
      title: 'New Repair Request',
      body: `Repair request ${requestId} for ${params.productId}.`,
      link: '/dashboard/repairer',
    });
    return requestId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `repair_requests/${requestId}`);
  }
}

export async function updateRepairRequestStatus(params: {
  request: RepairRequest;
  actorUid: string;
  actorName: string;
  status: RepairStatus;
  estimatedCost?: number;
  technicianNotes?: string;
  afterImages?: string[];
}) {
  const reqRef = doc(db, 'repair_requests', params.request.requestId);
  try {
    await updateDoc(reqRef, {
      status: params.status,
      estimatedCost: typeof params.estimatedCost === 'number' ? params.estimatedCost : params.request.estimatedCost || 0,
      technicianNotes: params.technicianNotes || params.request.technicianNotes || '',
      afterImages: (params.afterImages || params.request.afterImages || []).slice(0, 4),
      updatedAt: serverTimestamp(),
    });

    if (params.status === 'Completed') {
      const evtId = generateShortId('rep_evt');
      await setDoc(doc(db, 'products', params.request.productId, 'journey', evtId), {
        eventId: evtId,
        productId: params.request.productId,
        eventType: 'repair_record',
        actorUid: params.actorUid,
        actorAlias: params.actorName || 'Repair Partner',
        summary: params.technicianNotes || `Repair completed (${params.request.issueDescription}).`,
        conditionAfter: 'Refurbished',
        price: params.estimatedCost || params.request.estimatedCost || 0,
        beforeImages: params.request.beforeImages || [],
        afterImages: params.afterImages || [],
        createdAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `repair_requests/${params.request.requestId}`);
  }
}

export async function fetchRepairRequestsForUser(uid: string, asRepairer = false): Promise<RepairRequest[]> {
  try {
    const field = asRepairer ? 'repairerUid' : 'ownerUid';
    const q = query(collection(db, 'repair_requests'), where(field, '==', uid));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as RepairRequest);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'repair_requests');
  }
}

export async function fetchSubscriptionPlans(): Promise<SubscriptionPlan[]> {
  try {
    const snap = await getDocs(collection(db, 'subscription_plans'));
    if (snap.empty) return STARTER_SUBSCRIPTION_PLANS;
    return snap.docs.map((d) => d.data() as SubscriptionPlan);
  } catch {
    return STARTER_SUBSCRIPTION_PLANS;
  }
}

export async function activateUserSubscription(params: {
  uid: string;
  plan: SubscriptionPlan;
  paymentId: string;
}) {
  const subId = generateShortId('sub');
  const now = new Date();
  const expires = new Date(now);
  if (params.plan.planId === 'monthly') expires.setMonth(expires.getMonth() + 1);
  else if (params.plan.planId === 'yearly') expires.setFullYear(expires.getFullYear() + 1);
  else expires.setFullYear(expires.getFullYear() + 10);

  const batch = writeBatch(db);
  batch.set(doc(db, 'subscriptions', subId), {
    subId,
    uid: params.uid,
    planId: params.plan.planId,
    amount: params.plan.price,
    status: 'active',
    paymentId: params.paymentId,
    startsAt: now.toISOString(),
    expiresAt: expires.toISOString(),
  });
  batch.update(doc(db, 'users', params.uid), {
    subscriptionTier: params.plan.planId,
    subscriptionExpiresAt: expires.toISOString(),
    updatedAt: serverTimestamp(),
  });
  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `subscriptions/${subId}`);
  }
}

export async function fetchWishlistIds(uid: string): Promise<string[]> {
  try {
    const q = query(collection(db, 'wishlists'), where('uid', '==', uid));
    const snap = await getDocs(q);
    return snap.docs.map((d) => (d.data() as { productId: string }).productId);
  } catch {
    return [];
  }
}

export async function toggleWishlistItem(uid: string, productId: string, currentlySaved: boolean) {
  const wishlistId = `${uid}_${productId}`;
  const ref = doc(db, 'wishlists', wishlistId);
  try {
    if (currentlySaved) {
      await deleteDoc(ref);
    } else {
      await setDoc(ref, {
        wishlistId,
        uid,
        productId,
        createdAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `wishlists/${wishlistId}`);
  }
}

export async function fetchReviewsForTarget(targetType: Review['targetType'], targetId: string): Promise<Review[]> {
  try {
    const q = query(
      collection(db, 'reviews'),
      where('targetType', '==', targetType),
      where('targetId', '==', targetId)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Review);
  } catch {
    return [];
  }
}

export async function submitReview(input: {
  targetType: Review['targetType'];
  targetId: string;
  orderId?: string;
  authorUid: string;
  authorName: string;
  rating: number;
  comment: string;
  verifiedTransaction: boolean;
}) {
  const reviewId = generateShortId('rev');
  try {
    await setDoc(doc(db, 'reviews', reviewId), {
      reviewId,
      targetType: input.targetType,
      targetId: input.targetId,
      ...(input.orderId ? { orderId: input.orderId } : {}),
      authorUid: input.authorUid,
      authorName: input.authorName,
      rating: input.rating,
      comment: input.comment.trim(),
      verifiedTransaction: input.verifiedTransaction,
      reported: false,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `reviews/${reviewId}`);
  }
}

export async function getOrCreateConversation(params: {
  productId: string;
  productTitle: string;
  buyerUid: string;
  sellerUid: string;
  orderId?: string;
}): Promise<Conversation> {
  const conversationId = `${params.productId}_${params.buyerUid}_${params.sellerUid}`.slice(0, 64);
  const ref = doc(db, 'conversations', conversationId);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) return snap.data() as Conversation;
    const conv: Conversation = {
      conversationId,
      productId: params.productId,
      ...(params.orderId ? { orderId: params.orderId } : {}),
      buyerUid: params.buyerUid,
      sellerUid: params.sellerUid,
      productTitle: params.productTitle,
      lastMessage: 'Conversation started',
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, conv);
    return conv;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `conversations/${conversationId}`);
  }
}

export async function fetchUserConversations(uid: string): Promise<Conversation[]> {
  try {
    const q1 = query(collection(db, 'conversations'), where('buyerUid', '==', uid));
    const q2 = query(collection(db, 'conversations'), where('sellerUid', '==', uid));
    const [s1, s2] = await Promise.all([getDocs(q1), getDocs(q2)]);
    const map = new Map<string, Conversation>();
    s1.docs.forEach((d) => map.set(d.id, d.data() as Conversation));
    s2.docs.forEach((d) => map.set(d.id, d.data() as Conversation));
    return Array.from(map.values());
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'conversations');
  }
}

export async function fetchConversationMessages(conversationId: string): Promise<ChatMessage[]> {
  try {
    const q = query(collection(db, 'conversations', conversationId, 'messages'), orderBy('createdAt', 'asc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as ChatMessage);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, `conversations/${conversationId}/messages`);
  }
}

export async function sendChatMessage(params: {
  conversationId: string;
  senderUid: string;
  senderName: string;
  text: string;
}): Promise<ChatMessage> {
  const messageId = generateShortId('msg');
  const msgRef = doc(db, 'conversations', params.conversationId, 'messages', messageId);
  const convRef = doc(db, 'conversations', params.conversationId);
  const batch = writeBatch(db);
  batch.set(msgRef, {
    messageId,
    senderUid: params.senderUid,
    senderName: params.senderName,
    text: params.text.trim(),
    createdAt: serverTimestamp(),
  });
  batch.update(convRef, {
    lastMessage: params.text.trim().slice(0, 120),
    updatedAt: serverTimestamp(),
  });
  try {
    await batch.commit();
    return {
      messageId,
      senderUid: params.senderUid,
      senderName: params.senderName,
      text: params.text.trim(),
      createdAt: new Date().toISOString(),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `conversations/${params.conversationId}/messages/${messageId}`);
  }
}

export async function createNotification(input: {
  uid: string;
  type: string;
  title: string;
  body: string;
  link?: string;
}) {
  const notificationId = generateShortId('notif');
  try {
    await setDoc(doc(db, 'notifications', notificationId), {
      notificationId,
      uid: input.uid,
      type: input.type,
      title: input.title,
      body: input.body,
      ...(input.link ? { link: input.link } : {}),
      read: false,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Notification create skipped:', err);
  }
}

export async function fetchUserNotifications(uid: string): Promise<NotificationItem[]> {
  try {
    const q = query(collection(db, 'notifications'), where('uid', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as NotificationItem);
  } catch {
    return [];
  }
}

export async function markNotificationRead(notificationId: string) {
  try {
    await updateDoc(doc(db, 'notifications', notificationId), { read: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `notifications/${notificationId}`);
  }
}

export async function submitReport(input: {
  targetType: ReportItem['targetType'];
  targetId: string;
  reporterUid: string;
  reason: string;
}) {
  const reportId = generateShortId('rpt');
  try {
    await setDoc(doc(db, 'reports', reportId), {
      reportId,
      targetType: input.targetType,
      targetId: input.targetId,
      reporterUid: input.reporterUid,
      reason: input.reason.trim(),
      status: 'pending',
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `reports/${reportId}`);
  }
}

export async function seedStarterCatalogForAdmin() {
  const batch = writeBatch(db);
  for (const plan of STARTER_SUBSCRIPTION_PLANS) {
    batch.set(doc(db, 'subscription_plans', plan.planId), plan);
  }
  for (const svc of STARTER_REPAIR_SERVICES) {
    batch.set(doc(db, 'repair_services', svc.serviceId), svc);
  }
  for (const prod of STARTER_PRODUCTS) {
    batch.set(doc(db, 'products', prod.productId), {
      ...prod,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    const events = STARTER_JOURNEYS[prod.productId] || [];
    for (const evt of events) {
      batch.set(doc(db, 'products', prod.productId, 'journey', evt.eventId), {
        ...evt,
        createdAt: serverTimestamp(),
      });
    }
  }
  batch.set(doc(db, 'admin_settings', 'global'), {
    settingId: 'global',
    platformFeePercent: 3,
    prohibitedKeywords: ['firearm', 'stolen', 'counterfeit', 'narcotic', 'explosive'],
    updatedAt: serverTimestamp(),
  });
  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'seedStarterCatalog');
  }
}

export async function fetchAdminDashboardData() {
  try {
    const [usersSnap, productsSnap, ordersSnap, subsSnap, reportsSnap] = await Promise.all([
      getDocs(collection(db, 'users')),
      getDocs(collection(db, 'products')),
      getDocs(collection(db, 'orders')),
      getDocs(collection(db, 'subscriptions')),
      getDocs(collection(db, 'reports')),
    ]);
    return {
      users: usersSnap.docs.map((d) => d.data() as UserProfile),
      products: productsSnap.docs.map((d) => d.data() as Product),
      orders: ordersSnap.docs.map((d) => d.data() as Order),
      subscriptions: subsSnap.docs.map((d) => d.data() as { subId: string; amount: number; status: string; planId: string }),
      reports: reportsSnap.docs.map((d) => d.data() as ReportItem),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'admin_dashboard');
  }
}

export async function adminSetUserSuspended(uid: string, suspended: boolean) {
  try {
    await updateDoc(doc(db, 'users', uid), { suspended, updatedAt: serverTimestamp() });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
  }
}

export async function adminSetProductStatus(productId: string, status: Product['status'], verifiedInspection?: boolean) {
  try {
    await updateDoc(doc(db, 'products', productId), {
      status,
      ...(typeof verifiedInspection === 'boolean' ? { sellerVerifiedInspection: verifiedInspection } : {}),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `products/${productId}`);
  }
}

export async function adminSaveSubscriptionPlan(plan: SubscriptionPlan) {
  try {
    await setDoc(doc(db, 'subscription_plans', plan.planId), plan);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `subscription_plans/${plan.planId}`);
  }
}

export async function adminResolveReport(reportId: string, status: ReportItem['status']) {
  try {
    await updateDoc(doc(db, 'reports', reportId), { status });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `reports/${reportId}`);
  }
}
