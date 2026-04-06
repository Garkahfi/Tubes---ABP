export type LoginPayload = {
  username: string;
  password: string;
};

export type RegisterPayload = {
  username: string;
  email: string;
  password: string;
  password_confirm: string;
  first_name: string;
  last_name: string;
  phone_number?: string;
  role: "tenant";
};

export type TokenResponse = {
  access: string;
  refresh: string;
};

export type RegisterResponse = {
  pesan?: string;
  message?: string;
  data?: unknown;
};

export type UserProfile = {
  id: number;
  username?: string;
  email: string;
  full_name?: string;
  first_name?: string;
  last_name?: string;
  role: "admin" | "owner" | "tenant";
  phone_number?: string | null;
  profile_picture?: string | null;
};

export type ApiErrorShape = {
  detail?: string;
  message?: string;
  pesan?: string;
  [key: string]: unknown;
};

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "cancelled"
  | "rejected"
  | "approved"
  | "paid"
  | "pending_payment"
  | string;

export type PaymentProof = {
  id: number;
  image?: string;
  uploaded_at?: string;
};

export type BookingItem = {
  id: number;
  room?: number;
  room_details?: string;
  kost_name?: string;
  start_date?: string;
  duration_months?: number;
  total_price?: number | string;
  status?: BookingStatus;
  payment_proof?: PaymentProof | null;
  created_at?: string;
};

export type PaginatedResponse<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

export type RoomImage = {
  id: number;
  image: string;
  caption?: string;
  created_at?: string;
};

export type RoomStatus = "available" | "booked" | "occupied" | string;

export type RoomItem = {
  id: number;
  kost: number;
  room_number: string;
  price: number | string;
  status: RoomStatus;
  description?: string;
  images?: RoomImage[];
  created_at?: string;
};

export type CreateBookingPayload = {
  room: number;
  start_date: string;
  duration_months: number;
};

export type BookingResponse = {
  id: number;
  room: number;
  room_details?: string;
  kost_name?: string;
  start_date: string;
  duration_months: number;
  total_price?: number | string;
  status?: BookingStatus;
  payment_proof?: PaymentProof | null;
  created_at?: string;
};

export type KostImage = {
  id: number;
  image: string;
  caption?: string;
  created_at?: string;
};

export type KostRoom = {
  id: number;
  kost: number;
  room_number: string;
  price: string | number;
  status: "available" | "booked" | "occupied" | string;
  description?: string;
  images?: {
    id: number;
    image: string;
    caption?: string;
    created_at?: string;
  }[];
  created_at?: string;
};

export type KostItem = {
  id: number;
  owner?: number;
  owner_name?: string;
  name: string;
  address: string;
  description?: string;
  facilities?: string;
  latitude?: number | string;
  longitude?: number | string;
  min_price?: number | string;
  images?: KostImage[];
  created_at?: string;
};

export type KostDetail = {
  id: number;
  owner?: number;
  owner_name?: string;
  name: string;
  address: string;
  description?: string;
  facilities?: string;
  latitude?: number | string;
  longitude?: number | string;
  min_price?: number | string;
  images?: KostImage[];
  created_at?: string;
  rooms?: KostRoom[];
};