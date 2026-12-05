import { useState } from "react";
import { BookOpen, ChevronDown } from "lucide-react";
import type { Source } from "../types/api";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "./ui/collapsible";
import { Card } from "./ui/card";

type MessageSourcesProps = {
  sources: Source[];
};

type SourceCitationProps = {
  label?: string;
  source?: Source;
  sourceId: string;
};

// Displays citation metadata for an inline source reference.
export function SourceCitation({
  label,
  source,
  sourceId,
}: SourceCitationProps) {
  const sourceName = source?.source.split("/").pop() ?? "Source unavailable";
  const title = source
    ? `${sourceName} · Page ${source.page}`
    : `Source ${sourceId} unavailable`;

  return (
    <span className="message-source-citation" title={title} aria-label={title}>
      {label || `[${sourceId}]`}
    </span>
  );
}

// Displays assistant citations in a collapsible list.
export function MessageSources({ sources }: MessageSourcesProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <Collapsible
      open={isExpanded}
      onOpenChange={setIsExpanded}
      className="message-sources"
    >
      <CollapsibleTrigger className="message-sources__trigger">
        <BookOpen className="icon icon--xs" />
        {sources.length} source{sources.length === 1 ? "" : "s"}
        <ChevronDown
          className={`icon icon--xs message-sources__chevron ${isExpanded ? "message-sources__chevron--expanded" : ""}`}
        />
      </CollapsibleTrigger>
      {isExpanded && (
        <CollapsibleContent className="message-sources__content">
          {sources.map((source, index) => (
            <Card
              key={`${source.chunkId}-${index}`}
              className="message-sources__card"
            >
              <div className="message-sources__details">
                <span className="message-sources__citation">
                  {source.source.split("/")[2]}
                </span>
                <span className="text-muted">Page {source.page}</span>
              </div>
            </Card>
          ))}
        </CollapsibleContent>
      )}
    </Collapsible>
  );
}
