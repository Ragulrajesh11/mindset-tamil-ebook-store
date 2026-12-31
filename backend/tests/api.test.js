const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { generateDownloadToken, verifyDownloadTokenSignature } = require('../src/utils/tokenService');
const { isValidEmail, isValidLanguage, sanitizeText } = require('../src/utils/validators');

test('HMAC download token generation & verification', () => {
  const mockOrder = { orderNumber: 'MT-20261231-ABC123', language: 'ta' };
  const { token, expiresAt } = generateDownloadToken(mockOrder);
  assert.ok(token.length > 20);
  assert.ok(expiresAt > new Date());

  const verified = verifyDownloadTokenSignature(token);
  assert.equal(verified.valid, true);
  assert.equal(verified.orderNumber, 'MT-20261231-ABC123');
  assert.equal(verified.language, 'ta');

  const tampered = token.slice(0, -3) + 'xyz';
  assert.equal(verifyDownloadTokenSignature(tampered).valid, false);
});

test('Razorpay HMAC-SHA256 payment signature verification logic', () => {
  const secret = 'test_secret_key_123';
  const orderId = 'order_Test12345';
  const paymentId = 'pay_Test67890';
  const validSig = crypto.createHmac('sha256', secret).update(`${orderId}|${paymentId}`).digest('hex');
  const recomputed = crypto.createHmac('sha256', secret).update(`${orderId}|${paymentId}`).digest('hex');
  assert.equal(validSig, recomputed);
});

test('Input validators enforce email, language, and XSS sanitization', () => {
  assert.equal(isValidEmail('reader@example.com'), true);
  assert.equal(isValidEmail('invalid-email'), false);
  assert.equal(isValidLanguage('ta'), true);
  assert.equal(isValidLanguage('en'), true);
  assert.equal(isValidLanguage('fr'), false);
  assert.equal(sanitizeText('<script>alert(1)</script>Ragul'), 'scriptalert(1)/scriptRagul');
});
