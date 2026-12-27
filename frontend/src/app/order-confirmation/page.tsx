"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  Receipt,
  Truck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { RESTAURANT_INFO } from "@/lib/restaurant";
import { formatGBP } from "@/lib/utils";
import { getCartLineUnitPrice } from "@/store/useCartStore";
import { useAppStore } from "@/store/useAppStore";

function OrderConfirmationContent() {
  const searchParams = useSearchParams();
  const orders = useAppStore((s) => s.orders);
  const lastPlacedOrderRef = useAppStore((s) => s.lastPlacedOrderRef);

  const refParam = searchParams.get("ref") ?? lastPlacedOrderRef;
  const order = orders.find((o) => o.reference === refParam) ?? orders[0];

  if (!order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center space-y-4">
        <h1 className="font-sans text-3xl font-bold text-white">
          No Recent Order Found
        </h1>
        <Link href="/menu">
          <Button>Browse Menu</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 space-y-6">
      <div className="text-center space-y-3">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-emerald-500/40 bg-emerald-500/15 text-emerald-400">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <Badge variant="default">Order Confirmed</Badge>
        <h1 className="font-sans text-4xl font-bold text-white">
          Thank You, {order.customerName.split(" ")[0]}!
        </h1>
        <p className="text-[#D4D2E0]">
          Your order <span className="font-mono font-bold text-[#F0A010]">{order.reference}</span>{" "}
          has been sent straight to our Preston kitchen.
        </p>
      </div>

      <Card className="border-[#F0A010]/45">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Receipt className="h-5 w-5 text-[#F0A010]" />
            Order Receipt
          </CardTitle>
          <span className="font-mono text-sm font-semibold text-[#F0A010]">
            {order.reference}
          </span>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 rounded-xl border border-[#3E3B59] bg-[#202038]/85 p-4 text-sm sm:grid-cols-2">
            <div className="space-y-1">
              <p className="text-xs text-[#C8C6D4] uppercase tracking-wider">
                {order.orderType === "delivery" ? "Delivery To" : "Collection From"}
              </p>
              <p className="font-medium text-white flex items-start gap-1.5">
                {order.orderType === "delivery" ? (
                  <Truck className="h-4 w-4 text-[#F0A010] shrink-0 mt-0.5" />
                ) : (
                  <MapPin className="h-4 w-4 text-[#F0A010] shrink-0 mt-0.5" />
                )}
                <span>
                  {order.orderType === "delivery"
                    ? `${order.address}, ${order.postcode}`
                    : RESTAURANT_INFO.address}
                </span>
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-[#C8C6D4] uppercase tracking-wider">
                Estimated Time
              </p>
              <p className="font-medium text-[#F0A010] flex items-center gap-1.5">
                <Clock className="h-4 w-4" />
                {order.requestedSlot} (~{order.estimatedMinutes} mins)
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            {order.items.map((item) => (
              <div
                key={item.cartItemId}
                className="flex items-start justify-between text-sm"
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
                <span className="text-[#E4E2F0]">
                  {formatGBP(getCartLineUnitPrice(item) * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <Separator />

          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between text-[#C8C6D4]">
              <span>Subtotal</span>
              <span>{formatGBP(order.subtotal)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-emerald-400">
                <span>Discount</span>
                <span>-{formatGBP(order.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#C8C6D4]">
              <span>Delivery</span>
              <span>{order.deliveryFee > 0 ? formatGBP(order.deliveryFee) : "FREE"}</span>
            </div>
            <div className="flex justify-between text-lg font-bold text-[#F0A010] pt-1">
              <span>Total ({order.paymentMethod.toUpperCase()})</span>
              <span>{formatGBP(order.total)}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link href={`/track-order?ref=${encodeURIComponent(order.reference)}`} className="flex-1">
              <Button className="w-full" size="lg">
                Track Live Order Status
              </Button>
            </Link>
            <Link href="/menu">
              <Button variant="outline" size="lg">
                Back to Menu
              </Button>
            </Link>
          </div>

          <p className="text-center text-xs text-[#C8C6D4] pt-1 flex items-center justify-center gap-1.5">
            <Phone className="h-3.5 w-3.5 text-[#F0A010]" />
            Need to amend your order? Call {RESTAURANT_INFO.phone}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export default function OrderConfirmationPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-4 py-16 text-center text-[#C8C6D4]">
          Loading confirmation...
        </div>
      }
    >
      <OrderConfirmationContent />
    </Suspense>
  );
}
