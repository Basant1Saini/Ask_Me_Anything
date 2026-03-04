import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { getQuestion, deleteQuestion } from '../redux/slices/questionSlice'
import { createAnswer, voteAnswer, deleteAnswer } from '../redux/slices/answerSlice'
import aiService from '../services/aiService'
import toast from 'react-hot-toast'
import { FiThumbsUp, FiThumbsDown, FiTrash2, FiCpu, FiInfo } from 'react-icons/fi'
import { Link } from 'react-router-dom'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
dayjs.extend(relativeTime)

const QuestionDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { question, isLoading } = useSelector((state) => state.questions)
  const { user, token } = useSelector((state) => state.auth)
  const { isLoading: answerLoading } = useSelector((state) => state.answers)

  const [answerContent, setAnswerContent] = useState('')
  const [guestName, setGuestName] = useState('')
  const [aiAnswer, setAiAnswer] = useState(null)
  const [aiLoading, setAiLoading] = useState(false)

  useEffect(() => {
    dispatch(getQuestion(id))
  }, [dispatch, id])

  // Submit a human answer
  const handleSubmitAnswer = async (e) => {
    e.preventDefault()
    if (!answerContent.trim() || answerContent.trim().length < 10) {
      toast.error('Answer must be at least 10 characters')
      return
    }
    const payload = { questionId: id, content: answerContent }
    if (!user && guestName.trim()) {
      payload.guestName = guestName.trim()
    }
    const result = await dispatch(createAnswer(payload))
    if (result.type === 'answers/create/fulfilled') {
      toast.success('Answer posted!')
      setAnswerContent('')
      setGuestName('')
      dispatch(getQuestion(id)) // refresh
    } else {
      toast.error(result.payload || 'Failed to post answer')
    }
  }

  // Ask AI
  const handleAskAI = async () => {
    setAiLoading(true)
    setAiAnswer(null)
    try {
      const result = await aiService.askAI(`${question.title}\n\n${question.content}`, token)
      if (result.success) {
        setAiAnswer(result)
      } else {
        toast.error('AI could not answer right now')
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'AI service unavailable')
    } finally {
      setAiLoading(false)
    }
  }

  // Vote on answer (login required)
  const handleVote = async (answerId, type) => {
    if (!user) {
      toast('Login to vote on answers', { icon: '🔒' })
      return
    }
    await dispatch(voteAnswer({ answerId, type }))
    dispatch(getQuestion(id)) // refresh to get updated vote counts
  }

  // Delete question
  const handleDeleteQuestion = async () => {
    if (!window.confirm('Are you sure you want to delete this question?')) return
    const result = await dispatch(deleteQuestion(id))
    if (result.type === 'questions/delete/fulfilled') {
      toast.success('Question deleted')
      navigate('/questions')
    } else {
      toast.error(result.payload || 'Failed to delete')
    }
  }

  // Delete answer
  const handleDeleteAnswer = async (answerId) => {
    if (!window.confirm('Delete this answer?')) return
    const result = await dispatch(deleteAnswer(answerId))
    if (result.type === 'answers/delete/fulfilled') {
      toast.success('Answer deleted')
      dispatch(getQuestion(id))
    } else {
      toast.error(result.payload || 'Failed to delete')
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!question) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <p className="text-center text-gray-500">Question not found.</p>
      </div>
    )
  }

  const isQuestionOwner = user && question.author?._id === user._id

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Question Card */}
      <div className="card mb-8">
        <div className="flex items-center justify-between mb-4">
          <span className="badge badge-primary">{question.category}</span>
          {isQuestionOwner && (
            <button onClick={handleDeleteQuestion} className="text-red-500 hover:text-red-700 text-sm flex items-center space-x-1">
              <FiTrash2 className="w-4 h-4" />
              <span>Delete</span>
            </button>
          )}
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-4">{question.title}</h1>
        <div className="prose max-w-none mb-6">
          <p className="text-gray-700 whitespace-pre-wrap">{question.content}</p>
        </div>
        {question.tags?.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {question.tags.map((tag, i) => (
              <span key={i} className="badge badge-secondary">{tag}</span>
            ))}
          </div>
        )}
        <div className="flex items-center justify-between text-sm text-gray-500 border-t pt-4">
          <div className="flex items-center space-x-4">
            <span>{question.views} views</span>
            <span>{question.answers?.length || 0} answers</span>
          </div>
          <div>
            Asked by {question.author?.username || question.guestName || 'Guest'}
            {!question.author && <span className="ml-1 text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">Guest</span>}
            {' '}• {dayjs(question.createdAt).fromNow()}
          </div>
        </div>
      </div>

      {/* Ask AI Button */}
      <div className="mb-8">
        <button
          onClick={handleAskAI}
          disabled={aiLoading}
          className="btn-outline flex items-center space-x-2 disabled:opacity-50"
        >
          <FiCpu className="w-5 h-5" />
          <span>{aiLoading ? 'AI is thinking...' : 'Ask AI for an answer'}</span>
        </button>
      </div>

      {/* AI Answer Card */}
      {aiAnswer && (
        <div className="card mb-8 border-l-4 border-primary-500 bg-primary-50">
          <div className="flex items-center space-x-2 mb-3">
            <FiCpu className="w-5 h-5 text-primary-600" />
            <h3 className="text-lg font-semibold text-primary-800">AI Answer</h3>
            <span className="text-xs text-gray-500">via {aiAnswer.source}</span>
          </div>
          <div className="prose max-w-none mb-3">
            <p className="text-gray-800 whitespace-pre-wrap">{aiAnswer.answer}</p>
          </div>
          {aiAnswer.sourceUrl && (
            <a href={aiAnswer.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-primary-600 hover:underline">
              View source
            </a>
          )}
          <p className="text-xs text-gray-400 mt-2">
            Last verified: {dayjs(aiAnswer.lastVerified).fromNow()}
          </p>
        </div>
      )}

      {/* Answers Section */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900">
          {question.answers?.length || 0} Answers
        </h2>

        {question.answers?.map((answer) => {
          const isAnswerOwner = user && answer.author?._id === user._id
          const upvotes = answer.votes?.upvotes?.length || 0
          const downvotes = answer.votes?.downvotes?.length || 0
          const voteCount = upvotes - downvotes

          return (
            <div key={answer._id} className="card">
              <div className="flex">
                {/* Vote Buttons */}
                <div className="flex flex-col items-center mr-4 space-y-1">
                  <button
                    onClick={() => handleVote(answer._id, 'upvote')}
                    className="p-1 rounded hover:bg-green-100 text-gray-400 hover:text-green-600 transition-colors"
                    title="Upvote"
                  >
                    <FiThumbsUp className="w-5 h-5" />
                  </button>
                  <span className={`text-sm font-bold ${voteCount > 0 ? 'text-green-600' : voteCount < 0 ? 'text-red-600' : 'text-gray-500'}`}>
                    {voteCount}
                  </span>
                  <button
                    onClick={() => handleVote(answer._id, 'downvote')}
                    className="p-1 rounded hover:bg-red-100 text-gray-400 hover:text-red-600 transition-colors"
                    title="Downvote"
                  >
                    <FiThumbsDown className="w-5 h-5" />
                  </button>
                </div>

                {/* Answer Content */}
                <div className="flex-1">
                  <div className="prose max-w-none mb-4">
                    <p className="text-gray-700 whitespace-pre-wrap">{answer.content}</p>
                  </div>
                  <div className="flex items-center justify-between text-sm text-gray-500 border-t pt-3">
                    <div>
                      Answered by {answer.author?.username || answer.guestName || 'Guest'}
                      {!answer.author && <span className="ml-1 text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">Guest</span>}
                      {' '}• {dayjs(answer.createdAt).fromNow()}
                    </div>
                    {isAnswerOwner && (
                      <button
                        onClick={() => handleDeleteAnswer(answer._id)}
                        className="text-red-500 hover:text-red-700 flex items-center space-x-1"
                      >
                        <FiTrash2 className="w-4 h-4" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Submit Answer Form */}
      <div className="mt-8">
        <h3 className="text-xl font-bold text-gray-900 mb-4">Your Answer</h3>

        {!user && (
          <div className="mb-4 flex items-start space-x-3 bg-blue-50 border border-blue-200 rounded-lg p-3">
            <FiInfo className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-blue-800">
              Posting as <strong>Guest</strong>.
              {' '}<Link to="/login" className="underline font-medium">Login</Link> for voting, editing, and more features.
            </div>
          </div>
        )}

        <form onSubmit={handleSubmitAnswer}>
          <textarea
            value={answerContent}
            onChange={(e) => setAnswerContent(e.target.value)}
            rows={6}
            className="input-field mb-4"
            placeholder="Write your answer here... (minimum 10 characters)"
          />

          {!user && (
            <input
              type="text"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder='Your name (optional, defaults to "Guest")'
              className="input-field mb-4"
              maxLength={50}
            />
          )}

          <button
            type="submit"
            disabled={answerLoading}
            className="btn-primary disabled:opacity-50"
          >
            {answerLoading ? 'Posting...' : 'Post Answer'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default QuestionDetail
