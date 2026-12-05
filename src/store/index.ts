import { configureStore } from "@reduxjs/toolkit";
import chatReducer from "./chatSlice";
import healthReducer from "./healthSlice";

export const store = configureStore({
  reducer: {
    chat: chatReducer,
    health: healthReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
