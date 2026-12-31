const mongoose = require('mongoose');

const ebookSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    titleTa: { type: String, required: true, trim: true },
    titleEn: { type: String, required: true, trim: true },
    subtitleTa: { type: String, default: '' },
    subtitleEn: { type: String, default: '' },
    shortDescTa: { type: String, required: true },
    shortDescEn: { type: String, required: true },
    descriptionTa: { type: String, required: true },
    descriptionEn: { type: String, required: true },
    priceInr: { type: Number, required: true, min: 1, default: 99 },
    originalPriceInr: { type: Number, default: 199 },
    pagesCount: { type: Number, default: 30 },
    authorTa: { type: String, default: 'மைண்ட்செட் தமிழ்' },
    authorEn: { type: String, default: 'Mindset Tamil' },
    coverTaUrl: { type: String, default: '/assets/images/cover-tamil.png' },
    coverEnUrl: { type: String, default: '/assets/images/cover-english.png' },
    benefitsTa: [{ type: String }],
    benefitsEn: [{ type: String }],
    chaptersTa: [{ type: String }],
    chaptersEn: [{ type: String }],
    // Private filenames stored outside public webroot (in backend/private_storage/ebooks/)
    pdfFileTa: { type: String, default: '' },
    pdfFileEn: { type: String, default: '' },
    isFeatured: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Ebook', ebookSchema);
