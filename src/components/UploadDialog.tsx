import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import {
  Check,
  FileText,
  Loader2,
  UploadCloud,
  AlertCircle,
  ArrowRight,
  Clock3,
} from "lucide-react";
import { Dialog, DialogContent } from "./ui/dialog";
import { Button } from "./ui/button";
import {
  getPresignedUrl,
  putPdf,
  notifyUploadComplete,
  ingestPdf,
} from "../lib/api";
import { toast } from "sonner";
type StepStatus = "pending" | "active" | "complete" | "error";
type Step = { label: string; description: string; status: StepStatus };
const initial: Step[] = [
  {
    label: "Generate secure upload URL",
    description: "Requesting a temporary storage URL",
    status: "pending",
  },
  {
    label: "Upload PDF",
    description: "Sending your PDF directly to secure storage",
    status: "pending",
  },
  {
    label: "Register uploaded file",
    description: "Confirming the upload with the backend",
    status: "pending",
  },
  {
    label: "Process document for RAG",
    description: "Extracting text, creating chunks and embeddings",
    status: "pending",
  },
];
export function UploadDialog({
  open,
  onOpenChange,
  onReady,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onReady: (fileName: string) => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [steps, setSteps] = useState(initial);
  const [phase, setPhase] = useState<"select" | "working" | "ready" | "error">(
    "select",
  );
  const [error, setError] = useState("");
  const [countdown, setCountdown] = useState(5);
  const [pages, setPages] = useState<number | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const update = useCallback(
    (index: number, status: StepStatus, description?: string) => {
      setSteps((prev) =>
        prev.map((s, i) =>
          i === index
            ? { ...s, status, description: description ?? s.description }
            : s,
        ),
      );
    },
    [],
  );

  const reset = useCallback(() => {
    window.clearInterval(timer.current);
    setFile(null);
    setSteps(initial);
    setPhase("select");
    setError("");
    setCountdown(5);
    setPages(null);
  }, []);
  useEffect(() => {
    if (!open) reset();
    return () => window.clearInterval(timer.current);
  }, [open, reset]);
  useEffect(() => {
    if (phase !== "ready") return;
    setCountdown(5);
    timer.current = window.setInterval(
      () =>
        setCountdown((v) => {
          if (v <= 1) {
            window.clearInterval(timer.current);
            onOpenChange(false);
            onReady(file?.name || "Document");
            return 0;
          }
          return v - 1;
        }),
      1000,
    );
    return () => window.clearInterval(timer.current);
  }, [phase, file, onOpenChange, onReady]);

  const start = useCallback(async () => {
    if (!file) return;
    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      toast.error("Please select a PDF file");
      return;
    }
    setPhase("working");
    setSteps(initial);
    setError("");
    try {
      update(0, "active");
      const { objectKey, signedURL } = await getPresignedUrl(
        file.name,
        file.type || "application/pdf",
      );
      update(0, "complete");
      update(1, "active");
      await putPdf(signedURL, file);
      update(1, "complete");
      update(2, "active");
      await notifyUploadComplete(objectKey, file.name);
      update(2, "complete");
      update(3, "active");
      const result = await ingestPdf(objectKey);
      setPages(result.pageCount);
      update(
        3,
        "complete",
        `Processed ${result.pageCount} page${result.pageCount === 1 ? "" : "s"}`,
      );
      setPhase("ready");
      toast.success("Document ingestion request completed");
    } catch (e) {
      const message =
        e instanceof Error ? e.message : "Unexpected upload error";
      setError(message);
      setPhase("error");
      setSteps((prev) => {
        const idx = prev.findIndex((s) => s.status === "active");
        return prev.map((s, i) => (i === idx ? { ...s, status: "error" } : s));
      });
      toast.error(message);
    }
  }, [file, update]);

  const goChat = useCallback(() => {
    window.clearInterval(timer.current);
    onOpenChange(false);
    onReady(file?.name || "Document");
  }, [file, onOpenChange, onReady]);

  const handleDialogOpenChange = useCallback(
    (value: boolean) => {
      if (!value && phase === "working") return;
      onOpenChange(value);
    },
    [onOpenChange, phase],
  );

  const handleFileChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setFile(event.target.files?.[0] || null);
    },
    [],
  );

  const handleClose = useCallback(() => {
    onOpenChange(false);
  }, [onOpenChange]);

  const fileSize = useMemo(
    () => (file ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : ""),
    [file],
  );

  const dialogTitle = useMemo(() => {
    if (phase === "ready") return "Your document is ready";
    if (phase === "working") return "Preparing your document";
    if (phase === "error") return "Upload needs attention";
    return "Upload a PDF";
  }, [phase]);

  return (
    <Dialog open={open} onOpenChange={handleDialogOpenChange}>
      <DialogContent className="max-w-xl gap-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-primary">
            <UploadCloud className="h-5 w-5" />
            <span className="text-xs font-semibold uppercase tracking-[.18em]">
              Knowledge base
            </span>
          </div>
          <h2 className="text-xl font-semibold">{dialogTitle}</h2>
          <p className="text-sm text-muted-foreground">
            {phase === "select"
              ? "Add a PDF to make its content available to the RAG assistant."
              : phase === "ready"
                ? "The ingestion endpoint has completed successfully. You can start asking questions."
                : "Keep this window open while we complete each step."}
          </p>
        </div>
        {phase === "select" && (
          <>
            <label className="flex cursor-pointer flex-col items-center gap-3 rounded-xl border border-dashed border-white/20 bg-white/[.02] px-5 py-10 text-center hover:bg-white/[.04]">
              <FileText className="h-9 w-9 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Choose a PDF file</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  PDF documents only
                </p>
              </div>
              <input
                type="file"
                accept="application/pdf,.pdf"
                className="sr-only"
                onChange={handleFileChange}
              />
            </label>
            {file && (
              <div className="flex items-center gap-3 rounded-lg border p-3">
                <FileText className="h-5 w-5 text-primary" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{file.name}</p>
                  <p className="text-xs text-muted-foreground">{fileSize}</p>
                </div>
                <Check className="h-4 w-4 text-emerald-400" />
              </div>
            )}
            <Button className="w-full" disabled={!file} onClick={start}>
              Upload and process <ArrowRight className="h-4 w-4" />
            </Button>
          </>
        )}
        {(phase === "working" || phase === "ready" || phase === "error") && (
          <div className="space-y-4">
            {steps.map((s, i) => (
              <div key={s.label} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${s.status === "complete" ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400" : s.status === "active" ? "border-primary/50 bg-primary/10 text-primary" : s.status === "error" ? "border-red-500/40 bg-red-500/10 text-red-400" : "text-muted-foreground"}`}
                  >
                    {s.status === "complete" ? (
                      <Check className="h-4 w-4" />
                    ) : s.status === "active" ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : s.status === "error" ? (
                      <AlertCircle className="h-4 w-4" />
                    ) : (
                      <span className="text-xs">{i + 1}</span>
                    )}
                  </div>
                  {i !== steps.length - 1 && (
                    <div
                      className={`my-1 h-7 w-px ${s.status === "complete" ? "bg-emerald-500/40" : "bg-border"}`}
                    />
                  )}
                </div>
                <div className="flex-1 pb-3">
                  <p className="text-sm font-medium">{s.label}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {s.status === "active" && i === 3
                      ? "This may take a little while."
                      : s.description}
                  </p>
                </div>
              </div>
            ))}
            {phase === "ready" && (
              <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/[.07] p-4">
                <div className="flex items-center gap-2 text-sm font-medium text-emerald-300">
                  <Check className="h-4 w-4" /> Ready to chat
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {pages !== null ? `${pages} pages processed. ` : ""}Continuing
                  automatically in {countdown}s.
                </p>
              </div>
            )}
            {phase === "error" && (
              <div className="rounded-lg border border-red-500/30 bg-red-500/[.07] p-3 text-sm text-red-300">
                {error}
              </div>
            )}
            <div className="flex gap-2">
              {phase === "ready" ? (
                <Button className="w-full" onClick={goChat}>
                  Go to chat <ArrowRight className="h-4 w-4" />
                </Button>
              ) : phase === "error" ? (
                <>
                  <Button variant="outline" className="flex-1" onClick={reset}>
                    Try again
                  </Button>
                  <Button className="flex-1" onClick={handleClose}>
                    Close
                  </Button>
                </>
              ) : (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Clock3 className="h-3.5 w-3.5" /> Please keep this window
                  open
                </div>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
