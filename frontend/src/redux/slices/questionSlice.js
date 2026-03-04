import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import questionService from '../../services/questionService'

const initialState = {
  questions: [],
  question: null,
  isLoading: false,
  isError: false,
  message: ''
}

export const getQuestions = createAsyncThunk(
  'questions/getAll',
  async (params, thunkAPI) => {
    try {
      return await questionService.getQuestions(params)
    } catch (error) {
      const message = error.response?.data?.message || error.message
      return thunkAPI.rejectWithValue(message)
    }
  }
)

export const getQuestion = createAsyncThunk(
  'questions/getOne',
  async (id, thunkAPI) => {
    try {
      return await questionService.getQuestion(id)
    } catch (error) {
      const message = error.response?.data?.message || error.message
      return thunkAPI.rejectWithValue(message)
    }
  }
)

export const createQuestion = createAsyncThunk(
  'questions/create',
  async (questionData, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.token
      return await questionService.createQuestion(questionData, token)
    } catch (error) {
      const message = error.response?.data?.message || error.message
      return thunkAPI.rejectWithValue(message)
    }
  }
)

export const deleteQuestion = createAsyncThunk(
  'questions/delete',
  async (id, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.token
      await questionService.deleteQuestion(id, token)
      return id
    } catch (error) {
      const message = error.response?.data?.message || error.message
      return thunkAPI.rejectWithValue(message)
    }
  }
)

export const questionSlice = createSlice({
  name: 'questions',
  initialState,
  reducers: {
    reset: (state) => {
      state.isLoading = false
      state.isError = false
      state.message = ''
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(getQuestions.pending, (state) => {
        state.isLoading = true
      })
      .addCase(getQuestions.fulfilled, (state, action) => {
        state.isLoading = false
        state.questions = action.payload.questions
      })
      .addCase(getQuestions.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      .addCase(getQuestion.fulfilled, (state, action) => {
        state.question = action.payload.question
      })
      .addCase(createQuestion.fulfilled, (state, action) => {
        state.questions.unshift(action.payload.question)
      })
      .addCase(deleteQuestion.fulfilled, (state, action) => {
        state.questions = state.questions.filter(q => q._id !== action.payload)
        state.question = null
      })
  }
})

export const { reset } = questionSlice.actions
export default questionSlice.reducer