import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { getQuestion } from '../redux/slices/questionSlice'
import moment from 'moment'

const QuestionDetail = () => {
  const { id } = useParams()
  const dispatch = useDispatch()
  const { question, isLoading } = useSelector((state) => state.questions)

  useEffect(() => {
    dispatch(getQuestion(id))
  }, [dispatch, id])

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

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="card mb-8">
        <div className="mb-4">
          <span className="badge badge-primary">{question.category}</span>
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-4">{question.title}</h1>
        <div className="prose max-w-none mb-6">
          <p className="text-gray-700 whitespace-pre-wrap">{question.content}</p>
        </div>
        <div className="flex items-center justify-between text-sm text-gray-500 border-t pt-4">
          <div className="flex items-center space-x-4">
            <span>{question.views} views</span>
            <span>{question.answers?.length || 0} answers</span>
          </div>
          <div>
            Asked by {question.author?.username} • {moment(question.createdAt).fromNow()}
          </div>
        </div>
      </div>

      {/* Answers Section */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900">
          {question.answers?.length || 0} Answers
        </h2>
        
        {question.answers?.map((answer) => (
          <div key={answer._id} className="card">
            <div className="prose max-w-none mb-4">
              <p className="text-gray-700 whitespace-pre-wrap">{answer.content}</p>
            </div>
            <div className="flex items-center justify-between text-sm text-gray-500 border-t pt-4">
              <div className="flex items-center space-x-2">
                <span>Vote: {answer.voteCount || 0}</span>
              </div>
              <div>
                Answered by {answer.author?.username} • {moment(answer.createdAt).fromNow()}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default QuestionDetail