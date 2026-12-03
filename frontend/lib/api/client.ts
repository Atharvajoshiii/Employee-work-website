import { API_URL } from "@/lib/config";
import type { PersonaKey } from "@/lib/personas";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type Options = {
  persona: PersonaKey;
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  headers?: Record<string, string>;
  signal?: AbortSignal;
};

/** Turn a failed response into a readable message (FastAPI sends `{detail: string | [...]}`). */
export async function errorMessage(res: Response): Promise<string> {
  try {
    const data = await res.json();
    if (typeof data?.detail === "string") return data.detail;
    if (Array.isArray(data?.detail) && data.detail[0]?.msg) return String(data.detail[0].msg);
  } catch {
    /* fall through */
  }
  return `The request failed (${res.status}).`;
}

export function unreachable(): ApiError {
  return new ApiError(0, `Can’t reach the PinePal backend at ${API_URL}. Check that it is running.`);
}

/** JSON request to the backend. The selected profile is sent as X-Persona (there is no sign-in). */
export async function apiRequest<T>(path: string, { persona, method = "GET", body, headers, signal }: Options): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      signal,
      headers: { "X-Persona": persona, ...(body !== undefined ? { "Content-Type": "application/json" } : {}), ...headers },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    if (signal?.aborted) throw err;
    throw unreachable();
  }
  if (!res.ok) throw new ApiError(res.status, await errorMessage(res));
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export function messageOf(err: unknown): string {
  return err instanceof Error ? err.message : "Something went wrong. Please try again.";
}
