import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import postalZoneRoutes from './routes/postalZoneRoutes.js';
import productRoutes from './routes/productRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import subscriptionRoutes from './routes/subscriptionRoutes.js';
import productionSheetRoutes from './routes/productionSheetRoutes.js';
import devRoutes from './routes/devRoutes.js';
import clockRoutes from './routes/clockRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { startMidnightScheduler } from './services/midnightScheduler.js';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/zones', postalZoneRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/production-sheets', productionSheetRoutes);
app.use('/api/dev', devRoutes);
app.use('/api/clock', clockRoutes);
app.use('/api/admin', adminRoutes);

app.get('/api/health', (req,res) => {
    res.json({ status: 'ok', service: 'bakery2go-api'});
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
        startMidnightScheduler();
    });
};

startServer();
