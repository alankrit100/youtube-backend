const User = require('../models/User');

/**
 * @desc    Get current authenticated user's profile
 * @route   GET /api/users/me
 * @access  Private
 */
exports.getMe = async (req, res) => {
    // req.user is already attached by the 'protect' middleware and is fresh
    res.status(200).json({ success: true, data: req.user });
};

/**
 * @desc    Update user details
 * @route   PUT /api/users/me
 * @access  Private
 */
exports.updateMe = async (req, res) => {
    // Only allow certain fields to be updated
    const allowedUpdates = ['name', 'email'];
    const updates = {};
    
    for (const key of allowedUpdates) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    if (Object.keys(updates).length === 0) {
        return res.status(400).json({ success: false, error: 'No valid fields provided for update.' });
    }

    try {
        const user = await User.findByIdAndUpdate(req.user.id, updates, {
            new: true,
            runValidators: true
        });

        res.status(200).json({ success: true, data: user });
    } catch (err) {
        console.error('Error updating user profile:', err);
        res.status(500).json({ success: false, error: 'Internal server error.' });
    }
};