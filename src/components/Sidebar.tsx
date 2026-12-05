import { BookOpen, FileText, Paperclip, Plus, Sparkles } from "lucide-react";
import { API_BASE_URL } from "../lib/apiClient";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Card } from "./ui/card";

type SidebarProps = {
  fileName: string;
  onNewChat: () => void;
  onUpload: () => void;
};

export function Sidebar({ fileName, onNewChat, onUpload }: SidebarProps) {
  return (
    <aside className="app-sidebar">
      <div className="app-sidebar__brand">
        <div className="app-sidebar__brand-icon">
          <Sparkles className="icon icon--md" />
        </div>
        <div className="app-sidebar__brand-copy">
          <p className="app-sidebar__brand-title">RAG Assistant</p>
          <p className="text-muted text-muted--small">Document intelligence</p>
        </div>
      </div>

      <div className="app-sidebar__new-chat">
        <Button className="sidebar-new-chat" onClick={onNewChat}>
          <Plus className="icon icon--sm" /> New chat
        </Button>
      </div>

      <div className="app-sidebar__section">
        <p className="app-sidebar__section-title">Workspace</p>
        <Button
          type="button"
          variant="ghost"
          onClick={onUpload}
          className="sidebar-link"
        >
          <Paperclip className="icon icon--sm" /> Upload a document
        </Button>
        <div className="sidebar-static-link">
          <BookOpen className="icon icon--sm" /> Knowledge base
        </div>
      </div>

      <div className="app-sidebar__section app-sidebar__documents">
        <p className="app-sidebar__section-title">All Documents</p>
        {fileName ? (
          <Card className="sidebar-document">
            <FileText className="icon icon--sm text-accent" />
            <span className="text-truncate text-small">{fileName}</span>
          </Card>
        ) : (
          <Card className="sidebar-empty">
            No document uploaded yet. Upload a PDF to get started.
          </Card>
        )}
      </div>

      <div className="app-sidebar__footer">
        <Badge variant="outline" className="api-configured-badge">
          <span className="status-dot" />
          API configured
        </Badge>
        <p className="api-host text-truncate">
          {API_BASE_URL.replace(/^https?:\/\//, "")}
        </p>
      </div>
    </aside>
  );
}
