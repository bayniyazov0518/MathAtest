/**
 * Payload-First Security TDD specification for MathAtest Firestore Rules.
 * Verifies the "Dirty Dozen" adversarial payloads against firestore.rules.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'create' | 'update' | 'get' | 'list';
  expectedResult: 'PERMISSION_DENIED';
  auth: {
    uid: string;
    email: string;
    email_verified: boolean;
  };
  payload?: Record<string, unknown>;
  reason: string;
}

export const DIRTY_DOZEN_PAYLOADS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Role Escalation on Create',
    collectionPath: '/profiles/teacher_1',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    auth: { uid: 'teacher_1', email: 'teacher1@school.uz', email_verified: true },
    payload: { uid: 'teacher_1', displayName: 'Azamat', role: 'methodist', cohortGroup: 'math-25' },
    reason: 'Non-admin users cannot self-assign role=methodist on profile creation.',
  },
  {
    id: 2,
    name: 'Role Escalation on Update',
    collectionPath: '/profiles/teacher_1',
    operation: 'update',
    expectedResult: 'PERMISSION_DENIED',
    auth: { uid: 'teacher_1', email: 'teacher1@school.uz', email_verified: true },
    payload: { role: 'methodist' },
    reason: 'Profile update rules enforce incoming().role == existing().role and affectedKeys allowlist.',
  },
  {
    id: 3,
    name: 'Shadow Field Injection',
    collectionPath: '/profiles/teacher_1',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    auth: { uid: 'teacher_1', email: 'teacher1@school.uz', email_verified: true },
    payload: { uid: 'teacher_1', displayName: 'Azamat', role: 'teacher', isVerified: true, isAdmin: true },
    reason: 'isValidProfile enforces strict data.keys().hasOnly([...]).',
  },
  {
    id: 4,
    name: 'Cross-User PII Read',
    collectionPath: '/userPrivate/teacher_1',
    operation: 'get',
    expectedResult: 'PERMISSION_DENIED',
    auth: { uid: 'teacher_2', email: 'teacher2@school.uz', email_verified: true },
    reason: 'PII documents are strictly isolated to isOwner(userId) || isAdmin().',
  },
  {
    id: 5,
    name: 'Email Spoofing (Unverified Admin)',
    collectionPath: '/tests/test_weekly_1',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    auth: { uid: 'attacker', email: 'bayniyazov0518@gmail.com', email_verified: false },
    payload: { title: 'Spoofed Test', cohortGroup: 'math-25' },
    reason: 'isAdmin() requires request.auth.token.email_verified == true.',
  },
  {
    id: 6,
    name: 'Identity Spoofing on Attempt',
    collectionPath: '/attempts/att_01',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    auth: { uid: 'teacher_1', email: 'teacher1@school.uz', email_verified: true },
    payload: { uid: 'teacher_2', scorePercent: 95, cohortGroup: 'math-25' },
    reason: 'Attempt creation requires incoming().uid == request.auth.uid for non-admins.',
  },
  {
    id: 7,
    name: 'Backdated Client Timestamp',
    collectionPath: '/attempts/att_02',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    auth: { uid: 'teacher_1', email: 'teacher1@school.uz', email_verified: true },
    payload: { uid: 'teacher_1', createdAt: '2020-01-01T00:00:00Z' },
    reason: 'Temporal integrity requires incoming().createdAt == request.time.',
  },
  {
    id: 8,
    name: 'Historical Attempt Tampering',
    collectionPath: '/attempts/att_01',
    operation: 'update',
    expectedResult: 'PERMISSION_DENIED',
    auth: { uid: 'teacher_1', email: 'teacher1@school.uz', email_verified: true },
    payload: { scorePercent: 100 },
    reason: 'Attempts are immutable historical records (allow update: if false).',
  },
  {
    id: 9,
    name: 'ID Poisoning Attack',
    collectionPath: '/discussions/invalid id!@#$%^&*()_oversized',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    auth: { uid: 'teacher_1', email: 'teacher1@school.uz', email_verified: true },
    payload: { title: 'Poisoned ID' },
    reason: 'isValidId enforces ^[a-zA-Z0-9_\\-]+$ and size <= 128.',
  },
  {
    id: 10,
    name: 'Non-Atomic Orphan Reply',
    collectionPath: '/discussions/disc_1/replies/rep_1',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    auth: { uid: 'teacher_1', email: 'teacher1@school.uz', email_verified: true },
    payload: { discussionId: 'disc_1', authorId: 'teacher_1', body: 'Orphan reply' },
    reason: 'Reply creation enforces getAfter parent replyCount == existing + 1.',
  },
  {
    id: 11,
    name: 'Value Poisoning on Discussion Update',
    collectionPath: '/discussions/disc_1',
    operation: 'update',
    expectedResult: 'PERMISSION_DENIED',
    auth: { uid: 'teacher_1', email: 'teacher1@school.uz', email_verified: true },
    payload: { title: 'A'.repeat(5000) },
    reason: 'isValidDiscussion wraps update and enforces title.size() <= 140.',
  },
  {
    id: 12,
    name: 'Terminal State Bypass on Resolved Discussion',
    collectionPath: '/discussions/disc_resolved',
    operation: 'update',
    expectedResult: 'PERMISSION_DENIED',
    auth: { uid: 'teacher_1', email: 'teacher1@school.uz', email_verified: true },
    payload: { isResolved: false },
    reason: 'Once isResolved is true, non-admin authors cannot reopen or edit the thread.',
  },
];
