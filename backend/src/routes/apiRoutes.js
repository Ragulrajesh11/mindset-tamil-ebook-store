const express = require('express');
const rateLimit = require('express-rate-limit');
const ebookController = require('../controllers/ebookController');
const paymentController = require('../controllers/paymentController');
const downloadController = require('../controllers/downloadController');
const contactController = require('../controllers/contactController');
const adminController = require('../controllers/adminController');
const { requireAdminAuth } = require('../middleware/authMiddleware');
const { uploadPdf } = require('../middleware/uploadMiddleware');

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many login attempts. Please wait 15 minutes.' }
});

const orderLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many checkout requests. Please try again shortly.' }
});

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many support requests. Please wait a few minutes.' }
});

// Public Storefront Endpoints
router.get('/health', (req, res) => res.json({ status: 'ok', brand: 'Mindset Tamil', timestamp: new Date().toISOString() }));
router.get('/ebooks', ebookController.listEbooks);
router.get('/ebooks/:slug', ebookController.getEbookBySlug);

// Razorpay Checkout & Verification Endpoints
router.post('/payments/create-order', orderLimiter, paymentController.createOrder);
router.post('/payments/verify', orderLimiter, paymentController.verifyPayment);
router.post('/payments/failed', paymentController.recordPaymentFailure);
router.post('/payments/webhook', paymentController.handleRazorpayWebhook);

// Protected Ebook Delivery & Link Renewal Endpoints
router.get('/downloads/:token', downloadController.streamProtectedPdf);
router.post('/downloads/renew', orderLimiter, downloadController.lookupAndRenewLink);

// Customer Contact / Support
router.post('/contact', contactLimiter, contactController.submitContactForm);

// Protected Admin Endpoints
router.post('/admin/login', authLimiter, adminController.login);
router.get('/admin/dashboard', requireAdminAuth, adminController.getDashboardStats);
router.get('/admin/orders', requireAdminAuth, adminController.getAllOrders);
router.put('/admin/ebooks/:slug', requireAdminAuth, adminController.updateEbook);
router.post('/admin/ebooks/:slug/upload-pdf', requireAdminAuth, uploadPdf.single('pdf'), adminController.uploadEbookPdf);

module.exports = router;
