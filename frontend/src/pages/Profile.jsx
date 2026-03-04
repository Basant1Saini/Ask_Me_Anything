import { useSelector } from 'react-redux'
import { FiUser, FiMessageCircle, FiHelpCircle } from 'react-icons/fi'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
dayjs.extend(relativeTime)

const Profile = () => {
  const { user } = useSelector((state) => state.auth)

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <p className="text-center text-gray-500">Please log in to view your profile.</p>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="card mb-8">
        <div className="flex items-center space-x-6">
          <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center">
            <FiUser className="w-10 h-10 text-primary-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{user.username}</h1>
            <p className="text-gray-600">{user.email}</p>
            <p className="text-sm text-gray-500">
              Member since {dayjs(user.createdAt).format('MMMM YYYY')}
            </p>
          </div>
        </div>
        
        {user.bio && (
          <div className="mt-6 pt-6 border-t">
            <h3 className="text-lg font-semibold mb-2">Bio</h3>
            <p className="text-gray-700">{user.bio}</p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="card">
          <div className="flex items-center space-x-3 mb-4">
            <FiHelpCircle className="w-6 h-6 text-primary-600" />
            <h2 className="text-xl font-semibold">Questions Asked</h2>
          </div>
          <div className="text-3xl font-bold text-primary-600 mb-2">
            {user.questionsAsked?.length || 0}
          </div>
          <p className="text-gray-600">Total questions posted</p>
        </div>

        <div className="card">
          <div className="flex items-center space-x-3 mb-4">
            <FiMessageCircle className="w-6 h-6 text-green-600" />
            <h2 className="text-xl font-semibold">Answers Given</h2>
          </div>
          <div className="text-3xl font-bold text-green-600 mb-2">
            {user.answersGiven?.length || 0}
          </div>
          <p className="text-gray-600">Total answers provided</p>
        </div>
      </div>

      <div className="mt-8">
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Recent Activity</h2>
          <div className="space-y-4">
            {user.questionsAsked?.slice(0, 5).map((question) => (
              <div key={question._id} className="border-l-4 border-primary-200 pl-4">
                <h3 className="font-medium text-gray-900">{question.title}</h3>
                <p className="text-sm text-gray-500">
                  Asked {dayjs(question.createdAt).fromNow()}
                </p>
              </div>
            ))}
            {(!user.questionsAsked || user.questionsAsked.length === 0) && (
              <p className="text-gray-500">No recent activity</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile