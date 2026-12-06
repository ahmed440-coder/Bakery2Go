import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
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
    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    lineTotal: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    items: {
      type: [orderItemSchema],
      validate: {
        validator: (items) => Array.isArray(items) && items.length > 0,
        message: 'Une commande doit contenir au moins un produit.',
      },
    },
    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },
    deliveryFee: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    total: {
      type: Number,
      required: true,
      min: 0,
    },
    postalCode: {
      type: String,
      required: true,
      trim: true,
    },
    city: {
      type: String,
      trim: true,
    },
    address: {
      type: String,
      trim: true,
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    deliveryDate: {
      type: Date,
      required: true,
      index: true,
    },
    // Statuts issus du backlog : verrouillée, en préparation, prête, livrée.
    status: {
      type: String,
      enum: [
        'en_attente',
        'verrouillee',
        'en_preparation',
        'prete',
        'livree',
        'annulee',
      ],
      default: 'en_attente',
      index: true,
    },
    source: {
      type: String,
      enum: ['precommande', 'abonnement', 'express'],
      default: 'precommande',
    },
    lockedAt: {
      type: Date,
      default: undefined,
    },
  },
  { timestamps: true }
);

orderSchema.index({ deliveryDate: 1, status: 1, source: 1 });

export default mongoose.model('Order', orderSchema);
