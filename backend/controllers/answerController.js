const { validationResult } = require('express-validator');
const Answer = require('../models/Answer');
const Question = require('../models/Question');
const User = require('../models/User');

// @desc    Create answer
// @route   POST /api/questions/:questionId/answers
// @access  Public (guests allowed — optionalAuth)
const createAnswer = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { content, guestName } = req.body;
    const { questionId } = req.params;

    // Check if question exists
    const question = await Question.findById(questionId);
    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Question not found'
      });
    }

    const answerData = {
      content,
      question: questionId
    };

    if (req.user) {
      answerData.author = req.user.id;
    } else {
      answerData.guestName = guestName || 'Guest';
    }

    const answer = await Answer.create(answerData);

    // Add answer to question's answers array
    await Question.findByIdAndUpdate(questionId, {
      $push: { answers: answer._id }
    });

    // Add answer to user's answersGiven array (only for logged-in users)
    if (req.user) {
      await User.findByIdAndUpdate(req.user.id, {
        $push: { answersGiven: answer._id }
      });
    }

    const populatedAnswer = await Answer.findById(answer._id)
      .populate('author', 'username avatar reputation');

    res.status(201).json({
      success: true,
      message: 'Answer created successfully',
      answer: populatedAnswer
    });
  } catch (error) {
    console.error('Create answer error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating answer'
    });
  }
};

// @desc    Update answer
// @route   PUT /api/answers/:id
// @access  Private
const updateAnswer = async (req, res) => {
  try {
    const answer = await Answer.findById(req.params.id);

    if (!answer) {
      return res.status(404).json({
        success: false,
        message: 'Answer not found'
      });
    }

    // Check if user owns the answer
    if (answer.author.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this answer'
      });
    }

    const { content } = req.body;

    const updatedAnswer = await Answer.findByIdAndUpdate(
      req.params.id,
      { content },
      { new: true, runValidators: true }
    ).populate('author', 'username avatar reputation');

    res.json({
      success: true,
      message: 'Answer updated successfully',
      answer: updatedAnswer
    });
  } catch (error) {
    console.error('Update answer error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating answer'
    });
  }
};

// @desc    Delete answer
// @route   DELETE /api/answers/:id
// @access  Private
const deleteAnswer = async (req, res) => {
  try {
    const answer = await Answer.findById(req.params.id);

    if (!answer) {
      return res.status(404).json({
        success: false,
        message: 'Answer not found'
      });
    }

    // Check if user owns the answer
    if (answer.author.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this answer'
      });
    }

    await Answer.findByIdAndDelete(req.params.id);

    // Remove answer from question's answers array
    await Question.findByIdAndUpdate(answer.question, {
      $pull: { answers: req.params.id }
    });

    // Remove answer from user's answersGiven array
    await User.findByIdAndUpdate(req.user.id, {
      $pull: { answersGiven: req.params.id }
    });

    res.json({
      success: true,
      message: 'Answer deleted successfully'
    });
  } catch (error) {
    console.error('Delete answer error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting answer'
    });
  }
};

// @desc    Vote on answer
// @route   POST /api/answers/:id/vote
// @access  Private
const voteAnswer = async (req, res) => {
  try {
    const { type } = req.body; // 'upvote' or 'downvote'
    const answerId = req.params.id;
    const userId = req.user.id;

    const answer = await Answer.findById(answerId);
    if (!answer) {
      return res.status(404).json({
        success: false,
        message: 'Answer not found'
      });
    }

    // Check if user already voted
    const hasUpvoted = answer.votes.upvotes.some(vote => vote.user.toString() === userId);
    const hasDownvoted = answer.votes.downvotes.some(vote => vote.user.toString() === userId);

    if (type === 'upvote') {
      if (hasUpvoted) {
        // Remove upvote
        answer.votes.upvotes = answer.votes.upvotes.filter(vote => vote.user.toString() !== userId);
      } else {
        // Add upvote and remove downvote if exists
        if (hasDownvoted) {
          answer.votes.downvotes = answer.votes.downvotes.filter(vote => vote.user.toString() !== userId);
        }
        answer.votes.upvotes.push({ user: userId });
      }
    } else if (type === 'downvote') {
      if (hasDownvoted) {
        // Remove downvote
        answer.votes.downvotes = answer.votes.downvotes.filter(vote => vote.user.toString() !== userId);
      } else {
        // Add downvote and remove upvote if exists
        if (hasUpvoted) {
          answer.votes.upvotes = answer.votes.upvotes.filter(vote => vote.user.toString() !== userId);
        }
        answer.votes.downvotes.push({ user: userId });
      }
    }

    await answer.save();

    res.json({
      success: true,
      message: 'Vote recorded successfully',
      voteCount: answer.voteCount
    });
  } catch (error) {
    console.error('Vote answer error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error recording vote'
    });
  }
};

module.exports = {
  createAnswer,
  updateAnswer,
  deleteAnswer,
  voteAnswer
};