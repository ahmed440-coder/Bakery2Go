import mongoose from 'mongoose';

const sheetItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    orderQuantity: {
      type: Number,
      default: 0,
      min: 0,
    },
    subscriptionQuantity: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { _id: false }
);

const productionSheetSchema = new mongoose.Schema(
  {
    // Clé locale YYYY-MM-DD : garantit une seule feuille par jour.
    date: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    sheetDate: {
      type: Date,
      required: true,
    },
    items: {
      type: [sheetItemSchema],
      default: [],
    },
    totalItems: {
      type: Number,
      default: 0,
      min: 0,
    },
    orderCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    lockedOrderCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    subscriptionCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    generatedAt: {
      type: Date,
      default: Date.now,
    },
    generatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    generatedByRole: {
      type: String,
      default: 'systeme',
    },
    source: {
      type: String,
      enum: ['auto', 'manuel'],
      default: 'manuel',
    },
  },
  { timestamps: true }
);

export default mongoose.model('ProductionSheet', productionSheetSchema);
