import { configureStore } from '@reduxjs/toolkit'
import authReducer from './slices/authSlice'
import questionReducer from './slices/questionSlice'
import answerReducer from './slices/answerSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    questions: questionReducer,
    answers: answerReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'],
      },
    }),
})