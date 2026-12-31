const mongoose = require('mongoose');

const downloadLogSchema = new mongoose.Schema(
  {
    downloadedAt: { type: Date, default: Date.now },
    ipAddress: { type: String },
    userAgent: { type: String },
    language: { type: String, enum: ['ta', 'en'] }
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    ebookId: { type: mongoose.Schema.Types.ObjectId, ref: 'Ebook', required: true },
    ebookSlug: { type: String, required: true },
    ebookTitleSnapshot: { type: String, required: true },
    language: { type: String, enum: ['ta', 'en'], required: true },
    customerName: { type: String, required: true, trim: true },
    customerEmail: { type: String, required: true, lowercase: true, trim: true, index: true },
    customerPhone: { type: String, trim: true, default: '' },
    amountInr: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    status: {
      type: String,
      enum: ['created', 'paid', 'failed'],
      default: 'created',
      index: true
    },
    razorpayOrderId: { type: String, required: true, unique: true, index: true },
    razorpayPaymentId: { type: String, sparse: true, unique: true },
    razorpaySignature: { type: String },
    failureReason: { type: String, default: '' },
    paidAt: { type: Date },
    // Time-limited secure download token metadata
    downloadToken: { type: String, index: true },
    downloadTokenExpiresAt: { type: Date },
    downloadCount: { type: Number, default: 0 },
    maxDownloads: { type: Number, default: 5 },
    downloadLogs: [downloadLogSchema],
    emailSentAt: { type: Date }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
