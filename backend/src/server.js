import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import postalZoneRoutes from './routes/postalZoneRoutes.js';
import productRoutes from './routes/productRoutes.js';
dotenv.config()
connectDB()

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/zones', postalZoneRoutes);
app.use('/api/products', productRoutes);
app.get('/api/health', (req,res) => {
    res.json({ status: 'ok', service: 'bakery2go-api'});
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
})
