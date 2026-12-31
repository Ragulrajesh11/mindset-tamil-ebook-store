const fs = require('fs');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const Ebook = require('../models/Ebook');
const Order = require('../models/Order');
const ContactMessage = require('../models/ContactMessage');
const { verifyPdfMagicBytes } = require('../middleware/uploadMiddleware');
const { sanitizeText } = require('../utils/validators');

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }
    const admin = await Admin.findOne({ email: String(email).trim().toLowerCase() });
    if (!admin || !(await admin.comparePassword(String(password)))) {
      return res.status(401).json({ success: false, message: 'Invalid admin credentials.' });
    }
    admin.lastLoginAt = new Date();
    await admin.save();

    const secret = process.env.JWT_SECRET || 'mindset_tamil_dev_jwt_secret_change_me';
    const token = jwt.sign({ id: admin._id, email: admin.email }, secret, { expiresIn: '12h' });

    return res.json({
      success: true,
      token,
      admin: { id: admin._id, name: admin.name, email: admin.email }
    });
  } catch (err) {
    console.error('[ADMIN] Login error:', err);
    return res.status(500).json({ success: false, message: 'Login failed.' });
  }
};

exports.getDashboardStats = async (req, res) => {
  try {
    const [totalOrders, paidOrders, ebooks, messages] = await Promise.all([
      Order.countDocuments(),
      Order.find({ status: 'paid' }),
      Ebook.find().sort({ createdAt: 1 }),
      ContactMessage.find().sort({ createdAt: -1 }).limit(30)
    ]);

    const totalRevenue = paidOrders.reduce((sum, o) => sum + (o.amountInr || 0), 0);
    const totalDownloads = paidOrders.reduce((sum, o) => sum + (o.downloadCount || 0), 0);
    const tamilSales = paidOrders.filter((o) => o.language === 'ta').length;
    const englishSales = paidOrders.filter((o) => o.language === 'en').length;

    return res.json({
      success: true,
      stats: {
        totalOrders,
        paidCount: paidOrders.length,
        totalRevenue,
        totalDownloads,
        tamilSales,
        englishSales
      },
      ebooks,
      messages
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to load dashboard metrics.' });
  }
};

exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).limit(200);
    return res.json({ success: true, orders });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to load orders.' });
  }
};

exports.updateEbook = async (req, res) => {
  try {
    const { slug } = req.params;
    const ebook = await Ebook.findOne({ slug });
    if (!ebook) {
      return res.status(404).json({ success: false, message: 'Ebook not found.' });
    }

    const {
      titleTa,
      titleEn,
      subtitleTa,
      subtitleEn,
      shortDescTa,
      shortDescEn,
      descriptionTa,
      descriptionEn,
      priceInr,
      originalPriceInr,
      benefitsTa,
      benefitsEn,
      chaptersTa,
      chaptersEn,
      isActive
    } = req.body;

    if (titleTa !== undefined) ebook.titleTa = sanitizeText(titleTa, 250);
    if (titleEn !== undefined) ebook.titleEn = sanitizeText(titleEn, 250);
    if (subtitleTa !== undefined) ebook.subtitleTa = sanitizeText(subtitleTa, 250);
    if (subtitleEn !== undefined) ebook.subtitleEn = sanitizeText(subtitleEn, 250);
    if (shortDescTa !== undefined) ebook.shortDescTa = sanitizeText(shortDescTa, 600);
    if (shortDescEn !== undefined) ebook.shortDescEn = sanitizeText(shortDescEn, 600);
    if (descriptionTa !== undefined) ebook.descriptionTa = sanitizeText(descriptionTa, 4000);
    if (descriptionEn !== undefined) ebook.descriptionEn = sanitizeText(descriptionEn, 4000);
    if (priceInr !== undefined && Number(priceInr) >= 1) ebook.priceInr = Number(priceInr);
    if (originalPriceInr !== undefined && Number(originalPriceInr) >= 1) {
      ebook.originalPriceInr = Number(originalPriceInr);
    }
    if (Array.isArray(benefitsTa)) ebook.benefitsTa = benefitsTa.map((b) => sanitizeText(b, 200)).filter(Boolean);
    if (Array.isArray(benefitsEn)) ebook.benefitsEn = benefitsEn.map((b) => sanitizeText(b, 200)).filter(Boolean);
    if (Array.isArray(chaptersTa)) ebook.chaptersTa = chaptersTa.map((c) => sanitizeText(c, 200)).filter(Boolean);
    if (Array.isArray(chaptersEn)) ebook.chaptersEn = chaptersEn.map((c) => sanitizeText(c, 200)).filter(Boolean);
    if (typeof isActive === 'boolean') ebook.isActive = isActive;

    await ebook.save();
    return res.json({ success: true, message: 'Ebook details updated successfully.', ebook });
  } catch (err) {
    console.error('[ADMIN] updateEbook error:', err);
    return res.status(500).json({ success: false, message: 'Failed to update ebook.' });
  }
};

exports.uploadEbookPdf = async (req, res) => {
  try {
    const { slug } = req.params;
    const language = req.body.language;

    if (language !== 'ta' && language !== 'en') {
      if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      return res.status(400).json({ success: false, message: 'Language must be "ta" (Tamil) or "en" (English).' });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please attach a valid PDF file.' });
    }

    // Verify magic bytes (%PDF-) to block disguised files
    if (!verifyPdfMagicBytes(req.file.path)) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ success: false, message: 'Uploaded file is not a valid PDF document.' });
    }

    const ebook = await Ebook.findOne({ slug });
    if (!ebook) {
      fs.unlinkSync(req.file.path);
      return res.status(404).json({ success: false, message: 'Ebook not found.' });
    }

    if (language === 'ta') {
      ebook.pdfFileTa = req.file.filename;
    } else {
      ebook.pdfFileEn = req.file.filename;
    }
    await ebook.save();

    return res.json({
      success: true,
      message: `${language === 'ta' ? 'Tamil' : 'English'} PDF uploaded securely to private storage.`,
      language,
      storedFilename: req.file.filename
    });
  } catch (err) {
    console.error('[ADMIN] uploadEbookPdf error:', err);
    return res.status(500).json({ success: false, message: err.message || 'PDF upload failed.' });
  }
};
