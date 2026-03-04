import { useState, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { Link } from 'react-router-dom'
import { getQuestions } from '../redux/slices/questionSlice'
import { FiSearch, FiFilter } from 'react-icons/fi'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
dayjs.extend(relativeTime)

const Questions = () => {
  const dispatch = useDispatch()
  const { questions, isLoading } = useSelector((state) => state.questions)
  const [searchTerm, setSearchTerm] = useState('')
  const [category, setCategory] = useState('all')

  useEffect(() => {
    dispatch(getQuestions({ search: searchTerm, category }))
  }, [dispatch, searchTerm, category])

  const categories = [
    'all', 'Technology', 'Science', 'Programming', 'General', 'Education', 'Career', 'Other'
  ]

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
          <p className="mt-4 text-gray-600">Loading questions...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">All Questions</h1>
        
        {/* Search and Filter */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search questions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 input-field"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="input-field md:w-48"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'all' ? 'All Categories' : cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Questions List */}
      <div className="space-y-4">
        {questions?.length > 0 ? (
          questions.map((question) => (
            <div key={question._id} className="card hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <Link
                    to={`/questions/${question._id}`}
                    className="text-xl font-semibold text-gray-900 hover:text-primary-600 mb-2 block"
                  >
                    {question.title}
                  </Link>
                  <p className="text-gray-600 mb-3 line-clamp-2">
                    {question.content.substring(0, 200)}...
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <span className="badge badge-primary">{question.category}</span>
                      <span>{question.answerCount || 0} answers</span>
                      <span>{question.views} views</span>
                    </div>
                    <div className="text-sm text-gray-500">
                      Asked by {question.author?.username || question.guestName || 'Guest'} • {dayjs(question.createdAt).fromNow()}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No questions found.</p>
            <Link to="/ask" className="btn-primary mt-4 inline-block">
              Ask the first question
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

export default Questions