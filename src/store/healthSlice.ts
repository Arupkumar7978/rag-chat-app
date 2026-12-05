import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { checkBackendHealth } from "../lib/api";

type HealthState = {
  status: "idle" | "checking" | "succeeded" | "failed";
  error: string | null;
};

const initialState: HealthState = {
  status: "idle",
  error: null,
};

export const checkHealth = createAsyncThunk<
  void,
  void,
  { rejectValue: string }
>("health/check", async (_, { rejectWithValue }) => {
  try {
    await checkBackendHealth();
  } catch (error) {
    return rejectWithValue(
      error instanceof Error ? error.message : "Backend health check failed",
    );
  }
});

const healthSlice = createSlice({
  name: "health",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(checkHealth.pending, (state) => {
        state.status = "checking";
        state.error = null;
      })
      .addCase(checkHealth.fulfilled, (state) => {
        state.status = "succeeded";
      })
      .addCase(checkHealth.rejected, (state, action) => {
        state.status = "failed";
        state.error =
          action.payload ??
          action.error.message ??
          "Backend health check failed";
      });
  },
});

export default healthSlice.reducer;
