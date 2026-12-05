import {
  LoaderCircle,
  Paperclip,
  PanelLeft,
  PanelLeftClose,
} from "lucide-react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";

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
    <header className="chat-header">
      <div className="chat-header__identity">
        <Button
          size="icon"
          variant="ghost"
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar"
        >
          {sidebarOpen ? (
            <PanelLeftClose className="icon icon--sm" />
          ) : (
            <PanelLeft className="icon icon--sm" />
          )}
        </Button>
        <div>
          <p className="chat-header__title">New conversation</p>
          <p className="text-muted text-muted--small">
            Ask questions about your documents
          </p>
        </div>
      </div>

      <div className="chat-header__actions">
        <Button
          size="sm"
          variant="outline"
          onClick={onHealthCheck}
          disabled={healthCheckPending}
        >
          {healthCheckPending && (
            <LoaderCircle className="icon icon--xs is-spinning" />
          )}
          Backend health check
        </Button>
        {healthCheckSucceeded && (
          <Badge variant="outline" role="status" className="health-badge">
            Health: OK
          </Badge>
        )}
        <Button size="sm" variant="outline" onClick={onUpload}>
          <Paperclip className="icon icon--xs" /> Upload PDF
        </Button>
      </div>
    </header>
  );
}
