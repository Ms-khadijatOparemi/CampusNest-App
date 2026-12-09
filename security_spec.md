# CampusNest Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **User PII Isolation**: A `users/{userId}` document contains phone, email, and ID verification details and may only be read or modified by the authenticated owner (`request.auth.uid == userId`) or a verified admin. Self-assigning admin status is impossible.
2. **Listing Verification Gate**: Providers creating a new `listings/{listingId}` document MUST start with `status == 'verifying'`. Only a verified admin may transition `'verifying'` -> `'live'`.
3. **Terminal Rented Lock**: Once a `listings/{listingId}` document transitions to `status == 'rented'`, a provider cannot mutate its fields or revert it back to `'live'`.
4. **Enquiry Relational Integrity**: An `enquiries/{enquiryId}` document MUST set `studentId == request.auth.uid` and `status == 'pending'`, and must reference either a live Firestore listing (`exists()` + `status == 'live'` + matching `providerId`) or an official `catalog_*` listing (`providerId == 'campusnest_verified'`).
5. **Review Verification**: An `reviews/{reviewId}` document MUST reference an existing `enquiryId` owned by `request.auth.uid`.
6. **Strict Timestamps & Keys**: Every create enforces `createdAt == request.time` (and `updatedAt == request.time` where applicable), and every write strictly bounds keys with `hasAll` / `hasOnly` / `affectedKeys().hasOnly()`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Listing Create**: Anonymous request attempts to create `/listings/bad_1` -> `PERMISSION_DENIED`.
2. **Shadow Field Injection on User Profile**: Student attempts to add `isAdmin: true` or `verified: true` to `/users/{uid}` -> `PERMISSION_DENIED`.
3. **Cross-User PII Read**: Authenticated Student A attempts `get(/users/{studentB_uid})` -> `PERMISSION_DENIED`.
4. **Users Collection Scraping**: Authenticated user attempts `list(/users)` -> `PERMISSION_DENIED`.
5. **Self-Publishing Live Listing**: Provider creates `/listings/room_1` with `status: 'live'` instead of `'verifying'` -> `PERMISSION_DENIED`.
6. **Listing Provider Spoofing**: Provider A creates `/listings/room_2` with `providerId: 'provider_B'` -> `PERMISSION_DENIED`.
7. **Terminal State Reversion**: Provider updates `/listings/room_3` from `status: 'rented'` back to `'live'` -> `PERMISSION_DENIED`.
8. **Invalid ID Poisoning**: Request attempts write to `/listings/../../bad_id` or 200-char ID -> `PERMISSION_DENIED`.
9. **Oversized String / Array Exhaustion**: Listing create with 50 facilities or 5000-char title -> `PERMISSION_DENIED`.
10. **Enquiry Hijacking**: Student A creates `/enquiries/enq_1` with `studentId: 'student_B'` -> `PERMISSION_DENIED`.
11. **Orphaned Enquiry Target**: Student creates enquiry with `listingId: 'nonexistent_999'` -> `PERMISSION_DENIED`.
12. **Fake Review Without Enquiry**: Student creates `/reviews/rev_1` referencing a non-existent `enquiryId` -> `PERMISSION_DENIED`.
