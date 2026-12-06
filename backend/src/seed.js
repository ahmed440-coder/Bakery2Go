import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import connectDB from './config/db.js';
import User from './models/User.js';
import PostalZone from './models/PostalZone.js';
import Product from './models/Product.js';

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();

    await PostalZone.deleteMany();
    await Product.deleteMany();

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    await User.findOneAndUpdate(
      { email: 'admin@bakery2go.tn' },
      { name: 'Admin Bakery2Go', email: 'admin@bakery2go.tn', password: hashedPassword, role: 'admin', postalCode: '5000' },
      { upsert: true }
    );

    await User.findOneAndUpdate(
      { email: 'boulanger@bakery2go.tn' },
      { name: 'Chef Boulanger', email: 'boulanger@bakery2go.tn', password: hashedPassword, role: 'boulanger', postalCode: '5000' },
      { upsert: true }
    );

    await User.findOneAndUpdate(
      { email: 'client@bakery2go.tn' },
      { name: 'Client Démo', email: 'client@bakery2go.tn', password: hashedPassword, role: 'client', postalCode: '5000' },
      { upsert: true }
    );

    await PostalZone.insertMany([
      { code: '5000', city: 'Monastir Centre', deliveryFee: 2.0, isActive: true },
      { code: '5060', city: 'Monastir Facultés / Skanes', deliveryFee: 2.5, isActive: true },
      { code: '4000', city: 'Sousse Centre', deliveryFee: 3.5, isActive: true },
      { code: '4180', city: 'Houmt Souk', deliveryFee: 3.0, isActive: false },
    ]);

    await Product.insertMany([
      { name: 'Baguette Tradition', description: 'Croustillante à souhait, farine de blé sélectionnée.', price: 0.9, category: 'pain', isAvailable: true },
      { name: 'Pain Complet aux Céréales', description: 'Riche en fibres, graines de lin et tournesol.', price: 2.4, category: 'pain', isAvailable: true },
      { name: 'Croissant Pur Beurre', description: 'Feuilletage doré au beurre frais.', price: 1.8, category: 'viennoiserie', isAvailable: true },
      { name: 'Pain au Chocolat', description: 'Deux barres de chocolat noir fondant.', price: 2.0, category: 'viennoiserie', isAvailable: true },
      { name: 'Éclair au Café', description: 'Pâte à choux garnie de crème pâtissière au café.', price: 3.5, category: 'patisserie', isAvailable: true },
      { name: 'Panier Anti-Gaspi Matin', description: 'Assortiment surprise de viennoiseries de la veille (-50%).', price: 4.5, category: 'surplus', isAvailable: true, stock: 0 },
    ]);

    console.log('Seed completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
};

seedData();
