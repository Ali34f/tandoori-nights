"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { INITIAL_MENU_ITEMS } from "@/data/menu";
import {
  INITIAL_BOOKINGS,
  INITIAL_ORDERS,
  INITIAL_REVIEWS,
} from "@/data/mockData";
import type {
  CustomerReview,
  MenuItem,
  OrderRecord,
  TableBooking,
  UserAccount,
} from "@/types";

interface AuthResult {
  ok: boolean;
  error?: string;
}

interface RegisterPayload {
  name: string;
  email: string;
  phone: string;
  postcode: string;
  defaultAddress?: string;
  password: string;
}

interface AppState {
  currentUser: UserAccount | null;
  authHydrated: boolean;
  menuItems: MenuItem[];
  orders: OrderRecord[];
  lastPlacedOrderRef: string | null;
  bookings: TableBooking[];
  lastBookingRef: string | null;
  reviews: CustomerReview[];

  hydrateSession: () => Promise<void>;
  login: (email: string, password: string) => Promise<AuthResult>;
  registerAccount: (payload: RegisterPayload) => Promise<AuthResult>;
  logout: () => Promise<void>;
  saveProfile: (
    patch: Partial<
      Pick<
        UserAccount,
        "name" | "phone" | "defaultAddress" | "defaultPostcode" | "dietaryPreferences"
      >
    >
  ) => Promise<AuthResult>;

  placeOrder: (
    order: Omit<
      OrderRecord,
      "id" | "reference" | "createdAt" | "status" | "estimatedMinutes"
    >
  ) => OrderRecord;

  createBooking: (
    booking: Omit<TableBooking, "id" | "reference" | "status" | "createdAt">
  ) => TableBooking;

  submitReview: (
    review: Omit<CustomerReview, "id" | "createdAt" | "status">
  ) => CustomerReview;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      authHydrated: false,
      menuItems: INITIAL_MENU_ITEMS,
      orders: INITIAL_ORDERS,
      lastPlacedOrderRef: INITIAL_ORDERS[0]?.reference ?? null,
      bookings: INITIAL_BOOKINGS,
      lastBookingRef: INITIAL_BOOKINGS[0]?.reference ?? null,
      reviews: INITIAL_REVIEWS,

      hydrateSession: async () => {
        if (get().authHydrated) return;
        try {
          const res = await fetch("/api/auth/me", {
            method: "GET",
            credentials: "include",
            cache: "no-store",
          });
          if (res.ok) {
            const data = (await res.json()) as { user: UserAccount };
            set({ currentUser: data.user, authHydrated: true });
          } else {
            set({ currentUser: null, authHydrated: true });
          }
        } catch {
          set({ currentUser: null, authHydrated: true });
        }
      },

      login: async (email, password) => {
        try {
          const res = await fetch("/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ email, password }),
          });
          const data = (await res.json()) as {
            user?: UserAccount;
            error?: string;
          };
          if (!res.ok || !data.user) {
            return { ok: false, error: data.error || "Sign in failed" };
          }
          set({ currentUser: data.user, authHydrated: true });
          return { ok: true };
        } catch {
          return { ok: false, error: "Network error while signing in" };
        }
      },

      registerAccount: async (payload) => {
        try {
          const res = await fetch("/api/auth/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify(payload),
          });
          const data = (await res.json()) as {
            user?: UserAccount;
            error?: string;
          };
          if (!res.ok || !data.user) {
            return { ok: false, error: data.error || "Registration failed" };
          }
          set({ currentUser: data.user, authHydrated: true });
          return { ok: true };
        } catch {
          return { ok: false, error: "Network error while creating account" };
        }
      },

      logout: async () => {
        try {
          await fetch("/api/auth/logout", {
            method: "POST",
            credentials: "include",
          });
        } finally {
          set({ currentUser: null, authHydrated: true });
        }
      },

      saveProfile: async (patch) => {
        try {
          const res = await fetch("/api/auth/profile", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify(patch),
          });
          const data = (await res.json()) as {
            user?: UserAccount;
            error?: string;
          };
          if (!res.ok || !data.user) {
            return { ok: false, error: data.error || "Update failed" };
          }
          set({ currentUser: data.user });
          return { ok: true };
        } catch {
          return { ok: false, error: "Network error updating profile" };
        }
      },

      placeOrder: (orderInput) => {
        const refNum = Math.floor(4822 + Math.random() * 5000);
        const newOrder: OrderRecord = {
          ...orderInput,
          id: `ord-${Date.now()}`,
          reference: `TN-${refNum}`,
          createdAt: new Date().toISOString(),
          status: "received",
          estimatedMinutes: orderInput.orderType === "delivery" ? 40 : 22,
        };
        set((state) => ({
          orders: [newOrder, ...state.orders],
          lastPlacedOrderRef: newOrder.reference,
        }));
        return newOrder;
      },

      createBooking: (bookingInput) => {
        const refNum = Math.floor(910 + Math.random() * 900);
        const newBooking: TableBooking = {
          ...bookingInput,
          id: `bk-${Date.now()}`,
          reference: `TN-TBL-${refNum}`,
          status: "confirmed",
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          bookings: [newBooking, ...state.bookings],
          lastBookingRef: newBooking.reference,
        }));
        return newBooking;
      },

      submitReview: (reviewInput) => {
        const newReview: CustomerReview = {
          ...reviewInput,
          id: `rev-${Date.now()}`,
          createdAt: new Date().toISOString(),
          status: "published",
        };
        set((state) => ({
          reviews: [newReview, ...state.reviews],
        }));
        return newReview;
      },
    }),
    {
      name: "tandoori-nights-app-v3",
      partialize: (state) => ({
        orders: state.orders,
        lastPlacedOrderRef: state.lastPlacedOrderRef,
        bookings: state.bookings,
        lastBookingRef: state.lastBookingRef,
        reviews: state.reviews,
      }),
    }
  )
);
