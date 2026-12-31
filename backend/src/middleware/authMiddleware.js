const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

async function requireAdminAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) {
      return res.status(401).json({ success: false, message: 'Authentication token required.' });
    }
    const secret = process.env.JWT_SECRET || 'mindset_tamil_dev_jwt_secret_change_me';
    const decoded = jwt.verify(token, secret);
    const admin = await Admin.findById(decoded.id).select('-passwordHash');
    if (!admin) {
      return res.status(401).json({ success: false, message: 'Invalid admin session.' });
    }
    req.admin = admin;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Session expired or unauthorized.' });
  }
}

module.exports = { requireAdminAuth };
