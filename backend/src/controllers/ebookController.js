const Ebook = require('../models/Ebook');

function sanitizePublicEbook(doc) {
  const obj = doc.toObject ? doc.toObject() : doc;
  // NEVER expose private filesystem filenames publicly!
  const hasTamilPdf = Boolean(obj.pdfFileTa);
  const hasEnglishPdf = Boolean(obj.pdfFileEn);
  delete obj.pdfFileTa;
  delete obj.pdfFileEn;
  return {
    ...obj,
    availableFormats: {
      ta: hasTamilPdf,
      en: hasEnglishPdf
    }
  };
}

exports.listEbooks = async (req, res) => {
  try {
    const ebooks = await Ebook.find({ isActive: true }).sort({ isFeatured: -1, createdAt: 1 });
    res.json({ success: true, ebooks: ebooks.map(sanitizePublicEbook) });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to load ebooks.' });
  }
};

exports.getEbookBySlug = async (req, res) => {
  try {
    const slug = String(req.params.slug || '').trim().toLowerCase();
    const ebook = await Ebook.findOne({ slug, isActive: true });
    if (!ebook) {
      return res.status(404).json({ success: false, message: 'Ebook not found.' });
    }
    res.json({ success: true, ebook: sanitizePublicEbook(ebook) });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch ebook details.' });
  }
};
