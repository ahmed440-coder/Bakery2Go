import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const RESET_TOKEN_TTL_MS = 15 * 60 * 1000; // 15 minutes

const generateToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET, {expiresIn: '7d'});
};

const hashResetToken = (token) =>
    crypto.createHash('sha256').update(token).digest('hex');

const PUBLIC_ROLES = ['client', 'boulanger'];

export const register = async (req, res) => {
    try {
        const {name, email, password, postalCode, role} = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({message : 'Veuillez renseigner votre nom, votre adresse e-mail et votre mot de passe.'});
        }

        // Only self-service roles may be created publicly. 'admin' is never allowed here.
        if (role !== undefined && !PUBLIC_ROLES.includes(role)) {
            return res.status(400).json({message : 'Le type de compte demandé n’est pas disponible à l’inscription.'});
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).json({message : 'Cette adresse e-mail est déjà associée à un compte.'});
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role: role || 'client',
            postalCode: postalCode || '',
        });

        res.status(201).json({
            token: generateToken(user._id, user.role),
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                postalCode: user.postalCode,
            },
        });

    } catch (error){
        res.status(500).json({message: 'Une erreur est survenue lors de l’inscription.', error: error.message});
    }
};

export const login = async (req, res) => {
    try{
        const {email, password} = req.body;

        const user = await User.findOne({email});
        if(!user){
            return res.status(401).json({message: 'Adresse e-mail ou mot de passe incorrect.'});
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if(!isMatch){
            return res.status(401).json({message:  'Adresse e-mail ou mot de passe incorrect.'});
        }

        res.json({
            token: generateToken(user._id, user.role),
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                postalCode: user.postalCode,
            },
        });
    } catch (error) {
        res.status(500).json({message: 'Une erreur est survenue lors de la connexion.', error: error.message});
    }
};

export const getMe = async (req, res) => {
    res.json({
        user: {
            id: req.user._id,
            name: req.user.name,
            email: req.user.email,
            role: req.user.role,
            postalCode: req.user.postalCode,
        },
    });
};

// POST /api/auth/forgot-password
export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ message: 'Veuillez saisir votre adresse e-mail.' });
        }

        const user = await User.findOne({ email: String(email).toLowerCase().trim() });

        if (!user) {
            return res.status(404).json({
                message: 'Aucun compte n’est associé à cette adresse e-mail.',
            });
        }

        // Generate a raw token, store only its sha256 hash in the database.
        const resetToken = crypto.randomBytes(32).toString('hex');
        user.resetPasswordToken = hashResetToken(resetToken);
        user.resetPasswordExpire = new Date(Date.now() + RESET_TOKEN_TTL_MS);
        await user.save();

        const clientUrl = (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/$/, '');
        const resetUrl = `${clientUrl}/reset-password/${resetToken}`;

        const response = {
            message: 'Si un compte existe avec cette adresse, un e-mail de réinitialisation vient d’être envoyé.',
        };

        // Dev convenience: expose the reset link so the flow can be tested without SMTP.
        if (process.env.NODE_ENV !== 'production') {
            response.resetUrl = resetUrl;
        }

        res.json(response);
    } catch (error) {
        res.status(500).json({
            message: 'Erreur lors de la demande de réinitialisation.',
            error: error.message,
        });
    }
};

// POST /api/auth/reset-password/:token
export const resetPassword = async (req, res) => {
    try {
        const { token } = req.params;
        const { newPassword } = req.body;

        if (!newPassword || newPassword.length < 6) {
            return res.status(400).json({
                message: 'Le nouveau mot de passe doit contenir au moins 6 caractères.',
            });
        }

        const user = await User.findOne({
            resetPasswordToken: hashResetToken(token),
            resetPasswordExpire: { $gt: Date.now() },
        });

        if (!user) {
            return res.status(400).json({
                message: 'Ce lien de réinitialisation est invalide ou a expiré. Veuillez en demander un nouveau.',
            });
        }

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPassword, salt);
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;
        await user.save();

        res.json({ message: 'Votre mot de passe a été réinitialisé avec succès.' });
    } catch (error) {
        res.status(500).json({
            message: 'Erreur lors de la réinitialisation du mot de passe.',
            error: error.message,
        });
    }
};