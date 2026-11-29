import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const generateToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET, {expiresIn: '7d'});
};

export const register = async (req, res) => {
    try {
        const {name, email, password, postalCode} = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({message : 'name, email and password are required'});
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).json({message : 'this email was already used'});
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role: 'client',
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
        res.status(500).json({message: 'email or password is incorrect', error: error.message});
    }
};

export const login = async (req, res) => {
    try{
        const {email, password} = req.body;

        const user = await User.findOne({email});
        if(!user){
            return res.status(401).json({message: 'email or password is incorrect'});
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if(!isMatch){
            return res.status(401).json({message:  'email or password is incorrect'});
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
        res.status(500).json({message: 'error occured!', error: error.message});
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