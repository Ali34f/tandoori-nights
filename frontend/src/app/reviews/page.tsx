"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { MessageSquareQuote, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useAppStore } from "@/store/useAppStore";

const reviewSchema = z.object({
  author: z.string().min(2, "Please enter your name"),
  rating: z.coerce.number().min(1).max(5),
  orderType: z.enum(["Dine-in", "Delivery", "Collection"]),
  dishOrdered: z.string().optional(),
  title: z.string().min(3, "Please enter a short headline"),
  comment: z.string().min(10, "Please share a few words about your meal"),
});

type ReviewFormValues = z.infer<typeof reviewSchema>;

export default function ReviewsPage() {
  const reviews = useAppStore((s) => s.reviews);
  const submitReview = useAppStore((s) => s.submitReview);

  const [filterType, setFilterType] = useState<string>("All");
  const [open, setOpen] = useState(false);

  const published = reviews.filter((r) => r.status === "published");
  const filtered =
    filterType === "All"
      ? published
      : published.filter((r) => r.orderType === filterType);

  const avgRating =
    published.length > 0
      ? (
          published.reduce((sum, r) => sum + r.rating, 0) / published.length
        ).toFixed(1)
      : "5.0";

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      rating: 5,
      orderType: "Delivery",
    },
  });

  const currentRating = watch("rating");

  const onSubmit = (data: ReviewFormValues) => {
    submitReview(data);
    reset();
    setOpen(false);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 space-y-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <Badge variant="default">Guest Feedback</Badge>
          <h1 className="font-sans text-4xl font-bold text-white">
            Customer Reviews
          </h1>
          <div className="flex items-center gap-3 text-sm text-[#D4D2E0]">
            <span className="flex items-center gap-1 font-bold text-[#F0A010] text-lg">
              <Star className="h-5 w-5 fill-current" /> {avgRating} / 5.0
            </span>
            <span>• Based on {published.length} verified reviews</span>
          </div>
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="lg">Write a Review</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Share Your Tandoori Nights Experience</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <Label>Rating</Label>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setValue("rating", star)}
                      className="p-1"
                    >
                      <Star
                        className={`h-6 w-6 ${
                          star <= currentRating
                            ? "fill-amber-400 text-[#F0A010]"
                            : "text-[#8E8BA6]"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="rev-author">Your Name &amp; Area</Label>
                  <Input
                    id="rev-author"
                    placeholder="e.g. Emma G., Preston"
                    {...register("author")}
                  />
                  {errors.author && (
                    <p className="text-xs text-red-400">{errors.author.message}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="rev-type">Experience Type</Label>
                  <select
                    id="rev-type"
                    {...register("orderType")}
                    className="flex h-10 w-full rounded-md border border-[#3E3B59] bg-[#202038] px-3 text-sm"
                  >
                    <option value="Delivery">Delivery</option>
                    <option value="Collection">Collection</option>
                    <option value="Dine-in">Dine-in</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="rev-dish">Favourite Dish Ordered (Optional)</Label>
                <Input
                  id="rev-dish"
                  placeholder="e.g. £15.95 Set Meal, Chicken Tikka Masala"
                  {...register("dishOrdered")}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="rev-title">Headline</Label>
                <Input
                  id="rev-title"
                  placeholder="Sum up your meal in a sentence"
                  {...register("title")}
                />
                {errors.title && (
                  <p className="text-xs text-red-400">{errors.title.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="rev-comment">Your Review</Label>
                <Textarea id="rev-comment" {...register("comment")} />
                {errors.comment && (
                  <p className="text-xs text-red-400">{errors.comment.message}</p>
                )}
              </div>

              <Button type="submit" className="w-full">
                Submit Review
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {["All", "Delivery", "Collection", "Dine-in"].map((type) => (
          <Button
            key={type}
            size="sm"
            variant={filterType === type ? "default" : "outline"}
            onClick={() => setFilterType(type)}
          >
            {type}
          </Button>
        ))}
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {filtered.map((rev) => (
          <Card key={rev.id} className="border-[#3E3B59]">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div className="flex gap-0.5 text-[#F0A010]">
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <Star key={idx} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <Badge variant="secondary">{rev.orderType}</Badge>
              </div>
              <CardTitle className="text-lg pt-2">{rev.title}</CardTitle>
              {rev.dishOrdered && (
                <p className="text-xs text-[#FFD16E]">
                  Ordered: {rev.dishOrdered}
                </p>
              )}
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-[#D4D2E0] leading-relaxed">
                {rev.comment}
              </p>
              <p className="text-xs font-medium text-[#C8C6D4]">— {rev.author}</p>

              {rev.adminReply && (
                <div className="rounded-lg border border-[#F0A010]/30 bg-[#202038] p-3 text-xs text-white">
                  <p className="font-semibold flex items-center gap-1.5 text-[#F0A010] mb-1">
                    <MessageSquareQuote className="h-3.5 w-3.5" /> Reply from Tandoori Nights
                  </p>
                  <p className="text-[#D4D2E0]">{rev.adminReply}</p>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
