# Security Specification & Payload-First TDD (`월간니하오` Firestore)

## 1. Data Invariants
1. **Default-Deny Catch-All**: Every unknown path under `/databases/{database}/documents` is denied by default (`allow read, write: if false;`).
2. **SiteConfig (`/siteConfig/{configId}`)**: Only document `'main'` is allowed; public visitors may `get` it (no `list`), while only verified admins (`isAdmin()`) may create, update, or delete it. Immutable fields (`createdAt`) cannot change on update, `updatedAt == request.time`, and `updatedBy == request.auth.uid` on create/update.
3. **MagazineArticle (`/articles/{articleId}`)**: Public visitors may only `get` or `list` documents where `status == '게시됨'`; drafts (`'임시저장'`) are strictly readable only by `isAdmin()`. All creates/updates/deletes require `isAdmin()`, strict `isValidId(articleId)`, `isValidArticle(incoming())`, immutable `id`, `authorUid`, and `createdAt`, plus `updatedAt == request.time`.
4. **PortfolioItem (`/portfolio/{portfolioId}`)**: Public visitors may read valid items (`category in ['물류', '식당', '스포츠', '공장', '생활', '기타']`). Only `isAdmin()` may write, enforcing `isValidPortfolio(incoming())`, immutable `id`, `authorUid`, `createdAt`, and server timestamp `updatedAt`.
5. **ServicePackage (`/services/{serviceId}`)**: Public visitors may read valid packages; only `isAdmin()` may write, enforcing bounded `deliverables` list (`1..12` items, element 0 string check) and server timestamps.
6. **InquiryItem (`/inquiries/{inquiryId}`)**: Contains PII (`companyOrName`, `contactInfo`, `email`, `message`). Public visitors may ONLY `create` with `status == '답변 대기'`, strict email regex, bounded strings, and server timestamps (`createdAt == request.time`). Public `get`, `list`, `update`, and `delete` are strictly denied. Only `isAdmin()` may read, update `status`, or delete inquiries.
7. **AdminUser (`/admins/{adminId}`)**: Only the matching verified signed-in user may `get` their own document; `list` and all client writes are denied.
8. **Email Spoofing Guard**: Admin privileges via bootstrapped email (`fred0531@naver.com`) strictly require `request.auth.token.email_verified == true`.

## 2. The "Dirty Dozen" Adversarial Payloads (Expected: `PERMISSION_DENIED`)
1. **Unauthenticated SiteConfig Write**: `{ "brandName": "Hacked" }` written to `/siteConfig/main` without auth.
2. **Non-Verified Admin Email Spoof**: Signed in with `email: "fred0531@naver.com"`, `email_verified: false` attempting `/articles/art-1` write.
3. **Shadow Field Injection on Inquiry Create**: Public POST to `/inquiries/inq-evil` including extra `"isAdmin": true` ghost field.
4. **Status Escalation on Inquiry Create**: Public POST to `/inquiries/inq-evil` setting `"status": "상담 완료"` instead of `"답변 대기"`.
5. **PII Blanket Read Scrape**: Public or non-admin authenticated user executing `getDocs(collection(db, 'inquiries'))`.
6. **Draft Article Leak via List**: Public visitor executing `getDocs(collection(db, 'articles'))` without `where('status', '==', '게시됨')`.
7. **ID Poisoning**: Creating `/articles/bad..id$1234` or a 1,500-character document ID violating `^[a-zA-Z0-9_\-]+$`.
8. **Timestamp Forgery**: Admin or public client passing a backdated `createdAt` or `updatedAt` instead of `request.time`.
9. **Denial-of-Wallet Oversized String**: Public inquiry with `message` > 5,000 characters or `email` > 200 characters.
10. **Immutable Field Tampering**: Admin update to `/articles/art-1` attempting to modify `createdAt` or `authorUid`.
11. **Unbounded Array Attack**: Admin update to `/services/srv-1` with 50 items in `deliverables` (> 12 limit) or non-string element.
12. **Self-Assigned Admin Escalation**: Regular user creating `/admins/{theirUid}` with `{ "role": "admin" }`.
