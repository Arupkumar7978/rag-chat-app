import {
  useCallback,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { Send, StopCircle } from "lucide-react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";

type ChatInputProps = {
  input: string;
  fileName: string;
  busy: boolean;
  onInputChange: (value: string) => void;
  onSend: () => void;
  onStop: () => void;
};

export function ChatInput({
  input,
  fileName,
  busy,
  onInputChange,
  onSend,
  onStop,
}: ChatInputProps) {
  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      onSend();
    },
    [onSend],
  );

  const handleInputChange = useCallback(
    (event: ChangeEvent<HTMLTextAreaElement>) => {
      onInputChange(event.target.value);
    },
    [onInputChange],
  );

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLTextAreaElement>) => {
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        onSend();
      }
    },
    [onSend],
  );

  return (
    <footer className="chat-input-footer">
      <div className="chat-input-container">
        <Card className="chat-composer">
          <form onSubmit={handleSubmit} className="chat-composer__form">
            <Textarea
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder="Ask anything about your document[s]..."
              rows={1}
              className="chat-composer__textarea"
              disabled={busy}
            />
            <Button
              type="submit"
              size="icon"
              disabled={!input.trim() || !fileName || busy}
              aria-label="Send message"
            >
              <Send className="icon icon--sm" />
            </Button>
            {busy && (
              <Button
                type="button"
                size="icon"
                variant="outline"
                onClick={onStop}
                aria-label="Stop generating"
              >
                <StopCircle className="icon icon--sm" />
              </Button>
            )}
          </form>
        </Card>
        <div className="chat-input-hints">
          <p className="text-muted text-muted--tiny">
            Enter to send · Shift + Enter for a new line
          </p>
          <p className="text-muted text-muted--tiny">
            AI responses may be inaccurate. Verify important details.
          </p>
        </div>
      </div>
    </footer>
  );
}
