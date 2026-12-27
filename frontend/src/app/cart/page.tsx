"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Clock,
  Minus,
  Plus,
  ShoppingBag,
  Store,
  Tag,
  Trash2,
  Truck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { formatGBP, cn } from "@/lib/utils";
import { RESTAURANT_INFO } from "@/lib/restaurant";
import { getCartLineUnitPrice, useCartStore } from "@/store/useCartStore";

export default function CartPage() {
  const {
    items,
    orderType,
    deliveryZone,
    postcode,
    promoCode,
    updateQuantity,
    removeItem,
    clearCart,
    setOrderType,
    setDeliveryZone,
    setPostcode,
    setPromoCode,
    getSummary,
  } = useCartStore();

  const [promoInput, setPromoInput] = useState(promoCode);
  const summary = getSummary();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center space-y-5">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#F0A010]/45 bg-[#292742] text-[#F0A010]">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h1 className="font-sans text-3xl font-bold text-white">
          Your Basket is Empty
        </h1>
        <p className="text-[#C8C6D4] max-w-md mx-auto">
          Browse our clay-oven specialities, balti dishes, or our £15.95 Set Meal — every main
          includes free boiled/pilau rice or plain naan.
        </p>
        <div className="flex justify-center gap-3">
          <Link href="/menu">
            <Button size="lg">Browse Menu</Button>
          </Link>
          <Link href="/offers">
            <Button size="lg" variant="outline">
              £15.95 Set Meal
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-sans text-3xl font-bold text-white">
            Your Order Basket
          </h1>
          <p className="text-sm text-[#C8C6D4]">
            Review dishes, free rice/naan selections, and delivery rules before checkout.
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={clearCart} className="text-red-400">
          <Trash2 className="h-4 w-4" /> Clear Basket
        </Button>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Line Items */}
        <div className="space-y-4 lg:col-span-7">
          {items.map((item) => {
            const unitPrice = getCartLineUnitPrice(item);
            return (
              <Card key={item.cartItemId} className="border-[#3E3B59]">
                <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <h3 className="font-sans text-lg font-semibold text-white">
                        {item.name}
                      </h3>
                      <Badge variant="outline" className="text-[11px]">
                        {item.category}
                      </Badge>
                    </div>

                    {item.selectedVariant && (
                      <p className="text-xs text-[#D4D2E0]">
                        Variant:{" "}
                        <span className="text-[#F0A010] font-medium">
                          {item.selectedVariant.name}
                        </span>
                      </p>
                    )}

                    {item.selectedAccompaniment && (
                      <p className="text-xs text-[#D4D2E0]">
                        Accompaniment:{" "}
                        <span
                          className={
                            item.selectedAccompaniment.type === "free"
                              ? "text-emerald-400 font-medium"
                              : "text-[#F0A010] font-medium"
                          }
                        >
                          {item.selectedAccompaniment.name} (
                          {item.selectedAccompaniment.type === "free"
                            ? "FREE"
                            : "+£1.95"}
                          )
                        </span>
                      </p>
                    )}

                    {item.notes && (
                      <p className="text-xs italic text-[#C8C6D4]">
                        Note: &ldquo;{item.notes}&rdquo;
                      </p>
                    )}

                    <p className="text-xs text-[#C8C6D4]">
                      Unit price: {formatGBP(unitPrice)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4">
                    <div className="flex items-center gap-1.5 rounded-lg border border-[#3E3B59] bg-[#202038] p-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-7 w-7"
                        onClick={() =>
                          updateQuantity(item.cartItemId, item.quantity - 1)
                        }
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </Button>
                      <span className="w-6 text-center text-sm font-semibold">
                        {item.quantity}
                      </span>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-7 w-7"
                        onClick={() =>
                          updateQuantity(item.cartItemId, item.quantity + 1)
                        }
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </Button>
                    </div>

                    <div className="text-right min-w-[72px]">
                      <p className="font-sans text-lg font-bold text-[#F0A010]">
                        {formatGBP(unitPrice * item.quantity)}
                      </p>
                    </div>

                    <Button
                      size="icon"
                      variant="ghost"
                      className="text-[#A2A0B8] hover:text-red-400"
                      onClick={() => removeItem(item.cartItemId)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}

          <Link href="/menu" className="inline-block">
            <Button variant="outline">+ Add More Dishes</Button>
          </Link>
        </div>

        {/* Order Mode & Totals */}
        <div className="lg:col-span-5 space-y-5">
          <Card className="border-[#F0A010]/45">
            <CardHeader>
              <CardTitle>Order Method &amp; Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              {/* Delivery vs Collection */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setOrderType("delivery")}
                  className={cn(
                    "flex flex-col items-center gap-1 rounded-xl border p-3 text-sm transition-all",
                    orderType === "delivery"
                      ? "border-[#F0A010] bg-[#F0A010]/15 text-white"
                      : "border-[#3E3B59] bg-[#202038]/80 text-[#C8C6D4]"
                  )}
                >
                  <Truck className="h-5 w-5 text-[#F0A010]" />
                  <span className="font-semibold">Delivery</span>
                  <span className="text-[11px]">Min £15 • Last 10pm</span>
                </button>
                <button
                  type="button"
                  onClick={() => setOrderType("collection")}
                  className={cn(
                    "flex flex-col items-center gap-1 rounded-xl border p-3 text-sm transition-all",
                    orderType === "collection"
                      ? "border-[#F0A010] bg-[#F0A010]/15 text-white"
                      : "border-[#3E3B59] bg-[#202038]/80 text-[#C8C6D4]"
                  )}
                >
                  <Store className="h-5 w-5 text-[#F0A010]" />
                  <span className="font-semibold">Collection</span>
                  <span className="text-[11px] text-emerald-400">
                    10% Off £20+ (excl. Sets)
                  </span>
                </button>
              </div>

              {/* Delivery Zone & Postcode */}
              {orderType === "delivery" && (
                <div className="space-y-3 rounded-xl border border-[#3E3B59] bg-[#202038]/80 p-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="cart-postcode">Delivery Postcode</Label>
                    <Input
                      id="cart-postcode"
                      placeholder="e.g. TQ3 2EU or TQ1 2AA"
                      value={postcode}
                      onChange={(e) => setPostcode(e.target.value)}
                    />
                    <p className="text-[11px] text-[#C8C6D4]">
                      TQ3/TQ4 detects Paignton (£1); TQ1/TQ2 detects Torquay (£3.50).
                    </p>
                  </div>

                  <div className="grid gap-2">
                    {(["paignton_3mi", "torquay"] as const).map((zone) => (
                      <button
                        key={zone}
                        type="button"
                        onClick={() => setDeliveryZone(zone)}
                        className={cn(
                          "flex items-center justify-between rounded-lg border px-3 py-2 text-xs text-left",
                          deliveryZone === zone
                            ? "border-[#F0A010] bg-[#F0A010]/15 text-white"
                            : "border-[#3E3B59] bg-[#292742] text-[#D4D2E0]"
                        )}
                      >
                        <span>{RESTAURANT_INFO.deliveryFees[zone].label}</span>
                        <span className="font-bold text-[#F0A010]">
                          {formatGBP(RESTAURANT_INFO.deliveryFees[zone].fee)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Promo Code */}
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="absolute left-3 top-3 h-4 w-4 text-[#A2A0B8]" />
                  <Input
                    placeholder="Promo code (try PRESTON10)"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    className="pl-9 uppercase"
                  />
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setPromoCode(promoInput)}
                >
                  Apply
                </Button>
              </div>

              {!summary.deliveryEligible && summary.deliveryReason && (
                <div className="flex items-start gap-2 rounded-lg border border-red-500/40 bg-red-950/40 p-3 text-xs text-red-200">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-red-400 mt-0.5" />
                  <span>{summary.deliveryReason}</span>
                </div>
              )}

              <Separator />

              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-[#D4D2E0]">
                  <span>Items Subtotal</span>
                  <span>{formatGBP(summary.subtotal)}</span>
                </div>
                {summary.discount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>{summary.discountLabel}</span>
                    <span>-{formatGBP(summary.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#D4D2E0]">
                  <span>
                    {orderType === "delivery"
                      ? `Delivery (${
                          deliveryZone === "paignton_3mi" ? "Paignton 3mi" : "Torquay"
                        })`
                      : "Collection"}
                  </span>
                  <span>
                    {orderType === "delivery"
                      ? formatGBP(summary.deliveryFee)
                      : "FREE"}
                  </span>
                </div>
                <Separator />
                <div className="flex justify-between text-lg font-bold text-[#F0A010]">
                  <span>Total</span>
                  <span>{formatGBP(summary.total)}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-[#C8C6D4]">
                <Clock className="h-4 w-4 text-[#F0A010] shrink-0" />
                <span>
                  Closed Wednesdays • Last delivery 10:00pm • Collection until 10:30pm
                </span>
              </div>

              <Link
                href={summary.deliveryEligible ? "/checkout" : "#"}
                className={!summary.deliveryEligible ? "pointer-events-none" : ""}
              >
                <Button
                  size="lg"
                  className="w-full gap-2"
                  disabled={!summary.deliveryEligible}
                >
                  Proceed to Checkout
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
