import PostalZone from '../models/PostalZone.js';

// Public: GET /api/zones/check/:code
export const checkPostalCode = async (req, res) => {
  try {
    const code = req.params.code.trim();
    const zone = await PostalZone.findOne({ code, isActive: true });

    if (!zone) {
      return res.json({
        eligible: false,
        message: `Désolé, le code postal ${code} n'est pas encore couvert.`,
      });
    }

    res.json({
      eligible: true,
      zone: {
        code: zone.code,
        city: zone.city,
        deliveryFee: zone.deliveryFee,
      },
      message: `Bonne nouvelle ! Livraison disponible à ${zone.city}.`,
    });
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors de la vérification du code postal', error: error.message });
  }
};

// Public / Admin: GET /api/zones
export const getAllZones = async (_req, res) => {
  try {
    const zones = await PostalZone.find().sort({ code: 1 });
    res.json(zones);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

// Admin: POST /api/zones
export const createZone = async (req, res) => {
  try {
    const { code, city, deliveryFee } = req.body;
    if (!code || !city) {
      return res.status(400).json({ message: 'Code postal et ville requis' });
    }

    const exists = await PostalZone.findOne({ code: code.trim() });
    if (exists) {
      return res.status(400).json({ message: 'Ce code postal existe déjà' });
    }

    const zone = await PostalZone.create({
      code: code.trim(),
      city: city.trim(),
      deliveryFee: deliveryFee ?? 0,
    });

    res.status(201).json(zone);
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors de la création de la zone', error: error.message });
  }
};

// Admin: PATCH /api/zones/:id/toggle
export const toggleZone = async (req, res) => {
  try {
    const zone = await PostalZone.findById(req.params.id);
    if (!zone) {
      return res.status(404).json({ message: 'Zone introuvable' });
    }

    zone.isActive = !zone.isActive;
    await zone.save();
    res.json(zone);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};