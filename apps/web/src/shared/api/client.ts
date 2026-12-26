import { ApiError, type ApiErrorBody } from "./errors";

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
}

const AUTH_PATHS = ["/auth/login", "/auth/register", "/auth/me", "/auth/logout"];

async function parseError(response: Response): Promise<ApiError> {
  let body: Partial<ApiErrorBody> = {};
  try {
    body = await response.json();
  } catch {}
  return new ApiError(
    body.error ?? response.statusText ?? "Unknown error",
    response.status,
    body.details
  );
}

// move to tanstack?
let isHandlingUnauthorized = false;
function handleUnauthorized(): void {
  if (typeof window === "undefined") return;
  if (isHandlingUnauthorized) return;
  const { pathname } = window.location;
  if (
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/forgot-password" ||
    pathname === "/reset-password" ||
    pathname === "/verify-email"
  ) {
    return;
  }

  isHandlingUnauthorized = true;
  setTimeout(() => {
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/login");
  }, 1000);
}

async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const hasBody = options.body !== undefined;

  const response = await fetch(`/api${path}`, {
    method: options.method,
    headers: hasBody ? { "Content-Type": "application/json" } : undefined,
    body: hasBody ? JSON.stringify(options.body) : undefined,
    credentials: "same-origin"
  });

  if (!response.ok) {
    const error = await parseError(response);
    if (error.status === 401 && !AUTH_PATHS.includes(path)) handleUnauthorized();
    throw error;
  }

  return (await response.json()) as T;
}

export const api = {
  get: <T>(path: string) => apiFetch<T>(path),
  post: <T>(path: string, body?: unknown) => apiFetch<T>(path, { method: "POST", body }),
  //   put: <T>(path: string, body?: unknown) => apiFetch<T>(path, { method: "PUT", body }),
  patch: <T>(path: string, body?: unknown) => apiFetch<T>(path, { method: "PATCH", body }),
  delete: <T>(path: string, body?: unknown) => apiFetch<T>(path, { method: "DELETE", body })
};
