require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const connectDB = require('./config/db');
const apiRoutes = require('./routes/apiRoutes');
const { seedDatabase } = require('./utils/seed');

const app = express();

// Security headers (allowing Razorpay checkout script & Google Fonts)
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", 'https://checkout.razorpay.com'],
        frameSrc: ["'self'", 'https://api.razorpay.com', 'https://checkout.razorpay.com'],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com'],
        imgSrc: ["'self'", 'data:', 'https:'],
        connectSrc: ["'self'", 'https://api.razorpay.com', 'https://lumberjack.razorpay.com']
      }
    }
  })
);

app.use(
  cors({
    origin: process.env.FRONTEND_URL || true,
    credentials: true
  })
);

// Preserve raw body for Razorpay webhook signature verification
app.use(
  express.json({
    limit: '1mb',
    verify: (req, res, buf) => {
      req.rawBody = buf;
    }
  })
);
app.use(express.urlencoded({ extended: true }));

// API Routes
app.use('/api', apiRoutes);

// Serve Public Frontend Static Files (NOTE: private_storage is strictly OUTSIDE frontend/)
const frontendDir = path.join(__dirname, '../../frontend');
app.use(express.static(frontendDir));

// Friendly route aliases for clean URLs
const pageMap = {
  '/store': 'ebooks.html',
  '/ebooks': 'ebooks.html',
  '/ebook': 'ebook-details.html',
  '/about': 'about.html',
  '/contact': 'contact.html',
  '/faq': 'faq.html',
  '/privacy': 'privacy.html',
  '/terms': 'terms.html',
  '/refund': 'refund.html',
  '/order-success': 'order-success.html',
  '/payment-failed': 'payment-failed.html',
  '/download': 'download.html',
  '/admin': 'admin/index.html'
};

Object.entries(pageMap).forEach(([route, file]) => {
  app.get(route, (req, res) => {
    res.sendFile(path.join(frontendDir, file));
  });
});

// Global error handler (including Multer upload errors)
app.use((err, req, res, next) => {
  console.error('[SERVER ERROR]', err.message);
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ success: false, message: 'PDF file exceeds the 50 MB size limit.' });
  }
  return res.status(400).json({ success: false, message: err.message || 'Unexpected server error.' });
});

const PORT = parseInt(process.env.PORT || '5000', 10);

async function start() {
  await connectDB();
  await seedDatabase(false);
  app.listen(PORT, () => {
    console.log(`[SERVER] Mindset Tamil running at http://localhost:${PORT}`);
  });
}

if (require.main === module) {
  start();
}

module.exports = app;
