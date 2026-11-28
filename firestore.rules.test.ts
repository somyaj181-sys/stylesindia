/**
 * Phase 0 Security Test Specification for StylesIndia Firestore Rules.
 * Verifies all 12 "Dirty Dozen" adversarial payloads are rejected with PERMISSION_DENIED.
 */

export interface AdversarialTestCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  actor: { uid: string; email: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_PAYLOADS: AdversarialTestCase[] = [
  {
    id: 1,
    name: 'Shadow Role Escalation on User Create',
    collectionPath: 'users/alice_uid',
    operation: 'create',
    actor: { uid: 'alice_uid', email: 'alice@example.com', email_verified: true },
    payload: { uid: 'alice_uid', name: 'Alice', email: 'alice@example.com', isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Cross-User PII Profile Read',
    collectionPath: 'users/bob_uid',
    operation: 'get',
    actor: { uid: 'alice_uid', email: 'alice@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Unverified Admin Email Spoofing',
    collectionPath: 'products/prod_spoof',
    operation: 'create',
    actor: { uid: 'spoof_uid', email: 'somyaj181@gmail.com', email_verified: false },
    payload: { productCode: 'SI-999', name: 'Spoofed Item', price: 1000, isPublished: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Non-Admin Product Price Tampering',
    collectionPath: 'products/si-sut-001',
    operation: 'update',
    actor: { uid: 'alice_uid', email: 'alice@example.com', email_verified: true },
    payload: { price: 1 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Unpublished Draft Product Scraping',
    collectionPath: 'products/draft_item',
    operation: 'get',
    actor: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'ID Poisoning with Invalid Path Characters',
    collectionPath: 'users/' + 'a'.repeat(180),
    operation: 'create',
    actor: { uid: 'a'.repeat(180), email: 'attacker@example.com', email_verified: true },
    payload: { uid: 'a'.repeat(180), name: 'Attacker' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Client Timestamp Forgery on Order Create',
    collectionPath: 'orders/ord_forged',
    operation: 'create',
    actor: { uid: 'alice_uid', email: 'alice@example.com', email_verified: true },
    payload: {
      orderNumber: 'ORD-FORGED',
      userId: 'alice_uid',
      status: 'Confirmed',
      createdAt: '2020-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Order Initial Status Shortcutting',
    collectionPath: 'orders/ord_skip',
    operation: 'create',
    actor: { uid: 'alice_uid', email: 'alice@example.com', email_verified: true },
    payload: {
      orderNumber: 'ORD-SKIP',
      userId: 'alice_uid',
      status: 'Delivered',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Terminal State Modification on Delivered Order',
    collectionPath: 'orders/ord_delivered',
    operation: 'update',
    actor: { uid: 'alice_uid', email: 'alice@example.com', email_verified: true },
    payload: { status: 'Confirmed' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Order Total Value Poisoning During Cancellation',
    collectionPath: 'orders/ord_confirmed',
    operation: 'update',
    actor: { uid: 'alice_uid', email: 'alice@example.com', email_verified: true },
    payload: { status: 'Cancelled', totalAmount: 1 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Array Overflow on User Preferences',
    collectionPath: 'users/alice_uid',
    operation: 'update',
    actor: { uid: 'alice_uid', email: 'alice@example.com', email_verified: true },
    payload: { favouriteColours: Array.from({ length: 25 }, (_, i) => `Shade-${i}`) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Self-Promotion to Admins Registry',
    collectionPath: 'admins/alice_uid',
    operation: 'create',
    actor: { uid: 'alice_uid', email: 'alice@example.com', email_verified: true },
    payload: { uid: 'alice_uid' },
    expected: 'PERMISSION_DENIED',
  },
];
