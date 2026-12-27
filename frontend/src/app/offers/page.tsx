"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Award, Check, Flame, Percent, Sparkles, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DishCustomiserDialog } from "@/components/DishCustomiserDialog";
import { useAppStore } from "@/store/useAppStore";
import type { MenuItem } from "@/types";

export default function OffersPage() {
  const menuItems = useAppStore((s) => s.menuItems);
  const [customisingItem, setCustomisingItem] = useState<MenuItem | null>(null);
  const [addedBanner, setAddedBanner] = useState<string | null>(null);

  const setMeal1 = menuItems.find((m) => m.id === "set-meal-1");
  const setMeal2 = menuItems.find((m) => m.id === "set-meal-2");

  const handleAdded = (name: string) => {
    setAddedBanner(`${name} added to your basket`);
    setTimeout(() => setAddedBanner(null), 3000);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 space-y-10">
      {addedBanner && (
        <div className="rounded-xl border border-[#F0A010]/50 bg-[#292742] px-4 py-3 text-sm text-white flex items-center justify-between">
          <span>{addedBanner}</span>
          <Link href="/cart" className="font-semibold underline text-[#F0A010]">
            Go to Basket →
          </Link>
        </div>
      )}

      <div className="space-y-3 text-center max-w-2xl mx-auto">
        <Badge variant="default" className="uppercase tracking-wider">
          Value &amp; Set Meals
        </Badge>
        <h1 className="text-4xl font-extrabold text-[#F0A010] sm:text-5xl">
          Set Meals &amp; Special Offers
        </h1>
        <p className="text-[#D4D2E0]">
          Authentic Tandoori Nights dining at unbeatable Preston, Paignton value — including
          our famous <strong className="text-white">£15.95 Set Meal</strong> and free main
          meal accompaniments.
        </p>
      </div>

      {/* Primary Set Meals */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-[#F08808] overflow-hidden">
          <div className="bg-gradient-to-r from-[#E85008] to-[#F08808] px-6 py-3.5 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white">
              <Award className="h-4 w-4" /> Takeaway or Eat In
            </span>
            <span className="text-2xl font-extrabold text-white">
              £15.95
            </span>
          </div>
          <CardHeader className="pb-2">
            <CardTitle className="text-2xl">
              Tandoori Nights £15.95 Set Meal (For 1)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <ul className="space-y-2 text-sm text-white">
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-[#F0A010]" /> Popadom, Mint Sauce &amp; Onion Salad
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-[#F0A010]" /> Onion Bhaji Starter
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-[#F0A010]" /> Any Chicken or Lamb Main Dish (or Veg)
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-[#F0A010]" /> Bombay Aloo Side Dish
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-[#F0A010]" /> Pilau Rice or Naan Bread + Soft Drink
              </li>
            </ul>
            {setMeal1 && (
              <Button
                size="lg"
                className="w-full"
                onClick={() => setCustomisingItem(setMeal1)}
              >
                Customise £15.95 Set Meal &amp; Add
              </Button>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <Badge variant="secondary">For Two</Badge>
              <span className="text-3xl font-extrabold text-[#F0A010]">
                £31.50
              </span>
            </div>
            <CardTitle className="text-2xl pt-2">
              Preston Banquet Set Meal (For 2)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <ul className="space-y-2 text-sm text-white">
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-[#F0A010]" /> 2 Popadoms &amp; Chutney Selection
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-[#F0A010]" /> Onion Bhaji &amp; Chicken Tikka Starters
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-[#F0A010]" /> Chicken Tikka Masala &amp; Lamb Balti
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-[#F0A010]" /> Bombay Aloo &amp; Sag Paneer Sides
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-[#F0A010]" /> 2 Pilau Rice &amp; 1 Plain Naan
              </li>
            </ul>
            {setMeal2 && (
              <Button
                size="lg"
                variant="outline"
                className="w-full"
                onClick={() => setCustomisingItem(setMeal2)}
              >
                Add Banquet For Two • £31.50
              </Button>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Ongoing Restaurant Perks */}
      <div className="grid gap-5 md:grid-cols-3">
        <Card>
          <CardHeader>
            <Sparkles className="h-7 w-7 text-[#F0A010] mb-2" />
            <CardTitle className="text-lg">Free Rice or Naan Bread</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-[#D4D2E0] space-y-2">
            <p>
              All main meals include FREE Boiled Rice, Pilau Rice, or Plain Naan.
            </p>
            <p className="text-[#FFD16E] font-medium">
              Any speciality upgrades (Garlic Naan, Peshwari, Keema, Special Fried Rice) only +£1.95.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <Percent className="h-7 w-7 text-[#F0A010] mb-2" />
            <CardTitle className="text-lg">10% Collection Discount</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-[#D4D2E0] space-y-2">
            <p>
              Automatic <strong className="text-white">10% off</strong> when you collect orders over £20.00 directly
              from 286 Torquay Road.
            </p>
            <p className="text-xs text-[#C8C6D4]">
              Applies automatically in Basket (excludes Set Meals). Promo code{" "}
              <code className="text-[#F0A010]">PRESTON10</code> also available on delivery £15+.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <Truck className="h-7 w-7 text-[#F7D7A8] mb-2" />
            <CardTitle className="text-lg">£1 Delivery Charge</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-[#D4D2E0] space-y-2">
            <p>
              Just <strong className="text-white">£1.00</strong> delivery within 3 miles (Paignton &amp; Preston) on
              orders over £15.00.
            </p>
            <p className="text-[#C8C6D4] text-xs">
              Torquay deliveries £3.50 flat rate. Last delivery leaves at 10:00pm (Closed Wednesdays).
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-center">
        <Link href="/menu">
          <Button size="lg" className="gap-2">
            <Flame className="h-4 w-4" /> Explore Full Menu
          </Button>
        </Link>
      </div>

      <DishCustomiserDialog
        item={customisingItem}
        open={Boolean(customisingItem)}
        onOpenChange={(open) => !open && setCustomisingItem(null)}
        onAdded={handleAdded}
      />
    </div>
  );
}
