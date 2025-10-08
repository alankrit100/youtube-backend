const User = require('../models/User');
const jwt = require('jsonwebtoken');

// This helper function is correct.
const generateToken = (id, role) => {
    // We need to use the full function signature for sign
    return jwt.sign({ id, role }, process.env.JWT_ACCESS_SECRET, { 
        expiresIn: process.env.JWT_ACCESS_EXPIRES_IN 
    });
};

// @desc      Register a new user
// @route     POST /api/auth/register
// @access    Public
const register = async (req, res, next) => { // Changed to a constant
    const { name, email, password, role } = req.body;
    try {
        let user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ success: false, error: 'User already exists' });
        }

        user = await User.create({ name, email, password, role });

        const token = generateToken(user._id, user.role);

        res.status(201).json({
            success: true,
            token,
            data: user
        });
    } catch (err) {
        next(err); // Pass error to the centralized error handler
    }
};

// @desc      Login user
// @route     POST /api/auth/login
// @access    Public
const login = async (req, res, next) => { // Changed to a constant
    const { email, password } = req.body;
    try {
        if (!email || !password) {
            return res.status(400).json({ success: false, error: 'Please provide an email and password' });
        }

        const user = await User.findOne({ email }).select('+password');
        if (!user) {
            return res.status(401).json({ success: false, error: 'Invalid credentials' });
        }

        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.status(401).json({ success: false, error: 'Invalid credentials' });
        }

        const token = generateToken(user._id, user.role);

        res.status(200).json({
            success: true,
            token,
            data: user
        });
    } catch (err) {
        next(err); // Pass error to the centralized error handler
    }
};

// Export the functions correctly
module.exports = {
    register,
    login,
    generateToken
};