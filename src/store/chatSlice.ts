import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { ChatMessage } from "../types/chat";

type ChatState = {
  fileName: string;
  messages: ChatMessage[];
  isSending: boolean;
};

const initialState: ChatState = {
  fileName: "",
  messages: [],
  isSending: false,
};

const chatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    addMessages(state, action: PayloadAction<ChatMessage[]>) {
      state.messages.push(...action.payload);
    },
    updateMessage(
      state,
      action: PayloadAction<{ id: string; changes: Partial<ChatMessage> }>,
    ) {
      const message = state.messages.find(
        (item) => item.id === action.payload.id,
      );
      if (message) Object.assign(message, action.payload.changes);
    },
    appendToken(state, action: PayloadAction<{ id: string; token: string }>) {
      const message = state.messages.find(
        (item) => item.id === action.payload.id,
      );
      if (message) message.content += action.payload.token;
    },
    setMessageError(
      state,
      action: PayloadAction<{ id: string; content: string }>,
    ) {
      const message = state.messages.find(
        (item) => item.id === action.payload.id,
      );
      if (message) {
        message.streaming = false;
        if (!message.content) message.content = action.payload.content;
      }
    },
    clearMessages(state) {
      state.messages = [];
    },
    setDocumentName(state, action: PayloadAction<string>) {
      state.fileName = action.payload;
      state.messages = [];
    },
    setSending(state, action: PayloadAction<boolean>) {
      state.isSending = action.payload;
    },
  },
});

export const {
  addMessages,
  updateMessage,
  appendToken,
  setMessageError,
  clearMessages,
  setDocumentName,
  setSending,
} = chatSlice.actions;
export default chatSlice.reducer;
