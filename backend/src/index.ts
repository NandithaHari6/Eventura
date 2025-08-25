import express from "express";
import * as dotenv from 'dotenv';
import cors from 'cors';
import { AppDataSource } from './data-source';
import authRoutes from './routes/auth.routes';
import profileRoutes from './routes/profile.routes';
import guestRoutes from './routes/guest.routes';
import eventRoutes from './routes/event.routes';


dotenv.config();

AppDataSource.initialize()
    .then(() => {
        console.log('Data Source has been initialized!');

        const app = express();
        const port = process.env.PORT || 3001;

        app.use(cors());
        app.use(express.json());

        app.use('/api/auth', authRoutes);
        app.use('/api/profile', profileRoutes);
        app.use('/api/guests', guestRoutes);
        app.use('/api/events', eventRoutes);

        app.listen(port, () => {
            console.log(`Server is running on http://localhost:${port}`);
        });
    })
    .catch((err) => {
        console.error('Error during Data Source initialization', err);
    });
