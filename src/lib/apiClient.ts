export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "https://ai-invoice-service.onrender.com"
).replace(/\/$/, "");

export class ApiError extends Error {
  status?: number;

  // Creates an API error with an optional HTTP status code.
  constructor(message: string, status?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

// Sends a JSON POST request and converts unsuccessful responses into ApiError.
export async function jsonRequest<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      data?.error?.message ||
      data?.message ||
      `Request failed (${response.status})`;
    throw new ApiError(message, response.status);
  }
  return data as T;
}
