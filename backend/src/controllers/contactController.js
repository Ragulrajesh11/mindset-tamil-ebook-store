const ContactMessage = require('../models/ContactMessage');
const { sanitizeText, isValidEmail, isValidLanguage } = require('../utils/validators');
const { sendSupportEmails } = require('../services/emailService');

exports.submitContactForm = async (req, res) => {
  try {
    const { name, email, language, subject, message } = req.body;
    const cleanName = sanitizeText(name, 100);
    const cleanSubject = sanitizeText(subject, 160);
    const cleanMessage = sanitizeText(message, 2500);
    const lang = isValidLanguage(language) ? language : 'ta';

    if (cleanName.length < 2) {
      return res.status(400).json({ success: false, message: 'Please enter your name.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
    }
    if (cleanSubject.length < 3 || cleanMessage.length < 10) {
      return res.status(400).json({ success: false, message: 'Please provide a subject and message (min 10 chars).' });
    }

    const ticket = await ContactMessage.create({
      name: cleanName,
      email: email.trim().toLowerCase(),
      language: lang,
      subject: cleanSubject,
      message: cleanMessage
    });

    const baseUrl = process.env.APP_BASE_URL || `${req.protocol}://${req.get('host')}`;
    sendSupportEmails(ticket, baseUrl).catch((e) => console.error('[CONTACT] Email error:', e));

    return res.status(201).json({
      success: true,
      message: lang === 'ta'
        ? 'உங்கள் செய்தி வெற்றிகரமாக அனுப்பப்பட்டது! நாங்கள் விரைவில் தொடர்பு கொள்வோம்.'
        : 'Your message has been sent successfully! We will get back to you soon.'
    });
  } catch (err) {
    console.error('[CONTACT] Submit error:', err);
    return res.status(500).json({ success: false, message: 'Failed to send message.' });
  }
};
