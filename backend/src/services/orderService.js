import mongoose from 'mongoose';
import Product from '../models/Product.js';
import PostalZone from '../models/PostalZone.js';

export const httpError = (status, message) => {
  const error = new Error(message);
  error.status = status;
  return error;
};

export const roundMoney = (value) =>
  Math.round((Number(value) + Number.EPSILON) * 100) / 100;

// Construit des lignes de commande fiables côté serveur : les prix, noms et
// disponibilités viennent de la base, jamais du navigateur.
export const buildOrderItems = async (rawItems) => {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw httpError(400, 'Votre panier est vide. Ajoutez au moins un produit.');
  }

  const quantities = new Map();

  for (const raw of rawItems) {
    const productId = raw?.productId || raw?.product || raw?._id;
    const quantity = Number(raw?.quantity);

    if (!productId) {
      throw httpError(400, 'Un produit du panier est invalide.');
    }
    if (!mongoose.isValidObjectId(productId)) {
      throw httpError(400, 'Un identifiant produit est invalide.');
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      throw httpError(
        400,
        'Chaque quantité doit être un nombre entier compris entre 1 et 99.'
      );
    }

    const key = String(productId);
    const mergedQuantity = (quantities.get(key) || 0) + quantity;

    if (mergedQuantity > 99) {
      throw httpError(
        400,
        'La quantité maximale est de 99 unités par produit.'
      );
    }

    quantities.set(key, mergedQuantity);
  }

  const products = await Product.find({ _id: { $in: [...quantities.keys()] } });

  if (products.length !== quantities.size) {
    throw httpError(400, 'Un des produits sélectionnés est introuvable.');
  }

  return products.map((product) => {
    if (!product.isAvailable) {
      throw httpError(
        400,
        `Le produit « ${product.name} » n'est plus disponible à la précommande.`
      );
    }

    const quantity = quantities.get(String(product._id));

    return {
      product: product._id,
      name: product.name,
      unitPrice: product.price,
      quantity,
      lineTotal: roundMoney(product.price * quantity),
    };
  });
};

export const getActiveZone = async (postalCode) => {
  const code = String(postalCode || '').trim();

  if (!code) {
    throw httpError(400, 'Veuillez renseigner votre code postal de livraison.');
  }

  const zone = await PostalZone.findOne({ code, isActive: true });

  if (!zone) {
    throw httpError(
      400,
      `Désolé, le code postal ${code} n'est pas couvert par nos livraisons.`
    );
  }

  return zone;
};

export const computeOrderTotals = (items, deliveryFee = 0) => {
  const subtotal = roundMoney(
    items.reduce((sum, item) => sum + item.lineTotal, 0)
  );
  const fee = roundMoney(deliveryFee);
  const total = roundMoney(subtotal + fee);

  return { subtotal, deliveryFee: fee, total };
};
