const express = require('express');
const router = express.Router();
const passport = require('passport');
const rateLimit = require('express-rate-limit'); // Import rate-limit

// Import auth controller functions
const { register, login, generateToken } = require('../controllers/auth');

// --- MIDDLEWARE ---

// Rate limiting for login to prevent brute force attacks
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10, // Max 10 login attempts per 15 minutes per IP
    message: 'Too many login attempts from this IP, please try again after 15 minutes'
});

// --- LOCAL AUTH ROUTES ---

// @desc      Register a new user
// @route     POST /api/auth/register
// @access    Public
router.post('/register', register);

// @desc      Login a user
// @route     POST /api/auth/login
// @access    Public
router.post('/login', loginLimiter, login);


// --- GOOGLE OAUTH ROUTES ---

// @desc    Auth with Google
// @route   GET /api/auth/google
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'], session: false }));

// @desc    Google auth callback
// @route   GET /api/auth/google/callback
router.get(
    '/google/callback',
    passport.authenticate('google', { failureRedirect: '/login', session: false }),
    (req, res) => {
        const token = generateToken(req.user._id, req.user.role);
        res.redirect(`${process.env.FRONTEND_URL}/auth/success?token=${token}`);
    }
);

// --- GITHUB OAUTH ROUTES ---

// @desc    Auth with GitHub
// @route   GET /api/auth/github
router.get('/github', passport.authenticate('github', { scope: ['user:email'], session: false }));

// @desc    GitHub auth callback
// @route   GET /api/auth/github/callback
router.get(
  '/github/callback',
  passport.authenticate('github', { failureRedirect: '/login', session: false }),
  (req, res) => {
    const token = generateToken(req.user._id, req.user.role);
    res.redirect(`${process.env.FRONTEND_URL}/auth/success?token=${token}`);
  }
);

module.exports = router;