# ReUseX Security Specification

## Data Invariants
1. **Permanent Product ID & Immutable Journey**: Every product in `/products/{productId}` retains its `originalOwnerUid` and `originalListingDate` permanently. Events in `/products/{productId}/journey/{eventId}` are strictly append-only (`update` and `delete` denied).
2. **PII Isolation**: User email, phone numbers, and shipping addresses live in `/users/{uid}/private/info` or `/orders/{orderId}` and are strictly readable only by the owner, order counterparties, or verified admins.
3. **No Self-Purchase / Fake Ownership Transfer**: Orders enforce `buyerUid == request.auth.uid && buyerUid != sellerUid`. Ownership transfers only when an order reaches verified completion.
4. **No Self-Assigned Admin**: Users cannot set `activeRole == 'admin'` or add `'admin'` to `roles` on `/users/{uid}`. Admin privileges derive solely from `/admins/{uid}` or verified admin email (`dhruvchauhan2462@gmail.com`).
5. **Query Isolation**: `allow list` on private collections (`orders`, `wishlists`, `notifications`, `subscriptions`, `conversations`, `repair_requests`, `reports`) evaluates `resource.data` against `request.auth.uid` or `isAdmin()`.

## Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated write to `/products/RUX-1001`.
2. Creating `/users/uid1` with `roles: ['buyer', 'admin']` or `activeRole: 'admin'`.
3. Non-owner reading `/users/uid1/private/info`.
4. Updating `/products/RUX-1001` with an extra shadow field `isVerifiedByAdmin: true`.
5. Updating or deleting an existing `/products/RUX-1001/journey/evt1` repair or damage record.
6. Buyer creating `/orders/ord1` where `buyerUid == sellerUid` (self-purchase fraud).
7. Non-participant reading `/conversations/conv1/messages/msg1`.
8. Non-owner updating `/orders/ord1` after `orderStatus == 'completed'` (terminal state lock).
9. Injecting a 2KB oversized ID string as `{productId}` to bypass `isValidId()`.
10. Unverified email spoof attempt claiming admin email with `email_verified: false`.
11. Listing `/orders` without filtering by `buyerUid == request.auth.uid` or `sellerUid == request.auth.uid`.
12. Setting `sellerVerifiedInspection: true` during initial product creation by a seller.
