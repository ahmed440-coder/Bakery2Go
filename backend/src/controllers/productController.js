import Product from '../models/Product.js';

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

    const products = await Product.find(filter).sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors du chargement du catalogue', error: error.message });
  }
};

// Boulanger / Admin: POST /api/products
export const createProduct = async (req, res) => {
  try {
    const { name, description, price, category, image, isAvailable } = req.body;
    if (!name || price === undefined) {
      return res.status(400).json({ message: 'Nom et prix du produit requis' });
    }

    const product = await Product.create({
      name,
      description,
      price,
      category: category || 'pain',
      image: image || '',
      isAvailable: isAvailable ?? true,
    });

    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors de l’ajout du produit', error: error.message });
  }
};

// Boulanger / Admin: PATCH /api/products/:id
export const updateProduct = async (req, res) => {
  try {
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