const express = require('express');
const router = express.Router();

//Import controller functions
const { getMe, updateMe} = require('../controllers/users');
const { protect} = require('../middleware/auth');

//All routes in this file will be protected
router.use(protect);

// chain methods for the '/me' route
router.route('/me').get(getMe).put(updateMe);


module.exports = router;