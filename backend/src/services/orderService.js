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

const normalizeQuantities = (rawItems) => {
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

  return quantities;
};

const loadProducts = async (quantities) => {
  const products = await Product.find({ _id: { $in: [...quantities.keys()] } });

  if (products.length !== quantities.size) {
    throw httpError(400, 'Un des produits sélectionnés est introuvable.');
  }

  return products;
};

// Construit des lignes de commande fiables côté serveur : les prix, noms et
// disponibilités viennent de la base, jamais du navigateur.
export const buildOrderItems = async (rawItems) => {
  const quantities = normalizeQuantities(rawItems);
  const products = await loadProducts(quantities);

  return products.map((product) => {
    if (!product.isAvailable) {
      throw httpError(
        400,
        `Le produit « ${product.name} » n'est plus disponible à la précommande.`
      );
    }

    if (product.category === 'surplus') {
      throw httpError(
        400,
        `Les invendus « ${product.name} » se commandent uniquement en express, entre 07 h 00 et 15 h 00.`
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

// Lignes d'une commande express : uniquement des invendus publiés, avec un
// contrôle de stock explicite avant la décrémentation atomique.
export const buildExpressItems = async (rawItems) => {
  const quantities = normalizeQuantities(rawItems);
  const products = await loadProducts(quantities);

  return products.map((product) => {
    if (!product.isAvailable) {
      throw httpError(
        400,
        `Le produit « ${product.name} » n'est plus disponible.`
      );
    }

    if (product.category !== 'surplus') {
      throw httpError(
        400,
        `Le produit « ${product.name} » n'est pas un invendu : la vente express est réservée aux surplus.`
      );
    }

    const quantity = quantities.get(String(product._id));
    const stock = Number(product.stock) || 0;

    if (stock < quantity) {
      throw httpError(
        400,
        `Stock insuffisant pour « ${product.name} » : ${stock} unité(s) disponible(s).`
      );
    }

    return {
      product: product._id,
      name: product.name,
      unitPrice: product.price,
      quantity,
      lineTotal: roundMoney(product.price * quantity),
    };
  });
};

// Décrémente le stock de façon atomique. Chaque filtre revérifie le stock au
// moment de l'écriture : deux commandes simultanées ne peuvent pas vendre la
// même unité. En cas d'échec partiel, les réservations déjà faites sont
// restituées.
export const reserveExpressStock = async (items) => {
  const reserved = [];

  try {
    for (const item of items) {
      const updated = await Product.findOneAndUpdate(
        {
          _id: item.product,
          category: 'surplus',
          isAvailable: true,
          stock: { $gte: item.quantity },
        },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );

      if (!updated) {
        throw httpError(400, `Stock insuffisant pour « ${item.name} ».`);
      }

      reserved.push({ product: item.product, quantity: item.quantity });
    }

    return reserved;
  } catch (error) {
    await restoreStock(reserved);
    throw error;
  }
};

export const restoreStock = async (items) => {
  if (!Array.isArray(items) || items.length === 0) return;

  await Promise.all(
    items.map((item) =>
      Product.updateOne(
        { _id: item.product },
        { $inc: { stock: item.quantity } }
      )
    )
  );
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
