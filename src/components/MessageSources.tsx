import { useCallback, useState } from "react";
import { BookOpen, ChevronDown } from "lucide-react";
import type { Source } from "../types/api";

type MessageSourcesProps = {
  sources: Source[];
};

// Displays assistant citations in a collapsible list.
export function MessageSources({ sources }: MessageSourcesProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const toggleExpanded = useCallback(() => {
    setIsExpanded((expanded) => !expanded);
  }, []);

  return (
    <div className="mt-4 border-t pt-3">
      <button
        className="flex items-center gap-2 text-xs font-medium text-muted-foreground hover:text-foreground"
        onClick={toggleExpanded}
        aria-expanded={isExpanded}
      >
        <BookOpen className="h-3.5 w-3.5" />
        {sources.length} source{sources.length === 1 ? "" : "s"}
        <ChevronDown
          className={`h-3 w-3 transition ${isExpanded ? "rotate-180" : ""}`}
        />
      </button>
      {isExpanded && (
        <div className="mt-2 space-y-2">
          {sources.map((source, index) => (
            <div
              key={`${source.chunkId}-${index}`}
              className="rounded-lg border bg-card/60 p-3 text-xs"
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-primary">
                  {source.source.split("/")[2]}
                </span>
                <span className="text-muted-foreground">
                  Page {source.page}
                </span>
              </div>
              {/* <p className="mt-1 break-all text-muted-foreground">
                {source.source.split("/")[2]}
              </p> */}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
