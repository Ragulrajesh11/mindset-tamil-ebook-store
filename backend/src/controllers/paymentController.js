const crypto = require('crypto');
const Razorpay = require('razorpay');
const Ebook = require('../models/Ebook');
const Order = require('../models/Order');
const { sanitizeText, isValidEmail, isValidPhone, isValidLanguage } = require('../utils/validators');
const { generateDownloadToken } = require('../utils/tokenService');
const { sendOrderDeliveryEmail } = require('../services/emailService');

function getRazorpayClient() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret || keyId.includes('replace_with')) {
    return null;
  }
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
}

function generateOrderNumber() {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `MT-${datePart}-${randPart}`;
}

exports.createOrder = async (req, res) => {
  try {
    const { ebookSlug, language, customerName, customerEmail, customerPhone } = req.body;

    if (!isValidLanguage(language)) {
      return res.status(400).json({ success: false, message: 'Please select Tamil or English edition.' });
    }
    const cleanName = sanitizeText(customerName, 100);
    if (cleanName.length < 2) {
      return res.status(400).json({ success: false, message: 'Please enter your full name.' });
    }
    if (!isValidEmail(customerEmail)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
    }
    if (!isValidPhone(customerPhone)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid phone number.' });
    }

    const ebook = await Ebook.findOne({ slug: String(ebookSlug || '').trim().toLowerCase(), isActive: true });
    if (!ebook) {
      return res.status(404).json({ success: false, message: 'Selected ebook was not found.' });
    }

    // Ensure the requested language PDF has been configured by admin before accepting payment
    const pdfFilename = language === 'ta' ? ebook.pdfFileTa : ebook.pdfFileEn;
    if (!pdfFilename) {
      return res.status(400).json({
        success: false,
        message: language === 'ta'
          ? 'தமிழ் PDF பதிப்பு விரைவில் பதிவேற்றப்படும்.'
          : 'The English PDF edition is currently being prepared. Please check back shortly.'
      });
    }

    const razorpay = getRazorpayClient();
    if (!razorpay) {
      return res.status(503).json({
        success: false,
        message: 'Razorpay credentials are not configured yet on the server (.env RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET).'
      });
    }

    const amountInr = ebook.priceInr;
    const amountPaise = Math.round(amountInr * 100);
    const orderNumber = generateOrderNumber();

    const rzpOrder = await razorpay.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt: orderNumber,
      notes: {
        orderNumber,
        ebookSlug: ebook.slug,
        language,
        customerEmail: customerEmail.trim().toLowerCase()
      }
    });

    const titleSnapshot = language === 'ta' ? ebook.titleTa : ebook.titleEn;

    const order = await Order.create({
      orderNumber,
      ebookId: ebook._id,
      ebookSlug: ebook.slug,
      ebookTitleSnapshot: titleSnapshot,
      language,
      customerName: cleanName,
      customerEmail: customerEmail.trim().toLowerCase(),
      customerPhone: sanitizeText(customerPhone || '', 25),
      amountInr,
      currency: 'INR',
      status: 'created',
      razorpayOrderId: rzpOrder.id,
      maxDownloads: parseInt(process.env.MAX_DOWNLOAD_ATTEMPTS || '5', 10)
    });

    return res.status(201).json({
      success: true,
      keyId: process.env.RAZORPAY_KEY_ID, // Only public Key ID is ever sent to frontend
      razorpayOrderId: rzpOrder.id,
      amountPaise,
      currency: 'INR',
      orderNumber: order.orderNumber,
      ebookTitle: titleSnapshot,
      language: order.language,
      prefill: {
        name: order.customerName,
        email: order.customerEmail,
        contact: order.customerPhone
      }
    });
  } catch (err) {
    console.error('[PAYMENT] createOrder error:', err);
    return res.status(500).json({ success: false, message: 'Unable to initiate payment order. Please try again.' });
  }
};

