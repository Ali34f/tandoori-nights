"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Clock, Package, RotateCcw, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatGBP } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";
import { useCartStore } from "@/store/useCartStore";
import type { OrderRecord } from "@/types";

export default function OrdersPage() {
  const router = useRouter();
  const orders = useAppStore((s) => s.orders);
  const menuItems = useAppStore((s) => s.menuItems);
  const currentUser = useAppStore((s) => s.currentUser);
  const authHydrated = useAppStore((s) => s.authHydrated);
  const addItem = useCartStore((s) => s.addItem);

  const handleReorder = (order: OrderRecord) => {
    for (const line of order.items) {
      const dish = menuItems.find((m) => m.id === line.menuItemId);
      if (dish) {
        addItem(
          dish,
          line.quantity,
          line.selectedVariant,
          line.selectedAccompaniment,
          line.notes
        );
      }
    }
    router.push("/cart");
  };

  if (!authHydrated) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center text-[#C8C6D4]">
        Loading your orders...
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
        <h1 className="font-sans text-3xl font-bold text-white">
          Sign In to View Your Orders
        </h1>
        <Link href="/login">
          <Button>Sign In</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-sans text-3xl font-bold text-white">
            My Orders
          </h1>
          <p className="text-sm text-[#C8C6D4]">
            Order history for {currentUser.name} ({currentUser.email})
          </p>
        </div>
        <Link href="/menu">
          <Button>New Order</Button>
        </Link>
      </div>

      <div className="space-y-4">
        {orders.map((order) => (
          <Card key={order.id} className="border-[#3E3B59]">
            <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#F0A010]/45 bg-[#202038] text-[#F0A010]">
                  {order.orderType === "delivery" ? (
                    <Truck className="h-5 w-5" />
                  ) : (
                    <Package className="h-5 w-5" />
                  )}
                </div>
                <div>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <span className="font-mono text-[#F0A010]">{order.reference}</span>
                    <Badge
                      variant={order.status === "completed" ? "veg" : "default"}
                      className="text-[11px] uppercase"
                    >
                      {order.status.replace(/_/g, " ")}
                    </Badge>
                  </CardTitle>
                  <p className="text-xs text-[#C8C6D4] flex items-center gap-1.5 mt-0.5">
                    <Clock className="h-3.5 w-3.5" />
                    {format(new Date(order.createdAt), "d MMM yyyy, HH:mm")} •{" "}
                    {order.orderType === "delivery" ? "Delivery" : "Collection"}
                  </p>
                </div>
              </div>

              <div className="text-left sm:text-right">
                <p className="font-sans text-xl font-bold text-[#F0A010]">
                  {formatGBP(order.total)}
                </p>
                <p className="text-xs text-[#C8C6D4]">
                  {order.items.reduce((s, i) => s + i.quantity, 0)} items
                </p>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="rounded-lg border border-[#3E3B59]/80 bg-[#202038]/80 p-3 text-xs text-[#D4D2E0] space-y-1">
                {order.items.map((item) => (
                  <p key={item.cartItemId}>
                    <span className="font-semibold text-[#F7D7A8]">
                      {item.quantity}× {item.name}
                    </span>
                    {item.selectedVariant ? ` (${item.selectedVariant.name})` : ""}
                    {item.selectedAccompaniment
                      ? ` + ${item.selectedAccompaniment.name}`
                      : ""}
                  </p>
                ))}
              </div>

              <div className="flex flex-wrap gap-2">
                <Link href={`/track-order?ref=${encodeURIComponent(order.reference)}`}>
                  <Button size="sm" variant="outline">
                    Track Order
                  </Button>
                </Link>
                <Button
                  size="sm"
                  variant="secondary"
                  className="gap-1.5"
                  onClick={() => handleReorder(order)}
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reorder to Basket
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
