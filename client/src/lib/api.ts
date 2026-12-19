export interface PaginationMetaDTO {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface UserDTO {
  id: number;
  name: string;
  email: string;
  role: "customer" | "kitchen" | "admin";
  phone: string | null;
  dietaryNotes: string | null;
}

export interface MenuItemDTO {
  id: number;
  name: string;
  slug: string;
  category: string;
  description: string;
  tastingNotes: string | null;
  pairingSuggestion: string | null;
  allergens: string | null;
  priceCents: number;
  imageUrl: string;
  dietaryLabels: string[];
  prepTimeMinutes: number;
  featured: boolean;
  available: boolean;
}

export interface OrderItemDTO {
  id: number;
  orderId: number;
  menuItemId: number | null;
  itemName: string;
  itemImage: string;
  unitPriceCents: number;
  quantity: number;
}

export interface OrderDTO {
  id: number;
  orderNumber: string;
  userId: number | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  fulfillmentType: "dine_in" | "pickup" | "delivery";
  tableOrAddress: string | null;
  paymentMethod: "card" | "apple_pay" | "pay_at_table";
  paymentStatus: string;
  status: "placed" | "confirmed" | "preparing" | "ready" | "completed" | "cancelled";
  notes: string | null;
  subtotalCents: number;
  taxCents: number;
  serviceFeeCents: number;
  totalCents: number;
  createdAt: string;
  updatedAt: string;
  items: OrderItemDTO[];
}

export interface ReservationDTO {
  id: number;
  confirmationCode: string;
  userId: number | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  reservationDate: string;
  timeSlot: string;
  guestCount: number;
  seatingArea: string;
  occasion: string | null;
  specialRequests: string | null;
  status: "confirmed" | "seated" | "completed" | "cancelled";
  createdAt: string;
}

export async function apiFetch<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const res = await fetch(url, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}
