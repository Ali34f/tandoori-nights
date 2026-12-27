"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  AlertCircle,
  Banknote,
  Clock,
  CreditCard,
  Lock,
  ShieldCheck,
  Store,
  Truck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
  COLLECTION_SLOTS,
  DELIVERY_SLOTS,
  getServiceStatus,
  RESTAURANT_INFO,
} from "@/lib/restaurant";
import { formatGBP, cn } from "@/lib/utils";
import { getCartLineUnitPrice, useCartStore } from "@/store/useCartStore";
import { useAppStore } from "@/store/useAppStore";

const checkoutSchema = z.object({
  customerName: z.string().min(2, "Please enter your full name"),
  customerPhone: z.string().min(8, "Please enter a valid UK phone number"),
  customerEmail: z.string().email("Please enter a valid email address"),
  address: z.string().optional(),
  postcode: z.string().optional(),
  requestedSlot: z.string().min(1, "Select a time slot"),
  paymentMethod: z.enum(["card", "cash"]),
  kitchenNotes: z.string().optional(),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export default function CheckoutPage() {
  const router = useRouter();
  const {
    items,
    orderType,
    deliveryZone,
    postcode,
    setOrderType,
    setPostcode,
    setDeliveryZone,
    clearCart,
    getSummary,
  } = useCartStore();
  const currentUser = useAppStore((s) => s.currentUser);
  const placeOrder = useAppStore((s) => s.placeOrder);

  const [submitError, setSubmitError] = useState<string | null>(null);
  const summary = getSummary();
  const serviceStatus = getServiceStatus();
  const slots = orderType === "delivery" ? DELIVERY_SLOTS : COLLECTION_SLOTS;

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerName: currentUser?.name ?? "",
      customerPhone: currentUser?.phone ?? "",
      customerEmail: currentUser?.email ?? "",
      address: currentUser?.defaultAddress ?? "",
      postcode: postcode || currentUser?.defaultPostcode || "TQ3 2EU",
      requestedSlot: slots[0],
      paymentMethod: "card",
      kitchenNotes: "",
    },
  });

  useEffect(() => {
    setValue("requestedSlot", slots[0]);
  }, [orderType, slots, setValue]);

  const paymentMethod = watch("paymentMethod");

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center space-y-4">
        <h1 className="font-sans text-3xl font-bold text-white">
          Your Basket is Empty
        </h1>
        <p className="text-[#C8C6D4]">
          Add some dishes from the Tandoori Nights menu before checking out.
        </p>
        <Link href="/menu">
          <Button>Return to Menu</Button>
        </Link>
      </div>
    );
  }

  const onSubmit = (data: CheckoutFormValues) => {
    setSubmitError(null);
    if (orderType === "delivery") {
      if (!summary.deliveryEligible) {
        setSubmitError(
          summary.deliveryReason ?? "Minimum £15.00 required for delivery."
        );
        return;
      }
      if (!data.address || data.address.trim().length < 5) {
        setSubmitError("Please enter your full delivery street address.");
        return;
      }
      if (!data.postcode || data.postcode.trim().length < 5) {
        setSubmitError("Please enter a valid Paignton or Torquay postcode.");
        return;
      }
    }

    const order = placeOrder({
      customerName: data.customerName,
      customerPhone: data.customerPhone,
      customerEmail: data.customerEmail,
      orderType,
      deliveryZone: orderType === "delivery" ? deliveryZone : undefined,
      address: orderType === "delivery" ? data.address : undefined,
      postcode: orderType === "delivery" ? data.postcode : undefined,
      requestedSlot: data.requestedSlot,
      paymentMethod: data.paymentMethod,
      items,
      subtotal: summary.subtotal,
      deliveryFee: summary.deliveryFee,
      discount: summary.discount,
      total: summary.total,
      kitchenNotes: data.kitchenNotes,
    });

    clearCart();
    router.push(`/order-confirmation?ref=${encodeURIComponent(order.reference)}`);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 space-y-6">
      <div>
        <h1 className="font-sans text-3xl font-bold text-white">
          Checkout
        </h1>
        <p className="text-sm text-[#C8C6D4]">
          Frontend preview checkout — payments (Stripe) &amp; Supabase persistence connect in Phase 2.
        </p>
      </div>

      {!serviceStatus.isOpen && (
        <div className="flex items-start gap-3 rounded-xl border border-[#F0A010]/50 bg-[#292742] p-4 text-sm text-white">
          <Clock className="h-5 w-5 text-[#F0A010] shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">{serviceStatus.label}</p>
            <p className="text-xs text-[#D4D2E0] mt-0.5">
              {serviceStatus.sublabel}. Note: Tandoori Nights is closed every Wednesday.
            </p>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid gap-8 lg:grid-cols-12"
      >
        <div className="space-y-6 lg:col-span-7">
          {/* Delivery or Collection */}
          <Card className="border-[#3E3B59]">
            <CardHeader>
              <CardTitle className="text-lg">1. Fulfilment Method</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setOrderType("delivery")}
                  className={cn(
                    "flex items-center gap-3 rounded-xl border p-3.5 text-left transition-all",
                    orderType === "delivery"
                      ? "border-[#F0A010] bg-[#F0A010]/15 text-white"
                      : "border-[#3E3B59] bg-[#202038]/85 text-[#D4D2E0]"
                  )}
                >
                  <Truck className="h-5 w-5 text-[#F0A010] shrink-0" />
                  <div>
                    <p className="font-semibold text-sm">Delivery</p>
                    <p className="text-[11px] text-[#C8C6D4]">
                      £1 (3mi) / £3.50 Torquay • Last 10pm
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setOrderType("collection")}
                  className={cn(
                    "flex items-center gap-3 rounded-xl border p-3.5 text-left transition-all",
                    orderType === "collection"
                      ? "border-[#F0A010] bg-[#F0A010]/15 text-white"
                      : "border-[#3E3B59] bg-[#202038]/85 text-[#D4D2E0]"
                  )}
                >
                  <Store className="h-5 w-5 text-[#F0A010] shrink-0" />
                  <div>
                    <p className="font-semibold text-sm">Collection</p>
                    <p className="text-[11px] text-emerald-400">
                      286 Torquay Rd • 10% off £20+
                    </p>
                  </div>
                </button>
              </div>

              {orderType === "delivery" && (
                <div className="grid gap-4 sm:grid-cols-2 pt-2">
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor="address">Street Address</Label>
                    <Input
                      id="address"
                      placeholder="House number and street name"
                      {...register("address")}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="postcode">Postcode</Label>
                    <Input
                      id="postcode"
                      placeholder="TQ3 2EU"
                      {...register("postcode", {
                        onChange: (e) => setPostcode(e.target.value),
                      })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Delivery Zone</Label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setDeliveryZone("paignton_3mi")}
                        className={cn(
                          "rounded-md border px-2.5 py-2 text-xs font-medium",
                          deliveryZone === "paignton_3mi"
                            ? "border-[#F0A010] bg-[#F0A010]/20 text-[#F7D7A8]"
                            : "border-[#3E3B59] bg-[#202038] text-[#C8C6D4]"
                        )}
                      >
                        Paignton 3mi (£1)
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeliveryZone("torquay")}
                        className={cn(
                          "rounded-md border px-2.5 py-2 text-xs font-medium",
                          deliveryZone === "torquay"
                            ? "border-[#F0A010] bg-[#F0A010]/20 text-[#F7D7A8]"
                            : "border-[#3E3B59] bg-[#202038] text-[#C8C6D4]"
                        )}
                      >
                        Torquay (£3.50)
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Customer Details */}
          <Card className="border-[#3E3B59]">
            <CardHeader>
              <CardTitle className="text-lg">2. Contact &amp; Time Slot</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="customerName">Full Name</Label>
                <Input id="customerName" {...register("customerName")} />
                {errors.customerName && (
                  <p className="text-xs text-red-400">{errors.customerName.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="customerPhone">Mobile / Telephone</Label>
                <Input id="customerPhone" {...register("customerPhone")} />
                {errors.customerPhone && (
                  <p className="text-xs text-red-400">{errors.customerPhone.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="customerEmail">Email Address</Label>
                <Input id="customerEmail" type="email" {...register("customerEmail")} />
                {errors.customerEmail && (
                  <p className="text-xs text-red-400">{errors.customerEmail.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="requestedSlot">
                  Requested {orderType === "delivery" ? "Delivery" : "Collection"} Time
                </Label>
                <select
                  id="requestedSlot"
                  {...register("requestedSlot")}
                  className="flex h-10 w-full rounded-md border border-[#3E3B59] bg-[#202038]/85 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-500/60"
                >
                  {slots.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="kitchenNotes">Allergy / Delivery Instructions</Label>
                <Textarea
                  id="kitchenNotes"
                  placeholder="Doorbell instructions, allergies, or spice adjustments..."
                  {...register("kitchenNotes")}
                />
              </div>
            </CardContent>
          </Card>

          {/* Payment Method */}
          <Card className="border-[#3E3B59]">
            <CardHeader>
              <CardTitle className="text-lg">3. Payment Method</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setValue("paymentMethod", "card")}
                  className={cn(
                    "flex items-center gap-3 rounded-xl border p-3.5 text-left",
                    paymentMethod === "card"
                      ? "border-[#F0A010] bg-[#F0A010]/15 text-white"
                      : "border-[#3E3B59] bg-[#202038] text-[#D4D2E0]"
                  )}
                >
                  <CreditCard className="h-5 w-5 text-[#F0A010]" />
                  <div>
                    <p className="text-sm font-semibold">Pay by Card</p>
                    <p className="text-[11px] text-[#C8C6D4]">
                      Visa / Mastercard / Apple Pay (UI Mock)
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setValue("paymentMethod", "cash")}
                  className={cn(
                    "flex items-center gap-3 rounded-xl border p-3.5 text-left",
                    paymentMethod === "cash"
                      ? "border-[#F0A010] bg-[#F0A010]/15 text-white"
                      : "border-[#3E3B59] bg-[#202038] text-[#D4D2E0]"
                  )}
                >
                  <Banknote className="h-5 w-5 text-emerald-400" />
                  <div>
                    <p className="text-sm font-semibold">
                      Cash on {orderType === "delivery" ? "Delivery" : "Collection"}
                    </p>
                    <p className="text-[11px] text-[#C8C6D4]">Pay directly at handover</p>
                  </div>
                </button>
              </div>

              {paymentMethod === "card" && (
                <div className="rounded-xl border border-[#3E3B59] bg-[#202038]/85 p-4 text-xs text-[#C8C6D4] flex items-center gap-2.5">
                  <Lock className="h-4 w-4 text-[#F0A010] shrink-0" />
                  <span>
                    Demo mode: Clicking &ldquo;Place Order&rdquo; creates a live order on the
                    Kitchen Board without charging a real card.
                  </span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Order Summary Sidebar */}
        <div className="lg:col-span-5">
          <Card className="sticky top-24 border-[#F0A010]/45">
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
                {items.map((item) => (
                  <div
                    key={item.cartItemId}
                    className="flex items-start justify-between gap-2 text-sm"
                  >
                    <div>
                      <p className="font-medium text-white">
                        {item.quantity}× {item.name}
                      </p>
                      {(item.selectedVariant || item.selectedAccompaniment) && (
                        <p className="text-xs text-[#C8C6D4]">
                          {[
                            item.selectedVariant?.name,
                            item.selectedAccompaniment
                              ? `${item.selectedAccompaniment.name} (${
                                  item.selectedAccompaniment.type === "free"
                                    ? "FREE"
                                    : "+£1.95"
                                })`
                              : null,
                          ]
                            .filter(Boolean)
                            .join(" • ")}
                        </p>
                      )}
                    </div>
                    <span className="font-medium text-[#F0A010] shrink-0">
                      {formatGBP(getCartLineUnitPrice(item) * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <Separator />

              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-[#D4D2E0]">
                  <span>Subtotal</span>
                  <span>{formatGBP(summary.subtotal)}</span>
                </div>
                {summary.discount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Discount</span>
                    <span>-{formatGBP(summary.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#D4D2E0]">
                  <span>
                    {orderType === "delivery" ? "Delivery Fee" : "Collection"}
                  </span>
                  <span>
                    {orderType === "delivery"
                      ? formatGBP(summary.deliveryFee)
                      : "FREE"}
                  </span>
                </div>
                <Separator />
                <div className="flex justify-between text-xl font-bold text-[#F0A010]">
                  <span>Total to Pay</span>
                  <span>{formatGBP(summary.total)}</span>
                </div>
              </div>

              {(submitError || !summary.deliveryEligible) && (
                <div className="flex items-start gap-2 rounded-lg border border-red-500/40 bg-red-950/40 p-3 text-xs text-red-200">
                  <AlertCircle className="h-4 w-4 shrink-0 text-red-400 mt-0.5" />
                  <span>{submitError || summary.deliveryReason}</span>
                </div>
              )}

              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={isSubmitting || !summary.deliveryEligible}
              >
                <ShieldCheck className="h-4 w-4" />
                Place Order • {formatGBP(summary.total)}
              </Button>

              <p className="text-center text-[11px] text-[#A2A0B8]">
                Questions? Call {RESTAURANT_INFO.phone} • {RESTAURANT_INFO.address}
              </p>
            </CardContent>
          </Card>
        </div>
      </form>
    </div>
  );
}
