const path = require('path');
const fs = require('fs');
const Order = require('../models/Order');
const Ebook = require('../models/Ebook');
const { STORAGE_DIR } = require('../middleware/uploadMiddleware');
const { generateDownloadToken, verifyDownloadTokenSignature } = require('../utils/tokenService');
const { isValidEmail } = require('../utils/validators');
const { sendRenewedLinkEmail } = require('../services/emailService');

exports.streamProtectedPdf = async (req, res) => {
  try {
    const token = String(req.params.token || '');
    const sigCheck = verifyDownloadTokenSignature(token);

    if (!sigCheck.valid) {
      if (sigCheck.reason === 'expired') {
        return res.status(410).json({
          success: false,
          code: 'LINK_EXPIRED',
          message: 'This download link has expired. Please request a fresh download link using your order number and email.'
        });
      }
      return res.status(403).json({
        success: false,
        code: 'INVALID_TOKEN',
        message: 'Unauthorized or invalid download link.'
      });
    }

    const order = await Order.findOne({
      orderNumber: sigCheck.orderNumber,
      downloadToken: token
    });

    if (!order || order.status !== 'paid') {
      return res.status(403).json({
        success: false,
        code: 'UNVERIFIED_ORDER',
        message: 'Payment has not been verified for this order.'
      });
    }

    if (order.downloadTokenExpiresAt && Date.now() > new Date(order.downloadTokenExpiresAt).getTime()) {
      return res.status(410).json({
        success: false,
        code: 'LINK_EXPIRED',
        message: 'Your time-limited download link has expired. Please generate a new link.'
      });
    }

    if (order.downloadCount >= order.maxDownloads) {
      return res.status(429).json({
        success: false,
        code: 'MAX_DOWNLOADS_REACHED',
        message: 'Maximum download limit reached for this link. Please verify your email to request a fresh link.'
      });
    }

    const ebook = await Ebook.findById(order.ebookId);
    if (!ebook) {
      return res.status(404).json({ success: false, message: 'Ebook record not found.' });
    }

    // Strictly select Tamil or English PDF based on verified order language
    const storedFilename = order.language === 'ta' ? ebook.pdfFileTa : ebook.pdfFileEn;
    if (!storedFilename) {
      return res.status(404).json({ success: false, message: 'Ebook PDF file is currently unavailable.' });
    }

    // Prevent path traversal
    const safeBasename = path.basename(storedFilename);
    const fullFilePath = path.join(STORAGE_DIR, safeBasename);

    if (!fs.existsSync(fullFilePath)) {
      return res.status(404).json({ success: false, message: 'Requested PDF file not found on server.' });
    }

    // Log download activity
    order.downloadCount += 1;
    order.downloadLogs.push({
      downloadedAt: new Date(),
      ipAddress: req.ip || req.connection?.remoteAddress || 'unknown',
      userAgent: String(req.headers['user-agent'] || '').slice(0, 200),
      language: order.language
    });
    await order.save();

    const downloadAttachmentName =
      order.language === 'ta'
        ? 'Unai-Nee-Maattru-Mindset-Tamil.pdf'
        : 'Change-Yourself-Mindset-Tamil.pdf';

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${downloadAttachmentName}"`);
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');

    const stream = fs.createReadStream(fullFilePath);
    stream.pipe(res);
  } catch (err) {
    console.error('[DOWNLOAD] Error streaming PDF:', err);
    return res.status(500).json({ success: false, message: 'Error delivering PDF file.' });
  }
};

exports.lookupAndRenewLink = async (req, res) => {
  try {
    const { orderNumber, customerEmail } = req.body;
    const cleanOrderNo = String(orderNumber || '').trim().toUpperCase();

    if (!cleanOrderNo || !isValidEmail(customerEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both your Order Number and the Email used during purchase.'
      });
    }

    const order = await Order.findOne({
      orderNumber: cleanOrderNo,
      customerEmail: customerEmail.trim().toLowerCase()
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'No matching order found for that Order Number and Email combination.'
      });
    }

    if (order.status !== 'paid') {
      return res.status(403).json({
        success: false,
        message: 'Payment for this order was not completed. Please complete purchase first.'
      });
    }

    // Issue a brand new time-limited token and reset download attempts for this session
    const { token, expiresAt } = generateDownloadToken(order);
    order.downloadToken = token;
    order.downloadTokenExpiresAt = expiresAt;
    order.downloadCount = 0;
    await order.save();

    const baseUrl = process.env.APP_BASE_URL || `${req.protocol}://${req.get('host')}`;
    const newDownloadUrl = `${baseUrl}/api/downloads/${token}`;

    await sendRenewedLinkEmail(order, newDownloadUrl, baseUrl);

    return res.json({
      success: true,
      orderNumber: order.orderNumber,
      ebookTitle: order.ebookTitleSnapshot,
      language: order.language,
      downloadUrl: newDownloadUrl,
      expiresAt
    });
  } catch (err) {
    console.error('[DOWNLOAD] Renew error:', err);
    return res.status(500).json({ success: false, message: 'Unable to renew download link right now.' });
  }
};
