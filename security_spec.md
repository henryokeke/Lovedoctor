# LOVE CLINIC — Firestore Security Specification

## Data Invariants
1. **Default Deny**: All paths are denied unless explicitly matched and allowed.
2. **Founder Profile (`siteContent/founderProfile`)**: Publicly readable (`get`), strictly writable only by verified admin (`ifeanyihenryokeke71@gmail.com` with `email_verified == true` or UID present in `/admins`).
3. **Education Library (`education/{itemId}`)**: Publicly readable (`get`, `list`), writable only by verified admin with strict schema, type, size, and `request.time` timestamp validation.
4. **MC Portfolio (`mcPortfolio/{itemId}`)**: Publicly readable (`get`, `list`), writable only by verified admin with strict schema, type, size, and `request.time` timestamp validation.
5. **Enquiries (`enquiries/{enquiryId}`)**: Contains visitor PII (name, email, phone, personal message). Public visitors may `create` ONLY with `status == 'New'`, empty `adminNotes`, exact allowed keys, strict field sizes, and `createdAt == request.time`. Only verified admin may `get`, `list`, `update`, or `delete`.
6. **Admins (`admins/{adminId}`)**: Only verified admin may `list`, `create`, `update`, or `delete`. A signed-in user may `get` only their own UID doc or if admin.
7. **No Unverified Admin Spoofing**: Email check strictly requires `request.auth.token.email_verified == true`.
8. **ID Hardening**: All single-document operations validate `isValidId(id)` (`^[a-zA-Z0-9_-]+$`, `size <= 128`).

## The "Dirty Dozen" Attack Payloads (All Must Be Denied)
1. Unauthenticated write to `/siteContent/founderProfile`.
2. Signed-in non-admin user updating `/siteContent/founderProfile`.
3. Spoofed admin email with `email_verified: false` modifying `/education/{id}`.
4. Visitor injecting shadow field `isAdmin: true` into `/enquiries/{id}` on create.
5. Visitor creating an enquiry with `status: "Responded"` instead of `"New"`.
6. Visitor creating an enquiry with forged `adminNotes: "Approved"`.
7. Visitor creating an enquiry with forged client timestamp `createdAt` != `request.time`.
8. Non-admin reading/listing `/enquiries` (PII scrape attempt).
9. Non-admin creating `/admins/{uid}` to escalate privileges.
10. Admin submitting a 2MB string into `title` or `summary` (resource exhaustion).
11. Invalid document ID containing special characters or >128 chars (`isValidId` failure).
12. Admin updating `education/{id}` while mutating immutable `createdAt` or `authorId`.
