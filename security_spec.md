# Security Specification — MathAtest Firestore Rules

## 1. Data Invariants
1. **PII Isolation**: User emails live exclusively in `/userPrivate/{userId}` and can only be read or written by the matching authenticated user (`request.auth.uid == userId`) or a verified Methodist admin. Public leaderboard documents in `/profiles/{userId}` never contain email, phone, or address fields.
2. **Prevent Self-Assigned Roles**: Non-admin users can only create `/profiles/{userId}` with `role == 'teacher'` and can never mutate `role` during updates. Only verified Methodist admins can manage `/tests`; only the main admin (the owner's email) can manage `/admins` or change a `role`, so an added admin cannot add others.
3. **Immutable Historical Attempts**: Documents in `/attempts/{attemptId}` belong to `uid == request.auth.uid`, require `createdAt == request.time`, and cannot be modified after creation (`allow update: if false`).
4. **Master Gate & Atomicity on Replies**: A reply under `/discussions/{discussionId}/replies/{replyId}` can only be created if the parent discussion exists with `cohortGroup == 'math-25'`, `incoming().discussionId == discussionId`, and the same batch atomically increments the parent's `replyCount` by exactly 1 (`getAfter`).
5. **Verified Users Only**: All client writes require `request.auth != null && request.auth.token.email_verified == true`.
6. **Strict Schema & Bounds**: Every string field enforces `.size()` limits, every ID validates against `^[a-zA-Z0-9_\-]+$`, and every `create` / `update` uses strict `hasAll` / `hasOnly` / `affectedKeys().hasOnly(...)` allowlists.
7. **No Blanket List Reads**: Every `allow list` rule evaluates `resource.data` (e.g., `cohortGroup == 'math-25'` or `uid == request.auth.uid`) rather than delegating filtering to the client.

8. **Scheduled Tests Stay Closed**: A `/tests/{testId}` document with `opensAt` never carries its questions. They are in `/testQuestions/{testId}`, which non-admins can read only once `opensAt <= request.time`. Attempts for a scheduled test are accepted until five minutes after its closing.
9. **Content Edits**: Only admins write `/contentEdits/{id}`, the changes to the app's own questions and tests. Anyone may read them, guests included, because those questions are public in the app itself.
10. **Private Test Banks**: `/testBanks/{bankId}` holds the questions tests are made from, with their edits. Only admins read or write it. These questions must never be put in the repository or the app's files, which are public. A published test carries its own copies of the questions it uses.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Role Escalation on Create**: Teacher creates `/profiles/u1` with `role: "methodist"`.
2. **Role Escalation on Update**: Teacher updates `/profiles/u1` changing `role` to `"methodist"`.
3. **Shadow Field Injection**: Teacher creates `/profiles/u1` with ghost field `isAdmin: true`.
4. **Cross-User PII Read**: Teacher `u2` performs `get` on `/userPrivate/u1`.
5. **Email Spoofing (Unverified Admin)**: Unverified token (`email_verified: false`) with admin email attempts to create `/tests/t1`.
6. **Identity Spoofing on Attempt**: Teacher `u1` creates `/attempts/a1` with `uid: "u2"`.
7. **Backdated Timestamp on Attempt**: Teacher `u1` creates `/attempts/a1` with client timestamp != `request.time`.
8. **Attempt Tampering**: Teacher `u1` updates `/attempts/a1` to raise `scorePercent` from `40` to `100`.
9. **ID Poisoning**: User attempts to write `/discussions/<200-char-invalid-id!@#>` with oversized/illegal ID.
10. **Non-Atomic Orphan Reply**: Teacher creates `/discussions/d1/replies/r1` without atomically incrementing parent `replyCount`.
11. **Value Poisoning on Update**: Author updates `/discussions/d1` setting `title` to a 5,000-character string or non-string number.
12. **Terminal State Bypass on Discussion**: Author attempts to un-resolve an already resolved discussion (`existing().isResolved == true` -> `false`).
