import { BookOpen, FileText, Paperclip, Plus, Sparkles } from "lucide-react";
import { API_BASE_URL } from "../lib/apiClient";
import { Button } from "./ui/button";

type SidebarProps = {
  fileName: string;
  onNewChat: () => void;
  onUpload: () => void;
};

export function Sidebar({ fileName, onNewChat, onUpload }: SidebarProps) {
  return (
    <aside className="hidden w-[270px] shrink-0 flex-col border-r bg-[#0c0c10] md:flex">
      <div className="flex h-16 items-center gap-3 border-b px-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 text-primary">
          <Sparkles className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-semibold">RAG Assistant</p>
          <p className="text-[11px] text-muted-foreground">
            Document intelligence
          </p>
        </div>
      </div>

      <div className="p-3">
        <Button className="w-full justify-start" onClick={onNewChat}>
          <Plus className="h-4 w-4" /> New chat
        </Button>
      </div>

      <div className="px-4 pt-4">
        <p className="mb-3 text-[10px] font-semibold uppercase tracking-[.16em] text-muted-foreground">
          Workspace
        </p>
        <button
          onClick={onUpload}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <Paperclip className="h-4 w-4" /> Upload a document
        </button>
        <div className="mt-1 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted-foreground">
          <BookOpen className="h-4 w-4" /> Knowledge base
        </div>
      </div>

      <div className="mt-5 px-4">
        <p className="mb-3 text-[10px] font-semibold uppercase tracking-[.16em] text-muted-foreground">
          All Documents
        </p>
        {fileName ? (
          <div className="flex items-center gap-2 rounded-lg border bg-white/[.025] p-3">
            <FileText className="h-4 w-4 shrink-0 text-primary" />
            <span className="truncate text-xs">{fileName}</span>
          </div>
        ) : (
          <div className="rounded-lg border border-dashed p-3 text-xs leading-5 text-muted-foreground">
            No document uploaded yet. Upload a PDF to get started.
          </div>
        )}
      </div>

      <div className="mt-auto border-t p-4">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <div className="h-2 w-2 rounded-full bg-emerald-400" /> API configured
        </div>
        <p className="mt-1 truncate text-[10px] text-muted-foreground/70">
          {API_BASE_URL.replace(/^https?:\/\//, "")}
        </p>
      </div>
    </aside>
  );
}
