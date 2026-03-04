const express = require('express');
const {
  getRegistry,
  getMyProviders,
  addProvider,
  updateProvider,
  deleteProvider,
  testProvider
} = require('../controllers/providerController');
const auth = require('../middleware/auth');

const router = express.Router();

// Public — list supported provider types
router.get('/registry', getRegistry);

// All below require authentication
router.get('/', auth, getMyProviders);
router.post('/', auth, addProvider);
router.put('/:id', auth, updateProvider);
router.delete('/:id', auth, deleteProvider);
router.post('/:id/test', auth, testProvider);

module.exports = router;
