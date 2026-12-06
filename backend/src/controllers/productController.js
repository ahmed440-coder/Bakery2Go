import Product from '../models/Product.js';
import {
  assertExpressWindowOpen,
  getExpressWindowInfo,
} from '../services/expressService.js';

const SURPLUS_CATEGORY = 'surplus';

// Public: GET /api/products
export const getProducts = async (req, res) => {
  try {
    const { category, available } = req.query;
    const filter = {};

    if (category && category !== 'all') {
      filter.category = category;
    }
    if (available === 'true') {
      filter.isAvailable = true;
    }

    // Les invendus ne sont visibles qu'une fois publiés (stock > 0). Hors
    // publication, ils restent gérés depuis l'espace boulanger.
    if (category === SURPLUS_CATEGORY) {
      filter.isAvailable = true;
      filter.stock = { $gt: 0 };
    } else if (!category || category === 'all') {
      filter.$or = [
        { category: { $ne: SURPLUS_CATEGORY } },
        { category: SURPLUS_CATEGORY, isAvailable: true, stock: { $gt: 0 } },
      ];
    }

    const products = await Product.find(filter).sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors du chargement du catalogue', error: error.message });
  }
};

// Public: GET /api/products/surplus
// Liste les invendus publiés et expose l'état de la fenêtre express.
export const getSurplusProducts = async (_req, res) => {
  try {
    const products = await Product.find({
      category: SURPLUS_CATEGORY,
      isAvailable: true,
      stock: { $gt: 0 },
    }).sort({ name: 1 });

    res.json({
      window: getExpressWindowInfo(),
      products,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Impossible de charger les surplus express.',
      error: error.message,
    });
  }
};

// Boulanger: GET /api/products/surplus/manage
// Vue complète (y compris stock nul) pour préparer la publication.
export const getSurplusManagement = async (_req, res) => {
  try {
    const products = await Product.find({ category: SURPLUS_CATEGORY }).sort({
      name: 1,
    });

    res.json({
      window: getExpressWindowInfo(),
      products,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Impossible de charger la gestion des surplus.',
      error: error.message,
    });
  }
};

// Boulanger: PATCH /api/products/:id/surplus
// Publication / mise à jour des quantités d'invendus, uniquement pendant la
// fenêtre 07 h 00 – 15 h 00 (US7 / BF-B2).
export const updateSurplusStock = async (req, res) => {
  try {
    assertExpressWindowOpen();

    const stock = Number(req.body?.stock);

    if (!Number.isInteger(stock) || stock < 0 || stock > 999) {
      return res.status(400).json({
        message: 'La quantité doit être un nombre entier compris entre 0 et 999.',
      });
    }

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Produit introuvable.' });
    }

    if (product.category !== SURPLUS_CATEGORY) {
      return res.status(400).json({
        message:
          'Seuls les produits de la catégorie Anti-Gaspi peuvent être publiés en express.',
      });
    }

    product.stock = stock;
    // Un surplus publié doit être commandable (le stock et la fenêtre font foi).
    if (stock > 0) {
      product.isAvailable = true;
    }
    await product.save();

    res.json({
      message:
        stock > 0
          ? `Surplus publié : ${stock} unité(s) disponible(s) pour la vente express.`
          : 'Surplus retiré de la vente express.',
      product,
      window: getExpressWindowInfo(),
    });
  } catch (error) {
    res.status(error.status || 500).json({
      message:
        error.status === 400
          ? error.message
          : 'Impossible de publier le surplus.',
      error: error.message,
    });
  }
};

// Boulanger / Admin: POST /api/products
export const createProduct = async (req, res) => {
  try {
    const { name, description, price, category, image, isAvailable } = req.body;
    if (!name || price === undefined) {
      return res.status(400).json({ message: 'Nom et prix du produit requis' });
    }

    // Le stock des invendus est géré exclusivement par la publication express,
    // qui contrôle la fenêtre 07 h 00 – 15 h 00.
    const product = await Product.create({
      name,
      description,
      price,
      category: category || 'pain',
      image: image || '',
      isAvailable: isAvailable ?? true,
      stock: 0,
    });

    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors de l’ajout du produit', error: error.message });
  }
};

// Boulanger / Admin: PATCH /api/products/:id
export const updateProduct = async (req, res) => {
  try {
    if (Object.prototype.hasOwnProperty.call(req.body, 'stock')) {
      return res.status(400).json({
        message:
          'La quantité d’invendus se met à jour via la publication des surplus, entre 07 h 00 et 15 h 00.',
      });
    }

    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      return res.status(404).json({ message: 'Produit introuvable' });
    }

    res.json(product);
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors de la mise à jour', error: error.message });
  }
};

// Boulanger / Admin: DELETE /api/products/:id
export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Produit introuvable' });
    }
    res.json({ message: 'Produit supprimé' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors de la suppression', error: error.message });
  }
};
