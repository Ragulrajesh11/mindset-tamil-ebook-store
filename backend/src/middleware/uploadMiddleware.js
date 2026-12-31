const path = require('path');
const fs = require('fs');
const multer = require('multer');

const STORAGE_DIR = path.join(__dirname, '../../private_storage/ebooks');
fs.mkdirSync(STORAGE_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, STORAGE_DIR);
  },
  filename: (req, file, cb) => {
    const lang = req.body.language === 'en' ? 'en' : 'ta';
    const slug = (req.params.slug || 'ebook').replace(/[^a-z0-9-]/gi, '').toLowerCase();
    const safeName = `${slug}-${lang}-${Date.now()}.pdf`;
    cb(null, safeName);
  }
});

function fileFilter(req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase();
  if (file.mimetype !== 'application/pdf' || ext !== '.pdf') {
    return cb(new Error('Only valid PDF files (.pdf) are allowed.'), false);
  }
  cb(null, true);
}

const uploadPdf = multer({
  storage,
  fileFilter,
  limits: { fileSize: 50 * 1024 * 1024 } // 50 MB max
});

function verifyPdfMagicBytes(filePath) {
  const fd = fs.openSync(filePath, 'r');
  const buffer = Buffer.alloc(5);
  fs.readSync(fd, buffer, 0, 5, 0);
  fs.closeSync(fd);
  return buffer.toString('utf8') === '%PDF-';
}

module.exports = { uploadPdf, verifyPdfMagicBytes, STORAGE_DIR };
