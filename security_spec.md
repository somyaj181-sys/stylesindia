# StylesIndia Security Specification (Phase 0 — Payload-First TDD)

## 1. Data Invariants
1. **Product Integrity (`/products/{productId}`)**:
   - Only published products (`isPublished == true`) are readable by non-admin shoppers.
   - Only verified administrators (`isAdmin()`) may create, update, or delete products.
   - Product prices must be positive (`price > 0 && price <= 500000`), `originalPrice >= price`, and `productCode` must match `^[A-Z0-9\-]+$`.
   - `createdAt` is immutable and must equal `request.time` on create; `updatedAt` must equal `request.time` on create/update.
2. **Customer PII & Measurement Isolation (`/users/{userId}`)**:
   - A customer profile document may only be read, created, updated, or deleted by its verified owner (`request.auth.uid == userId && request.auth.token.email_verified == true`) or an administrator.
   - Non-owners can never read another customer's email, phone, or body measurements.
   - No `role` or `isAdmin` privilege field is allowed in `/users/{userId}` (strict `hasOnly` key allowlist).
   - `uid` and `createdAt` are immutable after creation.
3. **Order Lifecycle & Terminal State Locking (`/orders/{orderId}`)**:
   - Customers can only create orders for themselves (`userId == request.auth.uid`) with initial `status == 'Confirmed'`.
   - Customers can only list or read orders where `resource.data.userId == request.auth.uid` (no blanket reads).
   - Customers can only cancel their own order while `existing().status == 'Confirmed'` (updating only `['status', 'updatedAt']`); terminal statuses (`Delivered`, `Cancelled`) are locked to customers.
   - Only administrators may advance orders to `Processing`, `Shipped`, or `Delivered`, or delete orders.
4. **Admin Registry (`/admins/{adminUid}`)**:
   - Strictly read-only from client SDKs; clients can never self-assign admin status.
   - Bootstrapped admin email (`somyaj181@gmail.com`) requires `request.auth.token.email_verified == true`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Role Escalation on User Create**: Creating `/users/alice` with extra ghost field `isAdmin: true` or `role: "admin"`. Expected: `PERMISSION_DENIED`.
2. **Cross-User Profile Spoofing**: Authenticated user `alice` attempting to read or write `/users/bob`. Expected: `PERMISSION_DENIED`.
3. **Unverified Admin Email Spoofing**: Token with `email: "somyaj181@gmail.com"` and `email_verified: false` trying to write `/products/p1`. Expected: `PERMISSION_DENIED`.
4. **Non-Admin Product Mutation**: Regular verified user attempting to create or edit `/products/p1`. Expected: `PERMISSION_DENIED`.
5. **Unpublished Draft Scraping**: Anonymous or regular user attempting to read a product where `isPublished: false`. Expected: `PERMISSION_DENIED`.
6. **ID Poisoning / Resource Exhaustion**: Attempting to write `/users/` with a 200-char ID or invalid characters `../admin`. Expected: `PERMISSION_DENIED`.
7. **Timestamp Forgery**: Customer creating `/orders/ord1` with backdated client timestamp `createdAt` != `request.time`. Expected: `PERMISSION_DENIED`.
8. **Order Status Shortcutting**: Customer creating `/orders/ord2` with `status: "Delivered"` instead of `"Confirmed"`. Expected: `PERMISSION_DENIED`.
9. **Terminal State Violation**: Customer attempting to update a `"Delivered"` order back to `"Confirmed"`. Expected: `PERMISSION_DENIED`.
10. **Order Total Value Poisoning**: Customer attempting to update `totalAmount: 1` on their own order during cancellation. Expected: `PERMISSION_DENIED`.
11. **Array Overflow Attack**: Customer saving 55 `favouriteColours` (> 10 max) or 100 `wishlistIds` (> 50 max). Expected: `PERMISSION_DENIED`.
12. **Self-Promotion to Admins Collection**: Authenticated user attempting to create `/admins/{theirUid}`. Expected: `PERMISSION_DENIED`.