exports.verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ success: false, message: 'Missing payment verification parameters.' });
    }

    const order = await Order.findOne({ razorpayOrderId: String(razorpay_order_id) });
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order record not found.' });
    }

    // Idempotency guard: Prevent duplicate payment processing
    if (order.status === 'paid') {
      const baseUrl = process.env.APP_BASE_URL || `${req.protocol}://${req.get('host')}`;
      return res.json({
        success: true,
        alreadyVerified: true,
        orderNumber: order.orderNumber,
        language: order.language,
        ebookTitle: order.ebookTitleSnapshot,
        customerEmail: order.customerEmail,
        amountInr: order.amountInr,
        downloadUrl: `${baseUrl}/api/downloads/${order.downloadToken}`,
        expiresAt: order.downloadTokenExpiresAt
      });
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      return res.status(500).json({ success: false, message: 'Server payment secret missing.' });
    }

    // Cryptographic HMAC-SHA256 signature verification
    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const sigBuffer = Buffer.from(String(razorpay_signature), 'utf8');
    const expBuffer = Buffer.from(expectedSignature, 'utf8');
    const isValidSig =
      sigBuffer.length === expBuffer.length && crypto.timingSafeEqual(sigBuffer, expBuffer);

    if (!isValidSig) {
      order.status = 'failed';
      order.failureReason = 'Invalid Razorpay signature verification';
      await order.save();
      return res.status(400).json({
        success: false,
        message: 'Payment signature verification failed. No ebook was unlocked.'
      });
    }

    // Generate secure time-limited download token
    const { token, expiresAt } = generateDownloadToken(order);

    order.status = 'paid';
    order.razorpayPaymentId = String(razorpay_payment_id);
    order.razorpaySignature = String(razorpay_signature);
    order.paidAt = new Date();
    order.downloadToken = token;
    order.downloadTokenExpiresAt = expiresAt;
    await order.save();

    const baseUrl = process.env.APP_BASE_URL || `${req.protocol}://${req.get('host')}`;
    const downloadUrl = `${baseUrl}/api/downloads/${token}`;

    // Send bilingual confirmation & delivery email asynchronously
    sendOrderDeliveryEmail(order, downloadUrl, baseUrl)
      .then(async (result) => {
        if (result && result.sent) {
          order.emailSentAt = new Date();
          await order.save();
        }
      })
      .catch((e) => console.error('[EMAIL] Async delivery error:', e));

    return res.json({
      success: true,
      orderNumber: order.orderNumber,
      razorpayPaymentId: order.razorpayPaymentId,
      language: order.language,
      ebookTitle: order.ebookTitleSnapshot,
      customerName: order.customerName,
      customerEmail: order.customerEmail,
      amountInr: order.amountInr,
      downloadUrl,
      expiresAt
    });
  } catch (err) {
    console.error('[PAYMENT] verifyPayment error:', err);
    return res.status(500).json({ success: false, message: 'Server error during payment verification.' });
  }
};

exports.recordPaymentFailure = async (req, res) => {
  try {
    const { razorpay_order_id, reason } = req.body;
    if (!razorpay_order_id) {
      return res.status(400).json({ success: false, message: 'Order ID required.' });
    }
    const order = await Order.findOne({ razorpayOrderId: String(razorpay_order_id) });
    if (order && order.status !== 'paid') {
      order.status = 'failed';
      order.failureReason = sanitizeText(reason || 'Payment cancelled or declined by user/bank', 250);
      await order.save();
    }
    return res.json({ success: true, orderNumber: order ? order.orderNumber : null });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Could not record payment failure.' });
  }
};

exports.handleRazorpayWebhook = async (req, res) => {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!webhookSecret || webhookSecret.includes('replace_with')) {
      return res.status(400).json({ success: false, message: 'Webhook secret not configured.' });
    }
    const signature = req.headers['x-razorpay-signature'];
    const expected = crypto
      .createHmac('sha256', webhookSecret)
      .update(req.rawBody || JSON.stringify(req.body))
      .digest('hex');

    if (signature !== expected) {
      return res.status(400).json({ success: false, message: 'Invalid webhook signature.' });
    }

    const event = req.body.event;
    if (event === 'payment.captured') {
      const paymentEntity = req.body.payload?.payment?.entity;
      if (paymentEntity && paymentEntity.order_id) {
        const order = await Order.findOne({ razorpayOrderId: paymentEntity.order_id });
        if (order && order.status !== 'paid') {
          const { token, expiresAt } = generateDownloadToken(order);
          order.status = 'paid';
          order.razorpayPaymentId = paymentEntity.id;
          order.paidAt = new Date();
          order.downloadToken = token;
          order.downloadTokenExpiresAt = expiresAt;
          await order.save();
          const baseUrl = process.env.APP_BASE_URL || 'http://localhost:5000';
          await sendOrderDeliveryEmail(order, `${baseUrl}/api/downloads/${token}`, baseUrl);
        }
      }
    }
    return res.json({ status: 'ok' });
  } catch (err) {
    console.error('[WEBHOOK] Error:', err);
    return res.status(500).json({ success: false });
  }
};
