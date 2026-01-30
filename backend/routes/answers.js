const express = require('express');
const { body } = require('express-validator');
const {
  createAnswer,
  updateAnswer,
  deleteAnswer,
  voteAnswer
} = require('../controllers/answerController');
const auth = require('../middleware/auth');

const router = express.Router();

// Validation rules
const answerValidation = [
  body('content')
    .trim()
    .isLength({ min: 10 })
    .withMessage('Answer must be at least 10 characters')
];

const voteValidation = [
  body('type')
    .isIn(['upvote', 'downvote'])
    .withMessage('Vote type must be either upvote or downvote')
];

// Routes
router.put('/:id', auth, answerValidation, updateAnswer);
router.delete('/:id', auth, deleteAnswer);
router.post('/:id/vote', auth, voteValidation, voteAnswer);

module.exports = router;