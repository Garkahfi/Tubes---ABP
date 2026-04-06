import { clearTokens, getAccessToken, getRefreshToken, setTokens } from "./auth";
import type {
  ApiErrorShape,
  BookingItem,
  BookingResponse,
  CreateBookingPayload,
  KostDetail,
  KostItem,
  LoginPayload,
  PaginatedResponse,
  RegisterPayload,
  RegisterResponse,
  RoomItem,
  TokenResponse,
  UserProfile,
} from "./types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

if (!API_BASE_URL) {
  throw new Error("NEXT_PUBLIC_API_BASE_URL belum di-set di .env.local");
}

function getErrorMessage(data: unknown, fallback = "Terjadi kesalahan") {
  if (!data || typeof data !== "object") return fallback;

  const err = data as ApiErrorShape;

  if (typeof err.detail === "string") return err.detail;
  if (typeof err.message === "string") return err.message;
  if (typeof err.pesan === "string") return err.pesan;

  for (const value of Object.values(err)) {
    if (Array.isArray(value) && typeof value[0] === "string") {
      return value[0];
    }

    if (typeof value === "string") {
      return value;
    }
  }

  return fallback;
}

async function parseJsonSafe(res: Response): Promise<unknown> {
  const text = await res.text();

  try {
    return text ? JSON.parse(text) : null;
  } catch {
    return null;
  }
}

function isTokenResponse(data: unknown): data is TokenResponse {
  if (!data || typeof data !== "object") return false;

  const maybeToken = data as Partial<TokenResponse>;
  return (
    typeof maybeToken.access === "string" &&
    typeof maybeToken.refresh === "string"
  );
}

function hasAccessToken(data: unknown): data is { access: string; refresh?: string } {
  if (!data || typeof data !== "object") return false;

  const maybeToken = data as { access?: unknown; refresh?: unknown };
  return typeof maybeToken.access === "string";
}

export async function login(payload: LoginPayload): Promise<TokenResponse> {
  const res = await fetch(`${API_BASE_URL}/users/auth/login/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await parseJsonSafe(res);

  if (!res.ok) {
    throw new Error(getErrorMessage(data, "Login gagal"));
  }

  if (!isTokenResponse(data)) {
    throw new Error("Response login tidak valid");
  }

  return data;
}

export async function registerTenant(
  payload: RegisterPayload
): Promise<RegisterResponse> {
  const res = await fetch(`${API_BASE_URL}/users/auth/register/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await parseJsonSafe(res);

  if (!res.ok) {
    throw new Error(getErrorMessage(data, "Registrasi gagal"));
  }

  return (data ?? {}) as RegisterResponse;
}

export async function refreshAccessToken(): Promise<string | null> {
  const refresh = getRefreshToken();
  if (!refresh) return null;

  const res = await fetch(`${API_BASE_URL}/users/auth/refresh/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ refresh }),
  });

  const data = await parseJsonSafe(res);

  if (!res.ok || !hasAccessToken(data)) {
    clearTokens();
    return null;
  }

  setTokens(data.access, data.refresh ?? refresh);
  return data.access;
}

export async function apiFetch<T>(
  endpoint: string,
  init?: RequestInit
): Promise<T> {
  let token = getAccessToken();

  const doRequest = async (bearer?: string) => {
    const headers = new Headers(init?.headers || {});

    if (!headers.has("Content-Type") && !(init?.body instanceof FormData)) {
      headers.set("Content-Type", "application/json");
    }

    if (bearer) {
      headers.set("Authorization", `Bearer ${bearer}`);
    }

    return fetch(`${API_BASE_URL}${endpoint}`, {
      ...init,
      headers,
    });
  };

  let res = await doRequest(token ?? undefined);

  if (res.status === 401) {
    const newAccess = await refreshAccessToken();

    if (newAccess) {
      token = newAccess;
      res = await doRequest(token);
    }
  }

  const data = await parseJsonSafe(res);

  if (!res.ok) {
    throw new Error(getErrorMessage(data, "Request gagal"));
  }

  return data as T;
}

export async function getMyProfile(): Promise<UserProfile> {
  return apiFetch<UserProfile>("/users/profile/");
}

export async function getMyBookings(): Promise<PaginatedResponse<BookingItem>> {
  return apiFetch<PaginatedResponse<BookingItem>>("/bookings/");
}

export async function getRooms(params?: {
  status?: string;
  kost?: number;
  ordering?: string;
  page?: number;
}): Promise<PaginatedResponse<RoomItem>> {
  const searchParams = new URLSearchParams();

  if (params?.status) searchParams.set("status", params.status);
  if (params?.kost) searchParams.set("kost", String(params.kost));
  if (params?.ordering) searchParams.set("ordering", params.ordering);
  if (params?.page) searchParams.set("page", String(params.page));

  const query = searchParams.toString();
  return apiFetch<PaginatedResponse<RoomItem>>(
    `/rooms/${query ? `?${query}` : ""}`
  );
}

export async function createBooking(
  payload: CreateBookingPayload
): Promise<BookingResponse> {
  return apiFetch<BookingResponse>("/bookings/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function getKosts(params?: {
  search?: string;
  address?: string;
  ordering?: string;
  page?: number;
}): Promise<PaginatedResponse<KostItem>> {
  const searchParams = new URLSearchParams();

  if (params?.search) searchParams.set("search", params.search);
  if (params?.address) searchParams.set("address", params.address);
  if (params?.ordering) searchParams.set("ordering", params.ordering);
  if (params?.page) searchParams.set("page", String(params.page));

  const query = searchParams.toString();

  return apiFetch<PaginatedResponse<KostItem>>(
    `/kosts/${query ? `?${query}` : ""}`
  );
}

export async function getKostDetail(id: number | string): Promise<KostDetail> {
  return apiFetch<KostDetail>(`/kosts/${id}/`);
}