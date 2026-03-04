import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import answerService from '../../services/answerService'

const initialState = {
  answers: [],
  isLoading: false,
  isError: false,
  message: ''
}

export const createAnswer = createAsyncThunk(
  'answers/create',
  async ({ questionId, content, guestName }, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.token
      const answerData = { content }
      if (guestName) answerData.guestName = guestName
      return await answerService.createAnswer(questionId, answerData, token)
    } catch (error) {
      const message = error.response?.data?.message || error.message
      return thunkAPI.rejectWithValue(message)
    }
  }
)

export const voteAnswer = createAsyncThunk(
  'answers/vote',
  async ({ answerId, type }, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.token
      return await answerService.voteAnswer(answerId, { type }, token)
    } catch (error) {
      const message = error.response?.data?.message || error.message
      return thunkAPI.rejectWithValue(message)
    }
  }
)

export const deleteAnswer = createAsyncThunk(
  'answers/delete',
  async (id, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.token
      await answerService.deleteAnswer(id, token)
      return id
    } catch (error) {
      const message = error.response?.data?.message || error.message
      return thunkAPI.rejectWithValue(message)
    }
  }
)

export const answerSlice = createSlice({
  name: 'answers',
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
      .addCase(createAnswer.pending, (state) => {
        state.isLoading = true
      })
      .addCase(createAnswer.fulfilled, (state, action) => {
        state.isLoading = false
        state.answers.push(action.payload.answer)
      })
      .addCase(createAnswer.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
  }
})

export const { reset } = answerSlice.actions
export default answerSlice.reducer