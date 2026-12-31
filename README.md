# Mindset Tamil – Complete Bilingual Ebook Store

**Tagline:** Transform Your Mind. Transform Your Life.  
**Brand Email:** `hello.mindsettamil@gmail.com`

A full-stack, bilingual (**Tamil & English**) self-development ebook storefront featuring separate language-specific logos, Razorpay payment integration with server-side HMAC-SHA256 signature verification, private PDF vault delivery with time-limited download tokens, automated bilingual email notifications, and a JWT-protected Admin Dashboard.

---

## 1. Project Folder Structure

```text
mindset-tamil-ebook-store/
├── .env.example
├── .gitignore
├── README.md
├── backend/
│   ├── package.json
│   ├── private_storage/
│   │   └── ebooks/
│   │       ├── unai-nee-maattru-ta.pdf     # Tamil PDF (protected outside webroot)
│   │       └── change-yourself-en.pdf      # English PDF (protected outside webroot)
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                       # MongoDB connection
│   │   ├── controllers/
│   │   │   ├── adminController.js          # Admin login, stats, price/content updates, PDF upload
│   │   │   ├── contactController.js        # Customer support ticket & auto-reply
│   │   │   ├── downloadController.js       # Protected PDF streaming & link renewal
│   │   │   ├── ebookController.js          # Public catalog API (strips private file paths)
│   │   │   └── paymentController.js        # Razorpay order creation, verification & webhook
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js           # JWT bearer authentication
│   │   │   └── uploadMiddleware.js         # Multer PDF upload + %PDF- magic-byte validation
│   │   ├── models/
│   │   │   ├── Admin.js
│   │   │   ├── ContactMessage.js
│   │   │   ├── Ebook.js
│   │   │   └── Order.js
│   │   ├── routes/
│   │   │   └── apiRoutes.js                # Rate-limited REST API routes
│   │   ├── services/
│   │   │   └── emailService.js             # Nodemailer SMTP + 5 bilingual HTML templates
│   │   ├── utils/
│   │   │   ├── seed.js                     # Seeds Admin account + Flagship Ebook (₹99)
│   │   │   ├── tokenService.js             # HMAC-signed time-limited download links
│   │   │   └── validators.js               # Input sanitization & validation
│   │   └── server.js                       # Express app, Helmet CSP & static frontend server
│   └── tests/
│       └── api.test.js                     # Automated unit & security tests
└── frontend/
    ├── admin/
    │   └── index.html                      # Protected Admin Dashboard
    ├── assets/
    │   ├── css/
    │   │   └── styles.css                  # Editorial Navy, Royal Blue, Gold & Cream theme
    │   ├── images/
    │   │   ├── logo-tamil.png              # Tamil-only logo asset
    │   │   ├── logo-english.png            # English-only logo asset
    │   │   ├── favicon-tamil.png
    │   │   ├── favicon-english.png
    │   │   ├── cover-tamil.png
    │   │   └── cover-english.png
    │   └── js/
    │       ├── app.js                      # Storefront logic, Razorpay Checkout & renewal
    │       └── i18n.js                     # Tamil/English switcher & strict logo separation
    ├── index.html                          # 1. Home
    ├── ebooks.html                         # 2. All Ebooks / Store
    ├── ebook-details.html                  # 3. Ebook Details & Checkout
    ├── about.html                          # 4. About Us
    ├── contact.html                        # 5. Contact Us
    ├── faq.html                            # 6. FAQ
    ├── privacy.html                        # 7. Privacy Policy
    ├── terms.html                          # 8. Terms and Conditions
    ├── refund.html                         # 9. Refund Policy
    ├── order-success.html                  # 10. Order Success
    ├── payment-failed.html                 # 11. Payment Failed
    ├── download.html                       # 12. Secure Ebook Download / Link Renewal
    ├── robots.txt
    └── sitemap.xml
```

---

## 2. Prerequisites & Dependencies

- **Node.js** v18.0.0 or higher (includes `npm` and built-in `node --test` runner)
- **MongoDB** v6.0+ (Local MongoDB Community Server on Windows or a free MongoDB Atlas cluster)
- **Razorpay Account** (Test or Live API Key ID & Key Secret)
- **SMTP Email Credentials** (e.g., Gmail App Password for `hello.mindsettamil@gmail.com`)

---

## 3. Local Setup Instructions (Windows / macOS / Linux)

1. **Extract `MindsetTamil_Complete_Project.zip`** to a folder on your computer (e.g., `C:\Projects\mindset-tamil-ebook-store`).
2. **Create your `.env` file** from `.env.example`:
   ```powershell
   copy .env.example .env
   ```
   Open `.env` and configure:
   - `MONGODB_URI` (e.g., `mongodb://127.0.0.1:27017/mindset_tamil`)
   - `JWT_SECRET` and `DOWNLOAD_TOKEN_SECRET` (random 64-character strings)
   - `ADMIN_EMAIL` and `ADMIN_PASSWORD`
   - `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`
   - `SMTP_USER` and `SMTP_PASS`
3. **Install backend dependencies**:
   ```powershell
   cd backend
   npm install
   ```
4. **Seed initial admin user and flagship ebook (`₹99`)**:
   ```powershell
   npm run seed
   ```
5. **Run automated security & token tests**:
   ```powershell
   npm test
   ```
6. **Start the server**:
   ```powershell
   npm run dev
   ```
7. **Open in browser**:
   - Storefront: `http://localhost:5000/`
   - Admin Dashboard: `http://localhost:5000/admin`

---

## 4. Deployment Guide

1. **Database**: Create a MongoDB Atlas cluster, allow network access, and copy the connection string to `MONGODB_URI`.
2. **Hosting (Render / Railway / VPS)**:
   - Set Root Directory to `backend` (or repository root with build command `cd backend && npm install` and start command `cd backend && npm start`).
   - Add all variables from `.env.example` in the hosting dashboard and set `NODE_ENV=production` and `APP_BASE_URL=https://your-domain.com`.
3. **Razorpay Live Mode**:
   - Switch Razorpay Dashboard to Live Mode, update `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`, and configure webhook URL `https://your-domain.com/api/payments/webhook` for `payment.captured`.
