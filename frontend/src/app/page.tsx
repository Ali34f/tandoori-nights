"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CalendarDays,
  Clock,
  Flame,
  MapPin,
  Phone,
  Sparkles,
  Star,
  Truck,
  UtensilsCrossed,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DishCustomiserDialog } from "@/components/DishCustomiserDialog";
import { DietaryBadges, SpiceBadge } from "@/components/SpiceBadge";
import { OPENING_HOURS, RESTAURANT_INFO } from "@/lib/restaurant";
import { formatGBP } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";
import type { MenuItem } from "@/types";

export default function HomePage() {
  const menuItems = useAppStore((s) => s.menuItems);
  const reviews = useAppStore((s) => s.reviews);
  const [customisingItem, setCustomisingItem] = useState<MenuItem | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const popularDishes = menuItems.filter((m) => m.popular && m.available).slice(0, 6);
  const setMeal = menuItems.find((m) => m.id === "set-meal-1");
  const publishedReviews = reviews.filter((r) => r.status === "published").slice(0, 3);

  const handleAdded = (name: string) => {
    setToastMsg(`${name} added to your basket`);
    setTimeout(() => setToastMsg(null), 3000);
  };

  return (
    <div className="space-y-12 sm:space-y-16 pb-14 sm:pb-16">
      {toastMsg && (
        <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:bottom-5 z-50 flex items-center justify-between gap-3 rounded-xl border border-[#F0A010]/60 bg-[#202038] px-4 py-3 text-sm text-white shadow-2xl">
          <span className="flex items-center gap-2 truncate">
            <Sparkles className="h-4 w-4 text-[#F0A010] shrink-0" />
            <span className="truncate">{toastMsg}</span>
          </span>
          <Link href="/cart" className="font-semibold text-[#F0A010] underline shrink-0">
            View Basket
          </Link>
        </div>
      )}

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[#3E3B59]">
        <div className="relative mx-auto grid max-w-7xl gap-8 sm:gap-10 px-4 py-8 sm:py-14 lg:grid-cols-12 lg:items-center">
          <div className="space-y-5 sm:space-y-6 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="px-3 py-1 text-xs">
                286 Torquay Road • Preston, Paignton
              </Badge>
              <Badge variant="default" className="px-3 py-1 text-xs">
                <Sparkles className="h-3.5 w-3.5" /> Free Rice or Naan on Mains
              </Badge>
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl leading-tight">
              <span className="text-[#F0A010]">Tandoori Nights</span> — Authentic Indian
              Takeaway &amp; Dining in Paignton
            </h1>

            <p className="max-w-2xl text-sm sm:text-lg text-[#D4D2E0] leading-relaxed">
              Freshly prepared clay-oven tandoori, balti, biryani, and traditional curries at
              286 Torquay Road, Preston. Enjoy our popular{" "}
              <strong className="text-white">£15.95 Set Meal</strong> for dine-in,
              collection, or local delivery.
            </p>

            {/* Mobile-friendly full-width stacked CTA buttons, inline on sm+ */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5 sm:gap-3 pt-1">
              <Link href="/menu" className="w-full sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto gap-2">
                  <UtensilsCrossed className="h-4 w-4" />
                  Order Online / View Menu
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <div className="grid grid-cols-2 sm:flex gap-2.5 sm:gap-3">
                <Link href="/booking" className="w-full sm:w-auto">
                  <Button size="lg" variant="outline" className="w-full sm:w-auto gap-2 px-3 sm:px-6">
                    <CalendarDays className="h-4 w-4 text-[#F0A010]" />
                    Book Table
                  </Button>
                </Link>
                <a href={RESTAURANT_INFO.phoneHref} className="w-full sm:w-auto">
                  <Button size="lg" variant="secondary" className="w-full sm:w-auto gap-1.5 px-3 sm:px-6">
                    <Phone className="h-4 w-4 text-[#F0A010]" />
                    <span className="truncate">{RESTAURANT_INFO.phone}</span>
                  </Button>
                </a>
              </div>
            </div>

            {/* Key Rules Strip */}
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3 pt-1 sm:grid-cols-4">
              <div className="rounded-xl border border-[#3E3B59] bg-[#292742] p-3">
                <p className="text-[11px] font-medium text-[#F7D7A8]">Paignton 3mi</p>
                <p className="text-sm sm:text-base font-bold text-white mt-0.5">£1 Delivery</p>
                <p className="text-[11px] sm:text-xs text-[#C8C6D4]">Orders over £15</p>
              </div>
              <div className="rounded-xl border border-[#3E3B59] bg-[#292742] p-3">
                <p className="text-[11px] font-medium text-[#F7D7A8]">Torquay Zone</p>
                <p className="text-sm sm:text-base font-bold text-white mt-0.5">£3.50 Delivery</p>
                <p className="text-[11px] sm:text-xs text-[#C8C6D4]">Last delivery 10pm</p>
              </div>
              <div className="rounded-xl border border-[#3E3B59] bg-[#292742] p-3">
                <p className="text-[11px] font-medium text-[#F7D7A8]">Main Meals</p>
                <p className="text-sm sm:text-base font-bold text-[#F0A010] mt-0.5">Free Rice / Naan</p>
                <p className="text-[11px] sm:text-xs text-[#C8C6D4]">£1.95 upgrades</p>
              </div>
              <div className="rounded-xl border border-[#E85008]/60 bg-[#292742] p-3">
                <p className="text-[11px] font-medium text-[#FFBA92]">Opening Days</p>
                <p className="text-sm sm:text-base font-bold text-white mt-0.5">Closed Wed</p>
                <p className="text-[11px] sm:text-xs text-[#C8C6D4]">Open 6 days/wk</p>
              </div>
            </div>
          </div>

          {/* Right Highlight Card: Leaflet Set Meal Box */}
          <div className="lg:col-span-5">
            <Card className="relative overflow-hidden border-[#F08808] bg-[#292742] shadow-2xl shadow-black/40">
              <div className="bg-gradient-to-r from-[#E85008] to-[#F08808] px-5 sm:px-6 py-4 flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-1.5 text-white/95 text-xs font-bold uppercase tracking-wide">
                    <Award className="h-4 w-4" /> Takeaway or Eat In
                  </div>
                  <h2 className="text-2xl font-extrabold text-white mt-0.5">
                    Set Meal
                  </h2>
                </div>
                <span className="rounded-xl bg-[#202038] px-3.5 py-2 text-xl sm:text-2xl font-extrabold text-[#FFD16E] shrink-0">
                  £15.95
                </span>
              </div>
              <CardContent className="space-y-4 p-5 sm:p-6">
                <ul className="space-y-2 text-sm text-white">
                  <li className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#F0A010]" />
                    <span>Onion Bhaji, Popadom, Mint Sauce &amp; Onion Salad</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#F0A010]" />
                    <span>Any Chicken or Lamb Main Dish</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#F0A010]" />
                    <span>Bombay Aloo (Side Dish)</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#F0A010]" />
                    <span>Pilau Rice or Naan Bread</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#F0A010]" />
                    <span>Chilled Soft Drink</span>
                  </li>
                </ul>

                <div className="space-y-3 border-t border-[#3E3B59] pt-4">
                  <span className="inline-flex items-center rounded-full bg-[#F0A010]/15 border border-[#F0A010]/45 px-3 py-1 text-xs font-semibold text-[#FFD16E]">
                    All mains include FREE rice or naan
                  </span>
                  <div className="grid grid-cols-2 gap-2.5 sm:flex sm:gap-2">
                    {setMeal && (
                      <Button
                        onClick={() => setCustomisingItem(setMeal)}
                        className="w-full sm:flex-1"
                      >
                        Customise &amp; Add
                      </Button>
                    )}
                    <Link href="/offers" className="w-full sm:w-auto">
                      <Button variant="outline" className="w-full">
                        All Offers
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Popular Dishes */}
      <section className="mx-auto max-w-7xl px-4 space-y-5 sm:space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#F7D7A8]">
              From Our Kitchen
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#F0A010]">
              Popular Dishes
            </h2>
          </div>
          <Link href="/menu" className="w-full sm:w-auto">
            <Button variant="outline" className="w-full sm:w-auto gap-2">
              Browse Full Menu ({menuItems.length} dishes)
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="grid gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
          {popularDishes.map((dish) => (
            <Card
              key={dish.id}
              className="flex flex-col justify-between hover:border-[#F0A010]/60 transition-colors"
            >
              <CardHeader className="p-4 sm:p-6 pb-2 sm:pb-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-lg border border-[#3E3B59] bg-[#202038] text-xl sm:text-2xl">
                      {dish.imageEmoji ?? "🍛"}
                    </span>
                    <div className="min-w-0">
                      <CardTitle className="text-base leading-snug">
                        {dish.name}
                      </CardTitle>
                      <p className="text-xs text-[#C8C6D4] mt-0.5 truncate">
                        {dish.category}
                      </p>
                    </div>
                  </div>
                  <span className="text-base sm:text-lg font-bold text-white shrink-0">
                    {formatGBP(dish.basePrice)}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col justify-between gap-4 p-4 sm:p-6 pt-2">
                <div className="space-y-3">
                  <p className="text-sm text-[#D4D2E0] leading-relaxed line-clamp-2">
                    {dish.description}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    <SpiceBadge level={dish.spiceLevel} />
                    <DietaryBadges
                      vegetarian={dish.vegetarian}
                      vegan={dish.vegan}
                      glutenFree={dish.glutenFree}
                    />
                    {dish.eligibleForFreeAccompaniment && (
                      <Badge variant="default" className="text-xs">
                        Free Rice / Naan
                      </Badge>
                    )}
                  </div>
                </div>
                <Button
                  variant="secondary"
                  className="w-full justify-between hover:bg-[#F0A010] hover:text-[#19182B]"
                  onClick={() => setCustomisingItem(dish)}
                >
                  <span>Customise &amp; Add</span>
                  <Flame className="h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Opening Hours & Delivery Info */}
      <section className="mx-auto max-w-7xl px-4">
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="p-5 sm:p-6 pb-3">
              <CardTitle className="flex items-center gap-2 text-xl text-[#F7D7A8]">
                <Clock className="h-5 w-5 text-[#F0A010]" />
                Opening Times
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 p-5 sm:p-6 pt-0">
              {OPENING_HOURS.map((row) => (
                <div
                  key={row.day}
                  className={`flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between rounded-lg px-3.5 py-2.5 text-sm ${
                    row.closed
                      ? "border border-[#E85008]/60 bg-[#E85008]/15 text-white font-semibold"
                      : "bg-[#202038] text-[#E4E2F0]"
                  }`}
                >
                  <span className="font-medium text-white">{row.day}</span>
                  <span className="text-xs sm:text-sm text-[#D4D2E0]">
                    {row.closed ? "CLOSED" : `${row.lunch} • ${row.evening}`}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="flex flex-col justify-between">
            <CardHeader className="p-5 sm:p-6 pb-3">
              <CardTitle className="flex items-center gap-2 text-xl text-[#F7D7A8]">
                <Truck className="h-5 w-5 text-[#F0A010]" />
                £1 Delivery Charge &amp; Location
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 sm:space-y-5 p-5 sm:p-6 pt-0">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-[#3E3B59] bg-[#202038] p-4">
                  <p className="font-bold text-[#F0A010]">
                    Local Delivery (within 3 miles)
                  </p>
                  <p className="mt-1 text-sm text-[#D4D2E0]">
                    Only <strong className="text-white">£1.00</strong> on orders over £15.00 (Preston, Paignton, Goodrington).
                  </p>
                </div>
                <div className="rounded-lg border border-[#3E3B59] bg-[#202038] p-4">
                  <p className="font-bold text-[#F7D7A8]">Torquay Delivery</p>
                  <p className="mt-1 text-sm text-[#D4D2E0]">
                    <strong className="text-white">£3.50</strong> flat rate on orders over £15.00. Last delivery at{" "}
                    <strong className="text-white">10:00pm</strong>.
                  </p>
                </div>
              </div>

              <div className="rounded-lg border border-[#3E3B59] bg-[#202038] p-4 text-sm text-[#D4D2E0]">
                <p className="font-semibold flex items-start gap-2 text-white">
                  <MapPin className="h-4 w-4 text-[#F0A010] shrink-0 mt-0.5" />
                  <span>{RESTAURANT_INFO.address}</span>
                </p>
                <p className="mt-1.5">
                  10% OFF Collection orders over £20 (excludes Set Meals). Call{" "}
                  <a
                    href={RESTAURANT_INFO.phoneHref}
                    className="text-[#F0A010] underline font-bold"
                  >
                    {RESTAURANT_INFO.phone}
                  </a>{" "}
                  for phone orders or table enquiries.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:flex gap-2.5 sm:gap-3">
                <Link href="/booking" className="w-full sm:w-auto">
                  <Button className="w-full sm:w-auto">Reserve Table</Button>
                </Link>
                <Link href="/contact" className="w-full sm:w-auto">
                  <Button variant="outline" className="w-full sm:w-auto">
                    Contact Us
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Reviews */}
      <section className="mx-auto max-w-7xl px-4 space-y-5 sm:space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#F7D7A8]">
              Customer Reviews
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#F0A010]">
              What Local Guests Say
            </h2>
          </div>
          <Link href="/reviews" className="w-fit">
            <Button variant="ghost" className="px-0 sm:px-3">
              Read All Reviews →
            </Button>
          </Link>
        </div>

        <div className="grid gap-4 sm:gap-5 md:grid-cols-3">
          {publishedReviews.map((rev) => (
            <Card key={rev.id}>
              <CardHeader className="p-4 sm:p-6 pb-2">
                <div className="flex items-center justify-between">
                  <div className="flex gap-0.5 text-[#F0A010]">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    {rev.orderType}
                  </Badge>
                </div>
                <CardTitle className="text-base pt-2">{rev.title}</CardTitle>
              </CardHeader>
              <CardContent className="p-4 sm:p-6 pt-0 space-y-3">
                <p className="text-sm text-[#D4D2E0] leading-relaxed">{rev.comment}</p>
                <p className="text-xs font-semibold text-[#F7D7A8]">— {rev.author}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <DishCustomiserDialog
        item={customisingItem}
        open={Boolean(customisingItem)}
        onOpenChange={(open) => !open && setCustomisingItem(null)}
        onAdded={handleAdded}
      />
    </div>
  );
}
