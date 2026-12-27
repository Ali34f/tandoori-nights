"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  ChefHat,
  Clock,
  Flame,
  PackageCheck,
  Phone,
  Search,
  Truck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { RESTAURANT_INFO } from "@/lib/restaurant";
import { formatGBP, cn } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";
import type { OrderStatus } from "@/types";

const STAGES: {
  key: OrderStatus;
  label: string;
  desc: string;
  icon: React.ReactNode;
}[] = [
  {
    key: "received",
    label: "Order Received",
    desc: "Confirmed by Tandoori Nights Preston",
    icon: <Clock className="h-5 w-5" />,
  },
  {
    key: "preparing",
    label: "Preparing Spices",
    desc: "Fresh ingredients & marinades prepped",
    icon: <ChefHat className="h-5 w-5" />,
  },
  {
    key: "cooking",
    label: "In the Tandoor / Karahi",
    desc: "Charcoal-roasting & simmering to order",
    icon: <Flame className="h-5 w-5" />,
  },
  {
    key: "out_for_delivery",
    label: "Out for Delivery / Ready",
    desc: "On the road or ready at 286 Torquay Rd",
    icon: <Truck className="h-5 w-5" />,
  },
  {
    key: "completed",
    label: "Completed",
    desc: "Delivered or collected — enjoy your meal!",
    icon: <PackageCheck className="h-5 w-5" />,
  },
];

function getStageIndex(status: OrderStatus): number {
  if (status === "ready") return 3;
  const idx = STAGES.findIndex((s) => s.key === status);
  return idx >= 0 ? idx : 0;
}

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const orders = useAppStore((s) => s.orders);
  const lastPlacedOrderRef = useAppStore((s) => s.lastPlacedOrderRef);

  const initialRef =
    searchParams.get("ref") ?? lastPlacedOrderRef ?? orders[0]?.reference ?? "";
  const [lookupRef, setLookupRef] = useState(initialRef);
  const [activeRef, setActiveRef] = useState(initialRef);

  const order = orders.find(
    (o) => o.reference.toLowerCase() === activeRef.trim().toLowerCase()
  );

  const activeStageIndex = order ? getStageIndex(order.status) : 0;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:py-12 space-y-6 sm:space-y-8">
      <div className="space-y-2 text-center">
        <Badge variant="default">Order Tracker</Badge>
        <h1 className="font-sans text-3xl sm:text-4xl font-bold text-white">
          Track Your Order
        </h1>
        <p className="text-sm text-[#C8C6D4]">
          Enter your order reference (e.g.{" "}
          <span className="font-mono text-[#F0A010]">TN-4821</span>) to view
          preparation status.
        </p>
      </div>

      {/* Lookup Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setActiveRef(lookupRef);
        }}
        className="flex gap-2 max-w-md mx-auto"
      >
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-[#A2A0B8]" />
          <Input
            value={lookupRef}
            onChange={(e) => setLookupRef(e.target.value)}
            placeholder="Order ref e.g. TN-4821"
            className="pl-9 font-mono uppercase"
          />
        </div>
        <Button type="submit">Track</Button>
      </form>

      {/* Quick switch chips for recent orders */}
      <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
        <span className="text-[#C8C6D4]">Recent:</span>
        {orders.slice(0, 4).map((o) => (
          <button
            key={o.id}
            type="button"
            onClick={() => {
              setLookupRef(o.reference);
              setActiveRef(o.reference);
            }}
            className={cn(
              "rounded-full border px-3 py-1 font-mono transition-colors",
              order?.id === o.id
                ? "border-[#F0A010] bg-[#F0A010]/20 text-[#F7D7A8]"
                : "border-[#3E3B59] bg-[#292742] text-[#C8C6D4] hover:text-[#E4E2F0]"
            )}
          >
            {o.reference}
          </button>
        ))}
      </div>

      {!order ? (
        <Card className="p-8 sm:p-10 text-center space-y-3">
          <p className="text-[#D4D2E0]">
            No order found matching{" "}
            <span className="font-mono text-[#F0A010]">{activeRef}</span>.
          </p>
          <p className="text-xs text-[#A2A0B8]">
            Need help? Call us on {RESTAURANT_INFO.phone}.
          </p>
        </Card>
      ) : (
        <Card className="border-[#F0A010]/45">
          <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <p className="font-mono text-xs text-[#F0A010]">
                {order.reference}
              </p>
              <CardTitle className="text-xl sm:text-2xl mt-1">
                {order.orderType === "delivery"
                  ? "Delivery Order"
                  : "Collection Order"}{" "}
                • {order.customerName}
              </CardTitle>
            </div>
            <div className="text-left sm:text-right">
              <Badge variant={order.status === "completed" ? "veg" : "default"}>
                {order.status.replace(/_/g, " ").toUpperCase()}
              </Badge>
              {order.estimatedMinutes > 0 && (
                <p className="text-xs text-[#C8C6D4] mt-1">
                  Est. {order.estimatedMinutes} mins • Slot:{" "}
                  {order.requestedSlot}
                </p>
              )}
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Stepper */}
            <div className="space-y-3">
              {STAGES.map((stage, idx) => {
                const done =
                  idx < activeStageIndex || order.status === "completed";
                const current =
                  idx === activeStageIndex && order.status !== "completed";
                return (
                  <div
                    key={stage.key}
                    className={cn(
                      "flex items-center gap-3 sm:gap-4 rounded-xl border p-3 sm:p-3.5 transition-all",
                      current
                        ? "border-[#F0A010] bg-[#F0A010]/15"
                        : done
                          ? "border-emerald-500/30 bg-emerald-950/20"
                          : "border-[#3E3B59]/80 bg-[#202038]/60 opacity-50"
                    )}
                  >
                    <div
                      className={cn(
                        "flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full",
                        current
                          ? "bg-[#F0A010] text-[#19182B] animate-pulse"
                          : done
                            ? "bg-emerald-500/20 text-emerald-400"
                            : "bg-[#292742] text-[#A2A0B8]"
                      )}
                    >
                      {done ? <CheckCircle2 className="h-5 w-5" /> : stage.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-white">
                        {stage.label}
                      </p>
                      <p className="text-xs text-[#C8C6D4]">{stage.desc}</p>
                    </div>
                    {current && (
                      <Badge
                        variant="crimson"
                        className="text-[10px] shrink-0"
                      >
                        Active
                      </Badge>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[#3E3B59] bg-[#202038]/85 p-4 text-sm">
              <div>
                <p className="text-sm font-medium text-white">
                  {order.items.length} item(s) • Total {formatGBP(order.total)}
                </p>
                <p className="text-xs text-[#C8C6D4] mt-0.5">
                  Questions about your order? Give our Preston kitchen a call.
                </p>
              </div>
              <a href={RESTAURANT_INFO.phoneHref} className="w-full sm:w-auto">
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5 w-full sm:w-auto"
                >
                  <Phone className="h-3.5 w-3.5" /> {RESTAURANT_INFO.phone}
                </Button>
              </a>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-16 text-center text-[#C8C6D4]">
          Loading tracker...
        </div>
      }
    >
      <TrackOrderContent />
    </Suspense>
  );
}
