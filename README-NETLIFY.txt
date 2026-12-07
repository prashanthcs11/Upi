NETLIFY UPI CHECKOUT - NO LOCAL VS CODE REQUIRED

This ZIP is a Netlify-ready source project. Frontend is in public/; backend serverless functions are in netlify/functions/.

IMPORTANT: To deploy Netlify Functions and Netlify Blobs from a GitHub repository, Netlify must build/deploy the repository. The easiest browser-only workflow:
1. Create/sign into GitHub at github.com.
2. Create a new repository, e.g. netlify-upi-checkout.
3. Upload all files/folders from this ZIP into the repository (GitHub web UI: Add file > Upload files; upload the contents, preserving folders).
4. Go to app.netlify.com, Add new site > Import an existing project > GitHub, and select that repo.
5. Build settings should read from netlify.toml: publish directory public; functions netlify/functions.
6. Deploy site.
7. Netlify site > Site configuration > Environment variables. Add:
   MERCHANT_UPI = prashanthcs11-1@oksbi
   MERCHANT_NAME = Prashanth CS
   ADMIN_TOKEN = a long unique secret (do not share)
   ORDER_EXPIRY_MINUTES = 20
8. Trigger a fresh deploy after adding variables.
9. Open the Netlify site URL and test order creation/QR/status polling.

Admin verification endpoint:
POST https://YOUR-SITE.netlify.app/.netlify/functions/admin-verify?id=ORDER_ID
Headers: Content-Type: application/json, x-admin-token: YOUR_ADMIN_TOKEN
Body: {"reference":"BANK UTR OR TRANSACTION REFERENCE"}
Only verify after checking your bank app/statement and matching amount. Never trust customer screenshot or a frontend button as payment proof.

Payment status is manual verification, not automatic bank reconciliation. For automatic status, you need a supported bank/UPI transaction API or an acquiring provider. Netlify Blobs is persistent storage for this prototype; for higher scale use a proper database, access controls, audit logs and backups.
