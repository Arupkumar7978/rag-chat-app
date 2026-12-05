import { useCallback } from "react";
import { Bot, MessageSquare } from "lucide-react";
import { SUGGESTIONS } from "../constants/app";
import { Button } from "./ui/button";

type EmptyChatProps = {
  onSuggestion: (suggestion: string) => void;
};

type SuggestionButtonProps = {
  suggestion: string;
  disabled?: boolean;
  onSuggestion: (suggestion: string) => void;
};

function SuggestionButton({
  suggestion,
  disabled = false,
  onSuggestion,
}: SuggestionButtonProps) {
  const handleClick = useCallback(() => {
    onSuggestion(suggestion);
  }, [onSuggestion, suggestion]);

  return (
    <Button
      type="button"
      variant="outline"
      disabled={disabled}
      onClick={handleClick}
      className="empty-chat__suggestion"
    >
      <MessageSquare className="icon icon--sm empty-chat__suggestion-icon" />
      {suggestion}
    </Button>
  );
}

export function EmptyChat({ onSuggestion }: EmptyChatProps) {
  return (
    <div className="empty-chat">
      <div className="empty-chat__icon">
        <Bot className="icon icon--lg" />
      </div>
      <div className="empty-chat__intro">
        <h1 className="empty-chat__title">
          Your documents, <span className="text-accent">understood.</span>
        </h1>
        <p className="empty-chat__description">
          Upload a PDF and ask questions. Get grounded answers with source
          references from your document.
        </p>
      </div>
      <div className="empty-chat__suggestions">
        {SUGGESTIONS.map((suggestion) => (
          <SuggestionButton
            key={suggestion}
            suggestion={suggestion}
            onSuggestion={onSuggestion}
          />
        ))}
      </div>
    </div>
  );
}
