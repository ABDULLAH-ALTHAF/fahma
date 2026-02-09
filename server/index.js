import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import classRoutes from './routes/class.js';
import studentRoutes from './routes/student.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Routes
// We will create these route files next, for now just importing them potentially causing error if I run before creating them.
// Actually, I should create the folders first or just write the files. 
// I will create the folders in the next step.
// For now, let's comment out the routes import and usage until files exist to avoid crash if run immediately. 
// Or better, I will create them right after.

app.use('/api/auth', authRoutes);
app.use('/api/class', classRoutes);
app.use('/api/student', studentRoutes);

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.error('MongoDB connection error:', err));

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
