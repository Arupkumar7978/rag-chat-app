import type { ChatMessage } from "../types/chat";
import { ChatMessageItem } from "./ChatMessageItem";

type ChatMessageListProps = {
  messages: ChatMessage[];
};

// Renders the conversation as individual chat message components.
export function ChatMessageList({ messages }: ChatMessageListProps) {
  return (
    <div className="chat-message-list">
      {messages.map((message) => (
        <ChatMessageItem key={message.id} message={message} />
      ))}
    </div>
  );
}
