"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  calculateDeliveryFee,
  inferZoneFromPostcode,
  RESTAURANT_INFO,
} from "@/lib/restaurant";
import type {
  AccompanimentOption,
  CartItem,
  DeliveryZone,
  DishVariant,
  MenuItem,
  OrderType,
} from "@/types";

export interface CartSummary {
  itemCount: number;
  subtotal: number;
  discount: number;
  discountLabel: string | null;
  deliveryFee: number;
  deliveryEligible: boolean;
  deliveryReason?: string;
  total: number;
}

interface CartState {
  items: CartItem[];
  orderType: OrderType;
  deliveryZone: DeliveryZone;
  postcode: string;
  promoCode: string;
  addItem: (
    item: MenuItem,
    quantity?: number,
    variant?: DishVariant,
    accompaniment?: AccompanimentOption,
    notes?: string
  ) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  removeItem: (cartItemId: string) => void;
  clearCart: () => void;
  setOrderType: (orderType: OrderType) => void;
  setDeliveryZone: (zone: DeliveryZone) => void;
  setPostcode: (postcode: string) => void;
  setPromoCode: (code: string) => void;
  getSummary: () => CartSummary;
}

export function getCartLineUnitPrice(item: CartItem): number {
  const variantDelta = item.selectedVariant?.priceDelta ?? 0;
  const accompPrice = item.selectedAccompaniment?.price ?? 0;
  return Number((item.unitBasePrice + variantDelta + accompPrice).toFixed(2));
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      orderType: "delivery",
      deliveryZone: "paignton_3mi",
      postcode: "TQ3 2EU",
      promoCode: "",

      addItem: (menuItem, quantity = 1, variant, accompaniment, notes) => {
        const variantId = variant?.id ?? "default";
        const accompId = accompaniment?.id ?? "none";
        const cleanNotes = notes?.trim() ?? "";
        const cartItemId = `${menuItem.id}__${variantId}__${accompId}__${cleanNotes}`;

        set((state) => {
          const existing = state.items.find((i) => i.cartItemId === cartItemId);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.cartItemId === cartItemId
                  ? { ...i, quantity: i.quantity + quantity }
                  : i
              ),
            };
          }
          const newItem: CartItem = {
            cartItemId,
            menuItemId: menuItem.id,
            name: menuItem.name,
            category: menuItem.category,
            unitBasePrice: menuItem.basePrice,
            quantity,
            selectedVariant: variant,
            selectedAccompaniment: accompaniment,
            notes: cleanNotes || undefined,
          };
          return { items: [...state.items, newItem] };
        });
      },

      updateQuantity: (cartItemId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(cartItemId);
          return;
        }
        set((state) => ({
          items: state.items.map((i) =>
            i.cartItemId === cartItemId ? { ...i, quantity } : i
          ),
        }));
      },

      removeItem: (cartItemId) => {
        set((state) => ({
          items: state.items.filter((i) => i.cartItemId !== cartItemId),
        }));
      },

      clearCart: () => set({ items: [], promoCode: "" }),

      setOrderType: (orderType) => set({ orderType }),

      setDeliveryZone: (deliveryZone) => set({ deliveryZone }),

      setPostcode: (postcode) => {
        const inferred = inferZoneFromPostcode(postcode);
        set((state) => ({
          postcode,
          deliveryZone: inferred ?? state.deliveryZone,
        }));
      },

      setPromoCode: (promoCode) => set({ promoCode: promoCode.toUpperCase().trim() }),

      getSummary: () => {
        const { items, orderType, deliveryZone, promoCode } = get();
        const itemCount = items.reduce((acc, i) => acc + i.quantity, 0);
        const subtotal = Number(
          items
            .reduce((acc, i) => acc + getCartLineUnitPrice(i) * i.quantity, 0)
            .toFixed(2)
        );

        const nonSetMealSubtotal = items
          .filter((i) => i.category !== "Set Meals")
          .reduce((acc, i) => acc + getCartLineUnitPrice(i) * i.quantity, 0);

        let discount = 0;
        let discountLabel: string | null = null;

        if (
          orderType === "collection" &&
          nonSetMealSubtotal >= RESTAURANT_INFO.collectionDiscountThreshold
        ) {
          discount = Number(
            (nonSetMealSubtotal * RESTAURANT_INFO.collectionDiscountRate).toFixed(2)
          );
          discountLabel = "10% Collection Discount (orders £20+ excl. Set Meals)";
        } else if (promoCode === "PRESTON10" && nonSetMealSubtotal >= 15) {
          discount = Number((nonSetMealSubtotal * 0.1).toFixed(2));
          discountLabel = "PRESTON10 (10% off excl. Set Meals)";
        }

        const delivery = calculateDeliveryFee(orderType, deliveryZone, subtotal);
        const total = Math.max(
          0,
          Number((subtotal - discount + (orderType === "delivery" ? delivery.fee : 0)).toFixed(2))
        );

        return {
          itemCount,
          subtotal,
          discount,
          discountLabel,
          deliveryFee: orderType === "delivery" ? delivery.fee : 0,
          deliveryEligible: delivery.eligible,
          deliveryReason: delivery.reason,
          total,
        };
      },
    }),
    {
      name: "tandoori-nights-cart-v1",
    }
  )
);
