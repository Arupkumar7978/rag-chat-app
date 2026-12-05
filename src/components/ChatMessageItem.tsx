import { Bot, User } from "lucide-react";
import type { ChatMessage } from "../types/chat";
import { MarkdownLite } from "./MarkdownLite";
import { MessageSources } from "./MessageSources";

type ChatMessageItemProps = {
  message: ChatMessage;
};

// Renders a user or assistant message with the corresponding avatar and content.
export function ChatMessageItem({ message }: ChatMessageItemProps) {
  const isUserMessage = message.role === "user";

  return (
    <div
      className={`flex gap-3 ${isUserMessage ? "justify-end" : "justify-start"}`}
    >
      {!isUserMessage && (
        <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 text-primary">
          <Bot className="h-4 w-4" />
        </div>
      )}

      <div
        className={`max-w-[85%] min-w-0 ${isUserMessage ? "rounded-2xl rounded-tr-md bg-primary px-4 py-3 text-primary-foreground" : "pt-1"}`}
      >
        {isUserMessage ? (
          <p className="whitespace-pre-wrap text-sm leading-6">
            {message.content}
          </p>
        ) : (
          <>
            <MarkdownLite text={message.content} />
            {message.streaming && (
              <span className="ml-1 inline-block h-4 w-1 animate-pulse rounded bg-primary align-middle" />
            )}
            {message.sources && message.sources.length > 0 && (
              <MessageSources sources={message.sources} />
            )}
          </>
        )}
      </div>

      {isUserMessage && (
        <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border bg-secondary text-muted-foreground">
          <User className="h-4 w-4" />
        </div>
      )}
    </div>
  );
}
