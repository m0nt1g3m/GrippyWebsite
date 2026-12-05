import type { ApiErrorBody, Todo, TodoInput, UpdateTodoInput, User } from "./types";

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE ?? "").replace(/\/$/, "");

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

let accessToken: string | null = null;
let refreshPromise: Promise<string | null> | null = null;
let onUnauthorized: (() => void) | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

function url(path: string) {
  return `${API_BASE}${path}`;
}

async function toApiError(response: Response): Promise<ApiError> {
  let message = `Request failed (${response.status})`;
  try {
    const body = (await response.json()) as ApiErrorBody;
    if (body.error) message = body.error;
  } catch {
    // Response was not JSON, keep the generic message.
  }
  return new ApiError(message, response.status);
}

export async function refreshAccessToken(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const response = await fetch(url("/api/v1/auth/refresh_token"), {
          method: "POST",
          credentials: "include",
          headers: { Accept: "application/json" },
        });

        if (!response.ok) {
          accessToken = null;
          return null;
        }

        const data = (await response.json()) as { access_token?: string };
        accessToken = data.access_token ?? null;
        return accessToken;
      } catch {
        accessToken = null;
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }

  return refreshPromise;
}

async function request<T>(path: string, init: RequestInit = {}, retry = true): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  if (init.body && !(init.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  if (accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  const response = await fetch(url(path), {
    ...init,
    headers,
    credentials: "include",
  });

  if (response.status === 401 && retry && !path.startsWith("/api/v1/auth/")) {
    const token = await refreshAccessToken();
    if (token) {
      return request<T>(path, init, false);
    }
    onUnauthorized?.();
  }

  if (!response.ok) {
    throw await toApiError(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

async function requestAuth(path: string, body: unknown): Promise<{ access_token: string }> {
  const response = await fetch(url(path), {
    method: "POST",
    credentials: "include",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw await toApiError(response);
  }

  return (await response.json()) as { access_token: string };
}

export async function signInRequest(email: string, password: string) {
  const data = await requestAuth("/api/v1/auth/sign_in", { email, password });
  accessToken = data.access_token;
}

export async function signUpRequest(email: string, username: string, password: string) {
  await request<User>("/api/v1/auth/sign_up", {
    method: "POST",
    body: JSON.stringify({ email, username, password }),
  });
}

export async function logoutRequest() {
  try {
    await fetch(url("/api/v1/auth/logout"), {
      method: "POST",
      credentials: "include",
      headers: { Accept: "application/json" },
    });
  } finally {
    accessToken = null;
  }
}

export function getProfile() {
  return request<User>("/api/v1/user/profile");
}

export function updateProfileRequest(email: string, username: string) {
  return request<User>("/api/v1/user/profile", {
    method: "PUT",
    body: JSON.stringify({ email, username }),
  });
}

export function uploadAvatarRequest(file: File) {
  const formData = new FormData();
  formData.append("avatar", file);
  return request<User>("/api/v1/user/avatar", {
    method: "POST",
    body: formData,
  });
}

export function listTodos() {
  return request<Todo[]>("/api/v1/todo/list");
}

export function createTodoRequest(input: TodoInput) {
  return request<Todo>("/api/v1/todo/add", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateTodoRequest(id: string, input: UpdateTodoInput) {
  return request<Todo>(`/api/v1/todo/update?id=${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
}

export function deleteTodoRequest(id: string) {
  return request<{ message: string }>(`/api/v1/todo/delete?id=${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
