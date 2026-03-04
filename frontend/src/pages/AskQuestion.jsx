import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { createQuestion } from '../redux/slices/questionSlice'
import { FiInfo } from 'react-icons/fi'

const AskQuestion = () => {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { user } = useSelector((state) => state.auth)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm()

  const categories = [
    'Technology', 'Science', 'Programming', 'General', 'Education', 'Career', 'Other'
  ]

  const onSubmit = async (data) => {
    setIsSubmitting(true)
    try {
      const result = await dispatch(createQuestion(data))
      if (result.type === 'questions/create/fulfilled') {
        toast.success('Question posted successfully!')
        navigate('/questions')
      } else {
        toast.error('Failed to post question')
      }
    } catch (error) {
      toast.error('Something went wrong')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Ask a Question</h1>
        <p className="text-gray-600">
          Get help from our community by asking a clear, detailed question.
        </p>
      </div>

      {!user && (
        <div className="mb-6 flex items-start space-x-3 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <FiInfo className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
          <div className="text-sm text-blue-800">
            You're posting as a <strong>Guest</strong>. Guest posts cannot be edited or deleted later.
            {' '}<Link to="/login" className="underline font-medium">Login</Link> or{' '}
            <Link to="/register" className="underline font-medium">Sign up</Link> to manage your posts.
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="card">
          <div className="space-y-6">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                Question Title *
              </label>
              <input
                {...register('title', {
                  required: 'Title is required',
                  minLength: {
                    value: 10,
                    message: 'Title must be at least 10 characters'
                  },
                  maxLength: {
                    value: 200,
                    message: 'Title cannot exceed 200 characters'
                  }
                })}
                type="text"
                className="input-field"
                placeholder="What's your question? Be specific."
              />
              {errors.title && (
                <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-2">
                Question Details *
              </label>
              <textarea
                {...register('content', {
                  required: 'Content is required',
                  minLength: {
                    value: 20,
                    message: 'Content must be at least 20 characters'
                  }
                })}
                rows={8}
                className="input-field"
                placeholder="Provide more details about your question. Include what you've tried and what you're expecting."
              />
              {errors.content && (
                <p className="mt-1 text-sm text-red-600">{errors.content.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
                Category *
              </label>
              <select
                {...register('category', {
                  required: 'Please select a category'
                })}
                className="input-field"
              >
                <option value="">Select a category</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="mt-1 text-sm text-red-600">{errors.category.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="tags" className="block text-sm font-medium text-gray-700 mb-2">
                Tags (Optional)
              </label>
              <input
                {...register('tags')}
                type="text"
                className="input-field"
                placeholder="Add tags separated by commas (e.g., javascript, react, api)"
              />
              <p className="mt-1 text-sm text-gray-500">
                Add up to 5 tags to help others find your question
              </p>
            </div>

            {!user && (
              <div>
                <label htmlFor="guestName" className="block text-sm font-medium text-gray-700 mb-2">
                  Your Name (Optional)
                </label>
                <input
                  {...register('guestName')}
                  type="text"
                  className="input-field"
                  placeholder="Guest"
                  maxLength={50}
                />
                <p className="mt-1 text-sm text-gray-500">
                  Leave blank to post as "Guest"
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate('/questions')}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary disabled:opacity-50"
          >
            {isSubmitting ? 'Posting...' : 'Post Question'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default AskQuestion