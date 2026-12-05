import {
  useCallback,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { Send, StopCircle } from "lucide-react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";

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
    <footer className="shrink-0 px-4 pb-5 pt-2 md:px-8">
      <div className="mx-auto max-w-4xl">
        <Card className="overflow-hidden border-white/10 bg-card/80 shadow-lg shadow-black/20">
          <form onSubmit={handleSubmit} className="flex items-end gap-2 p-3">
            <textarea
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder={"Ask anything about your document[s]..."}
              rows={1}
              className="max-h-36 min-h-11 flex-1 resize-none bg-transparent px-2 py-3 text-sm outline-none placeholder:text-muted-foreground disabled:opacity-50"
              disabled={busy}
            />
            <Button
              type="submit"
              size="icon"
              disabled={!input.trim() || !fileName || busy}
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </Button>
            {busy && (
              <Button
                type="button"
                size="icon"
                variant="outline"
                onClick={onStop}
                aria-label="Stop generating"
              >
                <StopCircle className="h-4 w-4" />
              </Button>
            )}
          </form>
        </Card>
        <div className="mt-2 flex items-center justify-between px-1">
          <p className="text-[10px] text-muted-foreground">
            Enter to send · Shift + Enter for a new line
          </p>
          <p className="text-[10px] text-muted-foreground">
            AI responses may be inaccurate. Verify important details.
          </p>
        </div>
      </div>
    </footer>
  );
}
