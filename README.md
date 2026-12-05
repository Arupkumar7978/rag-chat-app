# RAG Assistant — React + TypeScript

A Vite React application for PDF ingestion and streaming RAG chat, using shadcn UI primitives with plain CSS styling.

The UI uses Base UI and Radix primitives with shadcn component patterns. It does not use Tailwind CSS.

## Run locally

```bash
npm install
cp .env.example .env
npm run dev
```

Backend base URL defaults to `https://ai-invoice-service.onrender.com`. Override with `VITE_API_BASE_URL` if needed.

## State management

Redux Toolkit stores shared chat messages, active response state, the current document name, and backend health-check status. Component-local state is used for transient UI such as the chat draft, sidebar visibility, and upload-dialog workflow.

## Implemented backend flow

Use the navbar's **Backend health check** button to request `GET /health`; a successful response displays `Health: OK`.

1. `POST /api/v1/import/get-url` with `{ fileName, contentType }`.
2. `PUT` the PDF bytes to the returned `signedURL`, with the matching `Content-Type`.
3. `POST /api/v1/import/upload/complete` with `{ objectKey, fileName }`.
4. `POST /api/v1/rag/ingest` with `{ objectKey }`.
5. Enable chat after ingestion responds successfully.
6. `POST /api/v1/rag/query` with `{ userQuery }`, consuming SSE events `sources`, `token`, `done`, and `error`.

## Important backend constraints

- The import completion endpoint registers an import job but does not start RAG ingestion; the app calls `/rag/ingest` separately.
- RAG ingestion is synchronous. No RAG processing-status endpoint or ingestion SSE exists, so the UI displays an indeterminate processing state while `/rag/ingest` is pending.
- A successful ingestion response does not prove Qdrant upsert succeeded: the backend currently swallows vector upsert errors.
- Query accepts only `userQuery`; it rejects additional session/document/history fields. The chat history shown in this UI is client-side only.
- The query endpoint searches the shared `employee_policies` collection; it does not scope retrieval to the PDF uploaded in the current browser session. The UI therefore does not claim document-level isolation.
- AbortController stops the browser-side stream; backend generation cancellation is not guaranteed by the current server implementation.
- Backend API CORS and object-storage bucket CORS must permit your frontend origin. The source analysis did not find CORS middleware; configure this server-side and on the bucket.
- Direct upload progress is indeterminate because Fetch does not expose upload progress. The timeline marks the PUT complete only after its response resolves.

## Notes

The UI accepts PDF files and surfaces API errors through Sonner toasts. It does not enforce a file-size limit because none was identified in the backend source. For production, configure allowed origins, storage CORS, file size/type validation, and robust ingestion/vector-store success reporting on the backend.
