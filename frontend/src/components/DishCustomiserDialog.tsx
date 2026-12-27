"use client";

import React, { useEffect, useState } from "react";
import { Check, Minus, Plus, Sparkles, Utensils } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AllergenList, DietaryBadges, SpiceBadge } from "@/components/SpiceBadge";
import {
  FREE_ACCOMPANIMENTS,
  UPGRADE_ACCOMPANIMENTS,
} from "@/lib/restaurant";
import { formatGBP, cn } from "@/lib/utils";
import { useCartStore } from "@/store/useCartStore";
import type { AccompanimentOption, DishVariant, MenuItem } from "@/types";

interface DishCustomiserDialogProps {
  item: MenuItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdded?: (itemName: string) => void;
}

export function DishCustomiserDialog({
  item,
  open,
  onOpenChange,
  onAdded,
}: DishCustomiserDialogProps) {
  const addItem = useCartStore((s) => s.addItem);

  const [selectedVariant, setSelectedVariant] = useState<DishVariant | undefined>(
    undefined
  );
  const [selectedAccompaniment, setSelectedAccompaniment] = useState<
    AccompanimentOption | undefined
  >(undefined);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!item) return;
    setSelectedVariant(item.variants?.[0]);
    setSelectedAccompaniment(
      item.eligibleForFreeAccompaniment ? FREE_ACCOMPANIMENTS[1] : undefined
    );
    setQuantity(1);
    setNotes("");
  }, [item]);

  if (!item) return null;

  const variantDelta = selectedVariant?.priceDelta ?? 0;
  const accompCost = selectedAccompaniment?.price ?? 0;
  const unitPrice = item.basePrice + variantDelta + accompCost;
  const lineTotal = unitPrice * quantity;

  const handleConfirm = () => {
    addItem(item, quantity, selectedVariant, selectedAccompaniment, notes);
    onOpenChange(false);
    onAdded?.(item.name);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl border-[#F0A010]/45 bg-[#202038]">
        <DialogHeader>
          <div className="flex items-start gap-3 pr-6">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#3E3B59] bg-[#292742] text-2xl">
              {item.imageEmoji ?? "🍛"}
            </div>
            <div className="space-y-1">
              <DialogTitle>{item.name}</DialogTitle>
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge variant="outline" className="text-xs">
                  {item.category}
                </Badge>
                <SpiceBadge level={item.spiceLevel} />
                <DietaryBadges
                  vegetarian={item.vegetarian}
                  vegan={item.vegan}
                  glutenFree={item.glutenFree}
                />
              </div>
            </div>
          </div>
          <DialogDescription className="pt-2 text-[#D4D2E0]">
            {item.description}
          </DialogDescription>
          <AllergenList allergens={item.allergens} />
        </DialogHeader>

        <div className="space-y-5 py-2">
          {/* Variant Selection */}
          {item.variants && item.variants.length > 0 && (
            <div className="space-y-2.5">
              <Label className="text-[#F7D7A8] flex items-center justify-between">
                <span>1. Choose Style / Protein</span>
                <span className="text-xs font-normal text-[#C8C6D4]">Required</span>
              </Label>
              <div className="grid gap-2 sm:grid-cols-2">
                {item.variants.map((variant) => {
                  const active = selectedVariant?.id === variant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      className={cn(
                        "flex items-center justify-between rounded-lg border px-3 py-2.5 text-left text-sm transition-all",
                        active
                          ? "border-[#F0A010] bg-[#F0A010]/20 text-white"
                          : "border-[#3E3B59] bg-[#292742] text-[#D4D2E0] hover:border-[#F0A010]/50"
                      )}
                    >
                      <span className="flex items-center gap-2 font-medium">
                        {active && <Check className="h-4 w-4 text-[#F0A010] shrink-0" />}
                        {variant.name}
                      </span>
                      <span className="text-xs text-[#FFD16E] font-semibold">
                        {variant.priceDelta === 0
                          ? "Included"
                          : variant.priceDelta > 0
                            ? `+${formatGBP(variant.priceDelta)}`
                            : `-${formatGBP(Math.abs(variant.priceDelta))}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Free Accompaniment or £1.95 Upgrade */}
          {item.eligibleForFreeAccompaniment ? (
            <div className="space-y-3 rounded-xl border border-[#F0A010]/45 bg-[#292742] p-4">
              <div className="flex items-center justify-between">
                <Label className="text-[#FFD16E] flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-[#F0A010]" />
                  Included Free Rice or Plain Naan
                </Label>
                <Badge variant="default" className="text-xs">
                  FREE with Main Meal
                </Badge>
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                {FREE_ACCOMPANIMENTS.map((opt) => {
                  const active = selectedAccompaniment?.id === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedAccompaniment(opt)}
                      className={cn(
                        "flex flex-col items-start rounded-lg border px-3 py-2 text-left text-xs transition-all",
                        active
                          ? "border-[#F0A010] bg-[#F0A010]/20 text-white"
                          : "border-[#3E3B59] bg-[#202038] text-[#D4D2E0] hover:border-[#F0A010]/50"
                      )}
                    >
                      <span className="font-semibold">{opt.name}</span>
                      <span className="text-emerald-300 font-medium">FREE (£0.00)</span>
                    </button>
                  );
                })}
              </div>

              <div className="pt-1">
                <p className="mb-2 text-xs font-medium text-[#D4D2E0]">
                  Or upgrade your accompaniment (+£1.95):
                </p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {UPGRADE_ACCOMPANIMENTS.map((opt) => {
                    const active = selectedAccompaniment?.id === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedAccompaniment(opt)}
                        className={cn(
                          "flex items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition-all",
                          active
                            ? "border-[#E85008] bg-[#E85008]/25 text-white"
                            : "border-[#3E3B59] bg-[#202038] text-[#D4D2E0] hover:border-[#F0A010]/50"
                        )}
                      >
                        <span className="font-medium">{opt.name}</span>
                        <span className="text-[#FFD16E] font-semibold">+£1.95</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : item.includedSideNote ? (
            <div className="flex items-center gap-2 rounded-lg border border-[#3E3B59] bg-[#292742] px-3 py-2.5 text-xs text-[#F7D7A8]">
              <Utensils className="h-4 w-4 text-[#F0A010] shrink-0" />
              <span>{item.includedSideNote}</span>
            </div>
          ) : null}

          {/* Kitchen Notes */}
          <div className="space-y-1.5">
            <Label htmlFor="dish-notes">Kitchen / Spice Notes (Optional)</Label>
            <Textarea
              id="dish-notes"
              placeholder="e.g. Make it slightly milder, no coriander, extra garlic..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="min-h-[70px]"
            />
          </div>
        </div>

        <DialogFooter className="flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-[#3E3B59] pt-4">
          <div className="flex items-center justify-center gap-2 rounded-lg border border-[#3E3B59] bg-[#292742] p-1 w-full sm:w-auto">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            >
              <Minus className="h-4 w-4" />
            </Button>
            <span className="w-6 text-center font-semibold text-white">
              {quantity}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setQuantity((q) => q + 1)}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          <Button type="button" size="lg" onClick={handleConfirm} className="w-full sm:w-auto">
            Add to Basket • {formatGBP(lineTotal)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
