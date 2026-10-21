# Data Retention, Uninstallation & Erasure Policy

**Project:** Shopify Image Optimizer  
**Engineering Team:** Antigravity Engineering  
**Last Updated:** October 21, 2026  
**Status:** IMPLEMENTED & AUDITED

---

## 1. Overview & Data Lifecycle

The application adheres to the principle of data minimization. The following lifecycle describes how merchant data is captured, maintained, protected, and deleted throughout the application lifecycle:

```mermaid
graph TD
    A[App Installed] --> B[Create Shop, Session & FREE Subscription]
    B --> C[Active Optimization & Syncing]
    C --> D[Merchant Uninstalls App]
    D --> E[app/uninstalled Webhook Received]
    E --> F[Sessions Deleted, Jobs Cancelled, Subscription Marked Cancelled, installed=false]
    F --> G{Reinstalled within 48h?}
    G -- Yes --> H[Reactivate Shop, Issue New OAuth Tokens, Restore Settings]
    G -- No --> I[48 Hours Elapsed: shop/redact Webhook Received]
    I --> J[Permanent Database Purge: Delete Shop, Products, Images, Jobs, Settings]
```

---

## 2. Uninstallation Workflow (`app/uninstalled`)

When a merchant removes the application from their Shopify store:
1. **Webhook Execution:** Shopify immediately delivers an `app/uninstalled` event to [`app/routes/webhooks.app.uninstalled.tsx`](file:///d:/project/image-optimazer/app/routes/webhooks.app.uninstalled.tsx).
2. **Session Invalidation:** All offline and online session tokens for the store (`db.session.deleteMany({ where: { shop } })`) are purged immediately.
3. **Subscription Cancellation:** The merchant's subscription record in PostgreSQL is set to `status = "CANCELLED"` and `cancelledAt = new Date()`.
4. **Queue Worker Halting:** All active `PENDING` and `PROCESSING` records in `OptimizationJob` are transitioned to `status = "CANCELLED"` with the message `"Job cancelled due to app uninstallation."`.
5. **Worker Protection:** The background worker in [`app/services/queue.server.ts`](file:///d:/project/image-optimazer/app/services/queue.server.ts) filters jobs with `shop: { installed: true }`, ensuring no unauthorized background processing or API calls can ever occur for an uninstalled store.
6. **Store Flag:** The `Shop` record sets `installed: false` and logs `uninstalledAt`.

---

## 3. Mandatory Compliance Erasure (`shop/redact`)

Shopify allows a 48-hour grace period after uninstallation to permit accidental uninstalls or immediate reinstallations without loss of store history.
1. **Trigger:** Exactly 48 hours post-uninstall, Shopify delivers a verified `shop/redact` compliance webhook to [`app/routes/webhooks.shop.redact.tsx`](file:///d:/project/image-optimazer/app/routes/webhooks.shop.redact.tsx).
2. **Purge Operations:**
   - Deletes all Shopify Files optimization history (`ImageOptimization.deleteMany`).
   - Deletes all alt text change logs (`ImageAltTextHistory.deleteMany`).
   - Deletes all file optimization presets (`OptimizationSettings.deleteMany`).
   - Deletes the root `Shop` record, triggering automatic PostgreSQL foreign-key cascade deletion across `Product`, `Image`, `OptimizationJob`, `ShopSettings`, and `Subscription`.
   - Purges any remaining session entries.
3. **Zero Remnant Data:** Once `shop/redact` completes, no store data, image records, or configuration artifacts remain in our database.

---

## 4. Retail Customer Privacy Requests (`customers/data_request` & `customers/redact`)

Because **Image Optimizer** does not store or process personal data of retail shoppers (no customer names, emails, delivery addresses, phone numbers, or order contents):
1. **`customers/data_request`:** Endpoint acknowledges HMAC authenticity and returns HTTP 200 confirming that no customer PII is retained.
2. **`customers/redact`:** Endpoint acknowledges HMAC authenticity and returns HTTP 200 confirming that no customer data exists to redact.

---

## 5. Reinstallation Behavior

If a merchant reinstalls the application before the 48-hour `shop/redact` execution:
- The Shopify OAuth handshake generates a fresh offline access token and rotating refresh token.
- The `Shop` record is updated with `installed: true` and `uninstalledAt: null`.
- Prior settings and historical savings analytics are seamlessly restored, ensuring an optimal merchant experience.

If reinstalled *after* `shop/redact` execution:
- The store is initialized as a brand-new installation with default settings and a clean 100-image Free tier allowance.

---

## 6. Owner Decisions & Remaining Considerations

| Decision Point | Current Implementation | Owner Action Needed |
| :--- | :--- | :--- |
| **Data Retention Duration** | Purged automatically upon `shop/redact` (48 hours). | Confirm with legal counsel whether any billing audit logs must be kept off-database for tax compliance. |
| **Image Asset Retention** | Images are replaced in-place on Shopify CDN; no external copies are kept on our server. | Verify that Terms of Service clearly notify merchants to keep offline originals. |
| **Merchant Manual Data Request** | Merchants can contact support email for immediate data export. | Finalize support email in Privacy Policy and Terms. |
