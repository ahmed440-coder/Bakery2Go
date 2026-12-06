import mongoose from 'mongoose';

const subscriptionItemSchema = new mongoose.Schema(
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
  },
  { _id: false }
);

const subscriptionSchema = new mongoose.Schema(
  {
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    label: {
      type: String,
      trim: true,
      default: 'Mon abonnement',
    },
    items: {
      type: [subscriptionItemSchema],
      validate: {
        validator: (items) => Array.isArray(items) && items.length > 0,
        message: 'Un abonnement doit contenir au moins un produit.',
      },
    },
    // Jours de la semaine au format JavaScript : 0 = dimanche, 1 = lundi ...
    weekdays: {
      type: [Number],
      validate: {
        validator: (days) =>
          Array.isArray(days) &&
          days.length > 0 &&
          days.every((day) => Number.isInteger(day) && day >= 0 && day <= 6),
        message: 'Sélectionnez au moins un jour de livraison valide.',
      },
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
    startDate: {
      type: Date,
      required: true,
    },
    // Statuts en français conformes au backlog : actif, en pause, annulé.
    status: {
      type: String,
      enum: ['active', 'en_pause', 'annulee'],
      default: 'active',
      index: true,
    },
    pausedAt: {
      type: Date,
      default: undefined,
    },
    cancelledAt: {
      type: Date,
      default: undefined,
    },
  },
  { timestamps: true }
);

subscriptionSchema.index({ status: 1, weekdays: 1, startDate: 1 });

export default mongoose.model('Subscription', subscriptionSchema);
