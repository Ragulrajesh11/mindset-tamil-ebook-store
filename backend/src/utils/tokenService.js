const crypto = require('crypto');

const SECRET = () => process.env.DOWNLOAD_TOKEN_SECRET || process.env.JWT_SECRET || 'mindset_tamil_dev_download_secret_change_me';

function generateDownloadToken(order) {
  const expiryMinutes = parseInt(process.env.DOWNLOAD_LINK_EXPIRY_MINUTES || '60', 10);
  const expiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000);
  const randomNonce = crypto.randomBytes(20).toString('hex');
  const payload = `${order.orderNumber}:${order.language}:${expiresAt.getTime()}:${randomNonce}`;
  const sig = crypto.createHmac('sha256', SECRET()).update(payload).digest('hex');
  const token = Buffer.from(`${payload}:${sig}`).toString('base64url');
  return { token, expiresAt };
}

function verifyDownloadTokenSignature(token) {
  try {
    const decoded = Buffer.from(token, 'base64url').toString('utf8');
    const parts = decoded.split(':');
    if (parts.length !== 5) return { valid: false, reason: 'malformed' };
    const [orderNumber, language, expiresMsStr, nonce, sig] = parts;
    const payload = `${orderNumber}:${language}:${expiresMsStr}:${nonce}`;
    const expectedSig = crypto.createHmac('sha256', SECRET()).update(payload).digest('hex');
    const sigBuf = Buffer.from(sig, 'hex');
    const expBuf = Buffer.from(expectedSig, 'hex');
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return { valid: false, reason: 'invalid_signature' };
    }
    const expiresMs = parseInt(expiresMsStr, 10);
    if (Number.isNaN(expiresMs) || Date.now() > expiresMs) {
      return { valid: false, reason: 'expired', orderNumber, language };
    }
    return { valid: true, orderNumber, language, expiresAt: new Date(expiresMs) };
  } catch (err) {
    return { valid: false, reason: 'malformed' };
  }
}

module.exports = { generateDownloadToken, verifyDownloadTokenSignature };
