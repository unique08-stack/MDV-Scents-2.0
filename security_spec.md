# MDV Scents and Footwears — Firestore Security Specification

## 1. Data Invariants
1. **Strict Ownership**: Every document under `/users/{userId}` and its subcollections (`bag`, `wishlist`, `orders`) is readable and writable **only** by the verified authenticated user whose `request.auth.uid == userId` and `data.ownerId == request.auth.uid`.
2. **Master Gate Sync**: Every subcollection write (`bag`, `wishlist`, `orders`) requires the parent `/users/{userId}` profile document to exist (`exists(/databases/$(database)/documents/users/$(userId))`).
3. **PII Isolation**: Email addresses, phone numbers, and street addresses exist strictly inside owner-only documents (`users/{userId}` and `users/{userId}/orders/{orderId}`). Blanket `list` queries on `/users` are denied.
4. **Immutable Orders (Terminal State)**: Once an order is created with `status == 'confirmed'`, clients cannot modify or delete it.
5. **Strict Key & Size Boundaries**: Every write validates required/allowed keys (`hasAll` + `hasOnly`), field types, string `.size()` ceilings, valid document ID regexes (`^[a-zA-Z0-9_\-]+$`), and `request.time` server timestamps.
6. **Verified Email Gate**: All authenticated writes require `request.auth.token.email_verified == true`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Cross-User Profile Read**: User B attempts `GET /users/userA` → `PERMISSION_DENIED`.
2. **Unverified Token Write**: Authenticated user with `email_verified: false` writes `/users/userA` → `PERMISSION_DENIED`.
3. **Shadow Field Injection on Profile**: User A creates `/users/userA` with extra ghost field `isAdmin: true` → `PERMISSION_DENIED`.
4. **Identity Spoofing on Bag**: User A creates `/users/userA/bag/item1` with `ownerId: 'userB'` → `PERMISSION_DENIED`.
5. **Orphaned Bag Write**: User A writes `/users/userA/bag/item1` before `/users/userA` exists → `PERMISSION_DENIED`.
6. **ID Poisoning**: User A writes `/users/userA/bag/<150-char-junk>` → `PERMISSION_DENIED`.
7. **Value Poisoning on Bag Quantity**: User A updates `/users/userA/bag/item1` with `quantity: -5` or `quantity: 9999` → `PERMISSION_DENIED`.
8. **Client Timestamp Forgery**: User A creates `/users/userA/wishlist/p1` with `createdAt` != `request.time` → `PERMISSION_DENIED`.
9. **Immutable Timestamp Tampering**: User A updates `/users/userA/bag/item1` modifying `createdAt` → `PERMISSION_DENIED`.
10. **Order Total Mismatch**: User A creates `/users/userA/orders/ord1` where `total != subtotal + shipping` → `PERMISSION_DENIED`.
11. **Terminal Order Modification**: User A attempts `UPDATE` or `DELETE` on `/users/userA/orders/ord1` (`status: 'confirmed'`) → `PERMISSION_DENIED`.
12. **Blanket User List Scraping**: Any signed-in user attempts `LIST /users` → `PERMISSION_DENIED`.
