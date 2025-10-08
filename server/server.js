require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const cors = require('cors');
const passport = require('passport');

const app = express();
const PORT = process.env.PORT || 5000;

// === Middleware ===

app.use(express.json());
app.use(cors());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Passport Config (for OAuth login flow)
require('./config/passport')(passport);
app.use(passport.initialize());

// === Database Connection ===
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB connected successfully.');
    } catch (err) {
        console.error('Database Connection Error:', err.message);
        process.exit(1);
    }
};
connectDB();

// === Route Imports (Corrected) ===
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const projectRoutes = require('./routes/projects');
const { projectVideoRouter, videoRouter } = require('./routes/videos'); // Single, correct import for videos
const errorHandler = require('./middleware/error'); // Correctly import the single function

// === Route Mounting ===
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/projects/:projectId/videos', projectVideoRouter); // Nested video routes
app.use('/api/videos', videoRouter); // Top-level video routes

// === Health Check & Welcome Route ===
app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'ok', message: 'API is running' });
});
app.get('/', (req, res) => {
    res.send('Welcome to the Youtube Mediator API!');
});

// === Centralized Error Handler (Must be LAST) ===
app.use(errorHandler);

// === Start Server ===
app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});