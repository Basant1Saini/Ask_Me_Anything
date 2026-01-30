const express = require('express');
const { getUserProfile, updateUserProfile } = require('../controllers/userController');
const auth = require('../middleware/auth');

const router = express.Router();

// Routes
router.get('/:id', getUserProfile);
router.put('/:id', auth, updateUserProfile);

module.exports = router;