import {
  LoaderCircle,
  Paperclip,
  PanelLeft,
  PanelLeftClose,
} from "lucide-react";
import { Button } from "./ui/button";

type ChatHeaderProps = {
  sidebarOpen: boolean;
  healthCheckPending: boolean;
  healthCheckSucceeded: boolean;
  onToggleSidebar: () => void;
  onHealthCheck: () => void;
  onUpload: () => void;
};

export function ChatHeader({
  sidebarOpen,
  healthCheckPending,
  healthCheckSucceeded,
  onToggleSidebar,
  onHealthCheck,
  onUpload,
}: ChatHeaderProps) {
  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b px-4 md:px-6">
      <div className="flex items-center gap-3">
        <Button
          size="icon"
          variant="ghost"
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar"
        >
          {sidebarOpen ? (
            <PanelLeftClose className="h-4 w-4" />
          ) : (
            <PanelLeft className="h-4 w-4" />
          )}
        </Button>
        <div>
          <p className="text-sm font-semibold">New conversation</p>
          <p className="text-[11px] text-muted-foreground">
            Ask questions about your documents
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={onHealthCheck}
          disabled={healthCheckPending}
        >
          {healthCheckPending && (
            <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
          )}
          Backend health check
        </Button>
        {healthCheckSucceeded && (
          <span
            role="status"
            className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-medium text-emerald-300"
          >
            Health: OK
          </span>
        )}
        <Button size="sm" variant="outline" onClick={onUpload}>
          <Paperclip className="h-3.5 w-3.5" /> Upload PDF
        </Button>
      </div>
    </header>
  );
}
