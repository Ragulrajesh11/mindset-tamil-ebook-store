const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^[0-9+\-\s()]{7,20}$/;

function sanitizeText(str, maxLen = 500) {
  if (typeof str !== 'string') return '';
  return str.replace(/[<>]/g, '').trim().slice(0, maxLen);
}

function isValidEmail(email) {
  return typeof email === 'string' && EMAIL_REGEX.test(email.trim()) && email.length <= 160;
}

function isValidPhone(phone) {
  if (!phone) return true; // optional
  return typeof phone === 'string' && PHONE_REGEX.test(phone.trim());
}

function isValidLanguage(lang) {
  return lang === 'ta' || lang === 'en';
}

module.exports = { sanitizeText, isValidEmail, isValidPhone, isValidLanguage };
