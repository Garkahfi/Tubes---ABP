"use client";

import { clearTokens, getAccessToken, getRefreshToken, setTokens } from "@/lib/auth";
import type {
  AuthResponse,
  BookingCreatePayload,
  BookingListResponse,
  BookingResponse,
  BookingResult,
  KostDetail,
  KostListParams,
  KostListResponse,
  RegisterTenantPayload,
  RoomListParams,
  RoomListResponse,
  UserProfile,
} from "@/lib/types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api/v1";

type RequestOptions = RequestInit & {
  auth?: boolean;
};

type ExtendedProfilePayload = Partial<{
  full_name: string;
  first_name: string;
  last_name: string;
  phone_number: string;
  gender: string;
  birth_date: string;
  occupation: string;
  institution_name: string;
  city_origin: string;
  status_label: string;
  education_level: string;
  emergency_contact: string;
  avatar_url: string;
}>;

export type RoomDetailResponse = {
  id: number;
  kost: number;
  room_number?: string;
  price?: string | number;
  status?: string;
  description?: string;
  images?: Array<{
    id: number;
    image: string;
    caption?: string;
    created_at?: string;
  }>;
  created_at?: string;
};

export type PaymentMethodItem = {
  id: number;
  kost: number;
  name: string;
  image?: string;
  created_at?: string;
  updated_at?: string;
};

export type PaymentMethodListResponse = {
  count?: number;
  next?: string | null;
  previous?: string | null;
  results?: PaymentMethodItem[];
};

function buildUrl(path: string) {
  if (path.startsWith("http")) return path;
  return `${API_BASE_URL}${path}`;
}

function buildQuery(params?: Record<string, string | number | boolean | undefined>) {
  if (!params) return "";

  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    searchParams.set(key, String(value));
  });

  const query = searchParams.toString();
  return query ? `?${query}` : "";
}

async function parseJsonSafe<T>(response: Response): Promise<T | null> {
  const text = await response.text();

  if (!text) return null;

  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

function getErrorMessage(data: unknown, fallback: string) {
  if (!data || typeof data !== "object") return fallback;

  const record = data as Record<string, unknown>;

  if (typeof record.detail === "string" && record.detail.trim()) {
    return record.detail;
  }

  if (typeof record.pesan === "string" && record.pesan.trim()) {
    return record.pesan;
  }

  for (const value of Object.values(record)) {
    if (typeof value === "string" && value.trim()) {
      return value;
    }

    if (Array.isArray(value) && value.length > 0) {
      const first = value[0];
      if (typeof first === "string" && first.trim()) {
        return first;
      }
    }
  }

  return fallback;
}

export async function refreshAccessToken(): Promise<string | null> {
  const refresh = getRefreshToken();

  if (!refresh) {
    clearTokens();
    return null;
  }

  try {
    const response = await fetch(buildUrl("/users/auth/refresh/"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ refresh }),
    });

    const data = await parseJsonSafe<{ access?: string }>(response);

    if (!response.ok || !data?.access) {
      clearTokens();
      return null;
    }

    setTokens(data.access, refresh);
    return data.access;
  } catch {
    clearTokens();
    return null;
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const { auth = true, headers, ...rest } = options;

  const requestHeaders = new Headers(headers || {});
  requestHeaders.set("Accept", "application/json");

  const isFormData = typeof FormData !== "undefined" && rest.body instanceof FormData;

  if (!isFormData && !requestHeaders.has("Content-Type")) {
    requestHeaders.set("Content-Type", "application/json");
  }

  let accessToken = auth ? getAccessToken() : null;

  if (auth && accessToken) {
    requestHeaders.set("Authorization", `Bearer ${accessToken}`);
  }

  let response = await fetch(buildUrl(path), {
    ...rest,
    headers: requestHeaders,
  });

  if (auth && response.status === 401) {
    const refreshedToken = await refreshAccessToken();

    if (refreshedToken) {
      const retryHeaders = new Headers(headers || {});
      retryHeaders.set("Accept", "application/json");

      if (!isFormData && !retryHeaders.has("Content-Type")) {
        retryHeaders.set("Content-Type", "application/json");
      }

      retryHeaders.set("Authorization", `Bearer ${refreshedToken}`);

      response = await fetch(buildUrl(path), {
        ...rest,
        headers: retryHeaders,
      });
    }
  }

  const data = await parseJsonSafe<T>(response);

  if (!response.ok) {
    throw new Error(
      getErrorMessage(data, `Request gagal dengan status ${response.status}`)
    );
  }

  return data as T;
}

export async function login(payload: {
  username: string;
  password: string;
}): Promise<AuthResponse> {
  return apiFetch<AuthResponse>("/users/auth/login/", {
    method: "POST",
    auth: false,
    body: JSON.stringify(payload),
  });
}

export async function registerTenant(
  payload: RegisterTenantPayload
): Promise<{ pesan?: string; message?: string }> {
  return apiFetch<{ pesan?: string; message?: string }>("/users/auth/register/", {
    method: "POST",
    auth: false,
    body: JSON.stringify(payload),
  });
}

export async function getMyProfile(): Promise<UserProfile> {
  return apiFetch<UserProfile>("/users/profile/");
}

export async function updateMyProfile(
  payload: ExtendedProfilePayload
): Promise<UserProfile> {
  return apiFetch<UserProfile>("/users/profile/", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function getKosts(
  params?: KostListParams
): Promise<KostListResponse> {
  const query = buildQuery({
    search: params?.search,
    ordering: params?.ordering,
    page: params?.page,
    page_size: params?.page_size,
  });

  return apiFetch<KostListResponse>(`/kosts/${query}`, {
    auth: false,
  });
}

export async function getKostDetail(id: string | number): Promise<KostDetail> {
  return apiFetch<KostDetail>(`/kosts/${id}/`, {
    auth: false,
  });
}

export async function getRooms(
  params?: RoomListParams
): Promise<RoomListResponse> {
  const query = buildQuery({
    status: params?.status,
    kost: params?.kost,
    ordering: params?.ordering,
    page: params?.page,
    page_size: params?.page_size,
  });

  return apiFetch<RoomListResponse>(`/rooms/${query}`, {
    auth: false,
  });
}

export async function getRoomDetail(
  id: string | number
): Promise<RoomDetailResponse> {
  return apiFetch<RoomDetailResponse>(`/rooms/${id}/`);
}

export async function getKostPaymentMethods(
  kostId: string | number
): Promise<PaymentMethodListResponse> {
  return apiFetch<PaymentMethodListResponse>(
    `/kosts/${kostId}/payment-methods/`
  );
}

export async function createBooking(
  payload: BookingCreatePayload
): Promise<BookingResult> {
  return apiFetch<BookingResult>("/bookings/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function getMyBookings(): Promise<BookingListResponse> {
  return apiFetch<BookingListResponse>("/bookings/");
}

export async function getBookingDetail(
  id: string | number
): Promise<BookingResponse> {
  return apiFetch<BookingResponse>(`/bookings/${id}/`);
}