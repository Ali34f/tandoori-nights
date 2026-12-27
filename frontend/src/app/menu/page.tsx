"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Flame,
  Info,
  Search,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { DishCustomiserDialog } from "@/components/DishCustomiserDialog";
import {
  AllergenList,
  DietaryBadges,
  SpiceBadge,
} from "@/components/SpiceBadge";
import { MENU_CATEGORIES } from "@/data/menu";
import { formatGBP, cn } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";
import { useCartStore } from "@/store/useCartStore";
import type { MenuCategory, MenuItem, SpiceLevel } from "@/types";

export default function MenuPage() {
  const menuItems = useAppStore((s) => s.menuItems);
  const itemsInCart = useCartStore((s) => s.items);
  const getSummary = useCartStore((s) => s.getSummary);

  const [selectedCategory, setSelectedCategory] = useState<MenuCategory | "All">(
    "All"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [vegOnly, setVegOnly] = useState(false);
  const [spiceFilter, setSpiceFilter] = useState<SpiceLevel | "all">("all");
  const [customisingItem, setCustomisingItem] = useState<MenuItem | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      if (selectedCategory !== "All" && item.category !== selectedCategory) {
        return false;
      }
      if (vegOnly && !item.vegetarian) return false;
      if (spiceFilter !== "all" && item.spiceLevel !== spiceFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [menuItems, selectedCategory, vegOnly, spiceFilter, searchQuery]);

  const groupedByCategory = useMemo(() => {
    const map = new Map<MenuCategory, MenuItem[]>();
    for (const cat of MENU_CATEGORIES) {
      const catItems = filteredItems.filter((i) => i.category === cat);
      if (catItems.length > 0) map.set(cat, catItems);
    }
    return Array.from(map.entries());
  }, [filteredItems]);

  const summary = getSummary();

  const handleAdded = (dishName: string) => {
    setToastMsg(`${dishName} added to your basket`);
    setTimeout(() => setToastMsg(null), 2800);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-7 sm:py-10 space-y-6 sm:space-y-8 pb-28">
      {toastMsg && (
        <div className="fixed top-24 left-4 right-4 sm:left-auto sm:right-5 z-50 flex items-center gap-2 rounded-xl border border-[#F0A010]/60 bg-[#202038] px-4 py-3 text-sm text-white shadow-2xl">
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span className="truncate">{toastMsg}</span>
        </div>
      )}

      {/* Header & Accompaniment Rule Callout */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2">
          <Badge variant="default" className="w-fit">
            <Sparkles className="h-3.5 w-3.5" /> Free Boiled/Pilau Rice or Plain Naan on Mains
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#F0A010]">
            Tandoori Nights Menu
          </h1>
          <p className="max-w-2xl text-sm text-[#D4D2E0] leading-relaxed">
            All Main Meals include FREE Boiled Rice, Pilau Rice, or Plain Naan — or upgrade
            to Garlic, Peshwari, Keema, or Special Fried Rice for{" "}
            <strong className="text-white">+£1.95</strong>.
          </p>
        </div>

        <Link href="/legal/allergens" className="w-fit">
          <Button variant="outline" size="sm" className="gap-2">
            <Info className="h-4 w-4 text-[#F0A010]" />
            14 Allergens Guide
          </Button>
        </Link>
      </div>

      {/* Filters Bar: Swipeable rows on phones, wrapped grid on desktop */}
      <div className="rounded-xl border border-[#3E3B59] bg-[#292742] p-3.5 sm:p-4 space-y-3.5 sm:space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-[#A2A0B8]" />
            <Input
              placeholder="Search Chicken Tikka Masala, Balti, Naan..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 md:flex-wrap">
            <Button
              type="button"
              size="sm"
              variant={vegOnly ? "default" : "outline"}
              onClick={() => setVegOnly((v) => !v)}
              className="shrink-0"
            >
              Vegetarian Only
            </Button>

            {(["all", "mild", "medium", "hot", "very-hot"] as const).map((lvl) => (
              <Button
                key={lvl}
                type="button"
                size="sm"
                variant={spiceFilter === lvl ? "crimson" : "secondary"}
                onClick={() => setSpiceFilter(lvl)}
                className="capitalize shrink-0"
              >
                {lvl === "all" ? "All Spice" : lvl.replace("-", " ")}
              </Button>
            ))}
          </div>
        </div>

        {/* Category Pills: single swipeable row on mobile, wrapped on md+ */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 md:flex-wrap">
          <button
            type="button"
            onClick={() => setSelectedCategory("All")}
            className={cn(
              "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors border",
              selectedCategory === "All"
                ? "border-[#F0A010] bg-[#F0A010] text-[#19182B] font-bold"
                : "border-[#3E3B59] bg-[#202038] text-[#D4D2E0] hover:border-[#F0A010]/50"
            )}
          >
            All ({menuItems.length})
          </button>
          {MENU_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={cn(
                "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors border",
                selectedCategory === cat
                  ? "border-[#F0A010] bg-[#F0A010] text-[#19182B] font-bold"
                  : "border-[#3E3B59] bg-[#202038] text-[#D4D2E0] hover:border-[#F0A010]/50"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Menu Sections */}
      {groupedByCategory.length === 0 ? (
        <Card className="p-8 sm:p-10 text-center space-y-3">
          <p className="text-lg font-semibold text-white">
            No dishes match your filters.
          </p>
          <Button
            variant="outline"
            onClick={() => {
              setSelectedCategory("All");
              setSearchQuery("");
              setVegOnly(false);
              setSpiceFilter("all");
            }}
          >
            Reset Filters
          </Button>
        </Card>
      ) : (
        <div className="space-y-8 sm:space-y-10">
          {groupedByCategory.map(([category, dishes]) => (
            <section key={category} className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#3E3B59] pb-2">
                <h2 className="text-xl sm:text-2xl font-bold text-[#F7D7A8]">
                  {category}
                </h2>
                <span className="text-xs text-[#C8C6D4]">
                  {dishes.length} {dishes.length === 1 ? "dish" : "dishes"}
                </span>
              </div>

              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {dishes.map((dish) => (
                  <Card
                    key={dish.id}
                    className={cn(
                      "flex flex-col justify-between transition-all",
                      dish.available
                        ? "hover:border-[#F0A010]/60"
                        : "opacity-60 grayscale"
                    )}
                  >
                    <CardHeader className="p-4 sm:p-6 pb-2">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#3E3B59] bg-[#202038] text-xl">
                            {dish.imageEmoji ?? "🍛"}
                          </span>
                          <div className="min-w-0">
                            <CardTitle className="text-base">{dish.name}</CardTitle>
                            <div className="mt-1.5 flex flex-wrap gap-1">
                              <SpiceBadge level={dish.spiceLevel} />
                              <DietaryBadges
                                vegetarian={dish.vegetarian}
                                vegan={dish.vegan}
                                glutenFree={dish.glutenFree}
                              />
                              {dish.eligibleForFreeAccompaniment && (
                                <Badge variant="default" className="text-[11px]">
                                  Free Rice / Naan
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                        <span className="text-base sm:text-lg font-bold text-white shrink-0">
                          {formatGBP(dish.basePrice)}
                        </span>
                      </div>
                    </CardHeader>

                    <CardContent className="flex flex-1 flex-col justify-between gap-4 p-4 sm:p-6 pt-2">
                      <div className="space-y-2">
                        <p className="text-sm text-[#D4D2E0] leading-relaxed">
                          {dish.description}
                        </p>
                        {dish.variants && dish.variants.length > 0 && (
                          <p className="text-xs text-[#FFD16E]">
                            Options: {dish.variants.map((v) => v.name).join(" • ")}
                          </p>
                        )}
                        <AllergenList allergens={dish.allergens} />
                      </div>

                      <Button
                        disabled={!dish.available}
                        onClick={() => setCustomisingItem(dish)}
                        variant={dish.available ? "default" : "secondary"}
                        className="w-full justify-between"
                      >
                        <span>
                          {dish.available
                            ? dish.eligibleForFreeAccompaniment || dish.variants?.length
                              ? "Customise & Add"
                              : "Add to Basket"
                            : "Currently Unavailable"}
                        </span>
                        <Flame className="h-4 w-4" />
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Floating Basket Summary Bar */}
      {itemsInCart.length > 0 && (
        <div className="fixed bottom-3 left-3 right-3 sm:left-1/2 sm:right-auto sm:w-[calc(100%-2rem)] sm:max-w-2xl sm:-translate-x-1/2 z-40 rounded-2xl border border-[#F0A010]/60 bg-[#202038]/95 p-3 sm:p-3.5 shadow-2xl backdrop-blur-md">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-[#F0A010] text-[#19182B] font-bold">
                <ShoppingBag className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-white truncate">
                  {summary.itemCount} {summary.itemCount === 1 ? "item" : "items"} •{" "}
                  {formatGBP(summary.subtotal)}
                </p>
                <p className="text-[11px] sm:text-xs text-[#C8C6D4] truncate">
                  {summary.deliveryEligible
                    ? "Ready for checkout"
                    : "Min £15 for delivery"}
                </p>
              </div>
            </div>
            <Link href="/cart" className="shrink-0">
              <Button size="sm" className="sm:h-10 sm:px-4">
                Basket →
              </Button>
            </Link>
          </div>
        </div>
      )}

      <DishCustomiserDialog
        item={customisingItem}
        open={Boolean(customisingItem)}
        onOpenChange={(open) => !open && setCustomisingItem(null)}
        onAdded={handleAdded}
      />
    </div>
  );
}
