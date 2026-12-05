import { useCallback } from "react";
import { Bot, MessageSquare, Paperclip } from "lucide-react";
import { SUGGESTIONS } from "../constants/app";
import { Button } from "./ui/button";

type EmptyChatProps = {
  fileName: string;
  onUpload: () => void;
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
    <button
      disabled={disabled}
      onClick={handleClick}
      className="rounded-xl border bg-card/50 p-4 text-left text-xs leading-5 text-muted-foreground transition hover:border-primary/40 hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50"
    >
      <MessageSquare className="mb-3 h-4 w-4 text-primary" />
      {suggestion}
    </button>
  );
}

export function EmptyChat({
  fileName,
  onUpload,
  onSuggestion,
}: EmptyChatProps) {
  return (
    <div className="m-auto w-full max-w-2xl py-12">
      <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-primary">
        <Bot className="h-7 w-7" />
      </div>
      <div className="text-center">
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
          Your documents, <span className="text-primary">understood.</span>
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">
          Upload a PDF and ask questions. Get grounded answers with source
          references from your document.
        </p>
      </div>
      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        {SUGGESTIONS.map((suggestion) => (
          <SuggestionButton
            key={suggestion}
            suggestion={suggestion}
            // disabled={!fileName}
            onSuggestion={onSuggestion}
          />
        ))}
      </div>
      {/* TODO: We will come back here later */}
      {/* {!fileName && (
        <div className="mt-6 flex justify-center">
          <Button onClick={onUpload}>
            <Paperclip className="h-4 w-4" /> Upload your first PDF
          </Button>
        </div>
      )} */}
    </div>
  );
}
