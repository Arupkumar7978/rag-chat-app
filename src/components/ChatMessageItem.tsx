import { useMemo } from "react";
import { Bot, User } from "lucide-react";
import { Streamdown, type Components } from "streamdown";
import type { ChatMessage } from "../types/chat";
import { MessageSources, SourceCitation } from "./MessageSources";
import { Avatar, AvatarFallback } from "./ui/avatar";

type ChatMessageItemProps = {
  message: ChatMessage;
};

// Renders a user or assistant message with the corresponding avatar and content.
export function ChatMessageItem({ message }: ChatMessageItemProps) {
  const isUserMessage = message.role === "user";
  // Resolves source tags to metadata for inline citations.
  const markdownComponents = useMemo<Components>(
    () => ({
      source: ({ id, children }) => {
        const sourceId = typeof id === "string" ? id : "";
        const source = message.sources?.find(
          (item) => item.citationId === sourceId,
        );

        return (
          <SourceCitation
            sourceId={sourceId}
            source={source}
            label={typeof children === "string" ? children : undefined}
          />
        );
      },
    }),
    [message.sources],
  );

  return (
    <div className={`chat-message chat-message--${message.role}`}>
      {!isUserMessage && (
        <Avatar className="message-avatar message-avatar--assistant">
          <AvatarFallback className="message-avatar__fallback">
            <Bot className="icon icon--sm" />
          </AvatarFallback>
        </Avatar>
      )}

      <div className={`chat-message__body chat-message__body--${message.role}`}>
        {isUserMessage ? (
          <p className="chat-message__text">{message.content}</p>
        ) : (
          <>
            <Streamdown
              className="markdown-content"
              mode={message.streaming ? "streaming" : "static"}
              isAnimating={message.streaming}
              allowedTags={{ source: ["id"] }}
              components={markdownComponents}
              animated
              caret="block"
            >
              {message.content}
            </Streamdown>
            {message.streaming && <span className="chat-message__cursor" />}
            {message.sources && message.sources.length > 0 && (
              <MessageSources sources={message.sources} />
            )}
          </>
        )}
      </div>

      {isUserMessage && (
        <Avatar className="message-avatar message-avatar--user">
          <AvatarFallback className="message-avatar__fallback">
            <User className="icon icon--sm" />
          </AvatarFallback>
        </Avatar>
      )}
    </div>
  );
}
