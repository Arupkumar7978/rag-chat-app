import { API_BASE_URL, ApiError, jsonRequest } from "./apiClient";
import type {
  IngestResponse,
  PresignResponse,
  StreamQueryHandlers,
  UploadCompleteResponse,
} from "../types/api";

// Checks whether the backend health endpoint responds successfully.
export async function checkBackendHealth(): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/health`);
  if (!response.ok) {
    throw new ApiError(
      `Health check failed (${response.status})`,
      response.status,
    );
  }
}

// Requests a temporary storage URL for a PDF upload.
export const getPresignedUrl = (fileName: string, contentType: string) =>
  jsonRequest<PresignResponse>("/api/v1/import/get-url", {
    fileName,
    contentType,
  });

// Uploads a PDF to its signed storage URL and reports completion.
export async function putPdf(
  signedURL: string,
  file: File,
  onProgress?: (progress: number) => void,
): Promise<void> {
  // Fetch does not expose upload progress. The UI uses an indeterminate upload state until this PUT resolves.
  onProgress?.(0);
  const response = await fetch(signedURL, {
    method: "PUT",
    headers: { "Content-Type": file.type || "application/pdf" },
    body: file,
  });
  if (!response.ok)
    throw new ApiError(
      `Storage upload failed (${response.status})`,
      response.status,
    );
  onProgress?.(100);
}

// Notifies the backend that the file upload has completed.
export const notifyUploadComplete = (objectKey: string, fileName: string) =>
  jsonRequest<UploadCompleteResponse>("/api/v1/import/upload/complete", {
    objectKey,
    fileName,
  });

// Starts backend ingestion for an uploaded PDF.
export const ingestPdf = (objectKey: string) =>
  jsonRequest<IngestResponse>("/api/v1/rag/ingest", { objectKey });

// Streams a query response and forwards parsed server-sent events to handlers.
export async function streamQuery(
  userQuery: string,
  handlers: StreamQueryHandlers,
  signal?: AbortSignal,
) {
  const response = await fetch(`${API_BASE_URL}/api/v1/rag/query`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "text/event-stream",
    },
    body: JSON.stringify({ userQuery }),
    signal,
  });

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new ApiError(
      data?.error?.message ||
        data?.message ||
        `Query failed (${response.status})`,
      response.status,
    );
  }
  if (!response.body)
    throw new ApiError("The server did not return a readable stream");

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  let buffer = "";
  let doneSeen = false;

  // Parses one server-sent event frame and calls the matching handler.
  const dispatch = (frame: string) => {
    let event = "message";
    const dataLines: string[] = [];
    for (const line of frame.split(/\r?\n/)) {
      if (line.startsWith("event:")) event = line.slice(6).trim();
      else if (line.startsWith("data:")) dataLines.push(line.slice(5).trim());
    }
    if (!dataLines.length) return;
    let payload: any;
    try {
      payload = JSON.parse(dataLines.join("\n"));
    } catch {
      payload = {};
    }
    if (event === "sources")
      handlers.onSources(Array.isArray(payload.sources) ? payload.sources : []);
    else if (event === "token" && typeof payload.token === "string")
      handlers.onToken(payload.token);
    else if (event === "done") {
      doneSeen = true;
      handlers.onDone();
    } else if (event === "error")
      handlers.onError(
        payload.message || "Something went wrong while processing your query.",
      );
  };

  while (true) {
    const { value, done } = await reader.read();

    if (done) break;

    buffer += decoder.decode(value, { stream: true });

    let boundary: number;
    
    while ((boundary = buffer.search(/\r?\n\r?\n/)) !== -1) {
      const frame = buffer.slice(0, boundary);
      const sep = buffer.slice(boundary).match(/^\r?\n\r?\n/)?.[0] || "\n\n";
      buffer = buffer.slice(boundary + sep.length);
      dispatch(frame);
    }
  }
  if (buffer.trim()) dispatch(buffer);
  if (!doneSeen) handlers.onDone();
}
