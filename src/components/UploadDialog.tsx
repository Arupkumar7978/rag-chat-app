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
import { Input } from "./ui/input";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";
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
      <DialogContent className="upload-dialog">
        <div className="upload-dialog__intro">
          <div className="upload-dialog__eyebrow">
            <UploadCloud className="icon icon--md" />
            <span>Knowledge base</span>
          </div>
          <h2 className="upload-dialog__title">{dialogTitle}</h2>
          <p className="text-muted">
            {phase === "select"
              ? "Add a PDF to make its content available to the RAG assistant."
              : phase === "ready"
                ? "The ingestion endpoint has completed successfully. You can start asking questions."
                : "Keep this window open while we complete each step."}
          </p>
        </div>
        {phase === "select" && (
          <>
            <label className="upload-picker">
              <FileText className="icon icon--xl text-muted" />
              <div className="upload-picker__copy">
                <p className="text-strong">Choose a PDF file</p>
                <p className="text-muted text-muted--small">
                  PDF documents only
                </p>
              </div>
              <Input
                type="file"
                accept="application/pdf,.pdf"
                className="visually-hidden"
                onChange={handleFileChange}
              />
            </label>
            {file && (
              <Card className="upload-file-card">
                <FileText className="icon icon--md text-accent" />
                <div className="upload-file-card__details">
                  <p className="text-truncate text-strong">{file.name}</p>
                  <p className="text-muted text-muted--small">{fileSize}</p>
                </div>
                <Check className="icon icon--sm text-success" />
              </Card>
            )}
            <Button
              className="button-full-width"
              disabled={!file}
              onClick={start}
            >
              Upload and process <ArrowRight className="icon icon--sm" />
            </Button>
          </>
        )}
        {(phase === "working" || phase === "ready" || phase === "error") && (
          <div className="upload-progress">
            {steps.map((s, i) => (
              <div key={s.label} className="upload-step">
                <div className="upload-step__timeline">
                  <Badge
                    variant="outline"
                    className={`upload-step__marker upload-step__marker--${s.status}`}
                  >
                    {s.status === "complete" ? (
                      <Check className="icon icon--sm" />
                    ) : s.status === "active" ? (
                      <Loader2 className="icon icon--sm is-spinning" />
                    ) : s.status === "error" ? (
                      <AlertCircle className="icon icon--sm" />
                    ) : (
                      <span>{i + 1}</span>
                    )}
                  </Badge>
                  {i !== steps.length - 1 && (
                    <div
                      className={`upload-step__connector ${s.status === "complete" ? "upload-step__connector--complete" : ""}`}
                    />
                  )}
                </div>
                <div className="upload-step__details">
                  <p className="text-strong">{s.label}</p>
                  <p className="text-muted text-muted--small">
                    {s.status === "active" && i === 3
                      ? "This may take a little while."
                      : s.description}
                  </p>
                </div>
              </div>
            ))}
            {phase === "ready" && (
              <Alert className="upload-ready-alert">
                <Check className="icon icon--sm" />
                <AlertTitle>Ready to chat</AlertTitle>
                <AlertDescription className="upload-ready-alert__description">
                  {pages !== null ? `${pages} pages processed. ` : ""}Continuing
                  automatically in {countdown}s.
                </AlertDescription>
              </Alert>
            )}
            {phase === "error" && (
              <Alert variant="destructive" className="upload-error-alert">
                {error}
              </Alert>
            )}
            <div className="upload-actions">
              {phase === "ready" ? (
                <Button className="button-full-width" onClick={goChat}>
                  Go to chat <ArrowRight className="icon icon--sm" />
                </Button>
              ) : phase === "error" ? (
                <>
                  <Button
                    variant="outline"
                    className="upload-actions__button"
                    onClick={reset}
                  >
                    Try again
                  </Button>
                  <Button
                    className="upload-actions__button"
                    onClick={handleClose}
                  >
                    Close
                  </Button>
                </>
              ) : (
                <div className="upload-wait-message">
                  <Clock3 className="icon icon--xs" /> Please keep this window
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
