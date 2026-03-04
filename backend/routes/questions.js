const express = require('express');
const { body } = require('express-validator');
const {
  getQuestions,
  getQuestion,
  createQuestion,
  updateQuestion,
  deleteQuestion
} = require('../controllers/questionController');
const { createAnswer } = require('../controllers/answerController');
const auth = require('../middleware/auth');
const optionalAuth = require('../middleware/optionalAuth');

const router = express.Router();

// Validation rules
const questionValidation = [
  body('title')
    .trim()
    .isLength({ min: 10, max: 200 })
    .withMessage('Title must be between 10 and 200 characters'),
  body('content')
    .trim()
    .isLength({ min: 20 })
    .withMessage('Content must be at least 20 characters'),
  body('category')
    .isIn(['Technology', 'Science', 'Programming', 'General', 'Education', 'Career', 'Other'])
    .withMessage('Please select a valid category'),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array')
];

const answerValidation = [
  body('content')
    .trim()
    .isLength({ min: 10 })
    .withMessage('Answer must be at least 10 characters')
];

// Routes
router.get('/', getQuestions);
router.get('/:id', getQuestion);
router.post('/', optionalAuth, questionValidation, createQuestion);
router.put('/:id', auth, questionValidation, updateQuestion);
router.delete('/:id', auth, deleteQuestion);

// Answer routes
router.post('/:questionId/answers', optionalAuth, answerValidation, createAnswer);

module.exports = router;