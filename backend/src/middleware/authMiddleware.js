import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if(!authHeader || !authHeader.startsWith('Bearer ')){
        return res.status(401).json({message: 'Authentification requise : jeton manquant.'});
    }
    try{
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = await User.findById(decoded.id).select('-password');
        if(!req.user){
            return res.status(401).json({message: 'Utilisateur introuvable.'});
        }
        next();
    }catch(error){
        return res.status(401).json({ message: 'Jeton invalide ou expiré.'});
    }
};
export const authorizeRoles = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({
                message: `Accès refusé : le rôle « ${req.user?.role || 'inconnu'} » n'est pas autorisé.`,
            });
        }
        next();
    };
};
