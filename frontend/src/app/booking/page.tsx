"use client";

import React, { useMemo } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { addDays, format, getDay } from "date-fns";
import {
  AlertTriangle,
  CalendarDays,
  Clock,
  MapPin,
  Phone,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  EVENING_DINING_SLOTS,
  getNextOpenDateStr,
  isWednesdayDate,
  LUNCH_SLOTS,
  RESTAURANT_INFO,
} from "@/lib/restaurant";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";

const bookingSchema = z.object({
  name: z.string().min(2, "Please enter your name"),
  email: z.string().email("Please enter a valid email"),
  phone: z.string().min(8, "Please enter a valid phone number"),
  date: z
    .string()
    .min(1, "Please select a date")
    .refine((d) => !isWednesdayDate(d), {
      message:
        "We are closed every Wednesday. Please select Monday, Tuesday, or Thursday–Sunday.",
    }),
  service: z.enum(["lunch", "evening"]),
  timeSlot: z.string().min(1, "Select a dining time"),
  guests: z.coerce.number().min(1).max(20),
  seatingPreference: z.enum(["main_dining", "window", "quiet_corner"]),
  occasion: z.string().optional(),
  dietaryNotes: z.string().optional(),
});

type BookingFormValues = z.infer<typeof bookingSchema>;

export default function BookingPage() {
  const router = useRouter();
  const currentUser = useAppStore((s) => s.currentUser);
  const createBooking = useAppStore((s) => s.createBooking);

  const defaultDate = useMemo(() => getNextOpenDateStr(), []);

  const upcomingDays = useMemo(() => {
    const today = new Date();
    return Array.from({ length: 10 }).map((_, i) => {
      const d = addDays(today, i);
      return {
        dateStr: format(d, "yyyy-MM-dd"),
        dayShort: format(d, "EEE"),
        label: format(d, "d MMM"),
        isWednesday: getDay(d) === 3,
      };
    });
  }, []);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      name: currentUser?.name ?? "",
      email: currentUser?.email ?? "",
      phone: currentUser?.phone ?? "",
      date: defaultDate,
      service: "evening",
      timeSlot: "19:30",
      guests: 2,
      seatingPreference: "main_dining",
      occasion: "",
      dietaryNotes: "",
    },
  });

  const selectedDate = watch("date");
  const selectedService = watch("service");
  const selectedTimeSlot = watch("timeSlot");
  const wednesdaySelected = isWednesdayDate(selectedDate);
  const availableSlots =
    selectedService === "lunch" ? LUNCH_SLOTS : EVENING_DINING_SLOTS;

  const onSubmit = (data: BookingFormValues) => {
    const created = createBooking(data);
    router.push(
      `/booking/confirmation?ref=${encodeURIComponent(created.reference)}`
    );
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 space-y-8">
      <div className="space-y-2">
        <Badge variant="crimson">Dine-In Reservations</Badge>
        <h1 className="font-sans text-4xl font-bold text-white">
          Book a Table at Tandoori Nights
        </h1>
        <p className="text-sm text-[#D4D2E0] max-w-2xl">
          Reserve your table at 286 Torquay Road, Preston, Paignton. Lunch service{" "}
          <strong>11:30am – 2:00pm</strong> &amp; Evening service{" "}
          <strong>5:30pm – 10:30pm</strong>.{" "}
          <span className="text-red-400 font-semibold">Closed Wednesdays.</span>
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-6 lg:col-span-8"
        >
          <Card className="border-[#3E3B59]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <CalendarDays className="h-5 w-5 text-[#F0A010]" />
                1. Choose Date &amp; Dining Service
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              {/* Quick date chips with Wednesdays visibly blocked (swipeable on mobile) */}
              <div className="space-y-2">
                <Label>Quick Date Select (Wednesdays Closed)</Label>
                <div className="flex overflow-x-auto no-scrollbar gap-2 pb-1 sm:grid sm:grid-cols-5 md:grid-cols-10">
                  {upcomingDays.map((d) => (
                    <button
                      key={d.dateStr}
                      type="button"
                      disabled={d.isWednesday}
                      onClick={() =>
                        setValue("date", d.dateStr, { shouldValidate: true })
                      }
                      className={cn(
                        "flex min-w-[64px] shrink-0 sm:min-w-0 flex-col items-center rounded-lg border p-2.5 text-xs transition-all",
                        d.isWednesday
                          ? "cursor-not-allowed border-[#3E3B59] bg-[#1B1A2E] text-zinc-500 line-through"
                          : selectedDate === d.dateStr
                            ? "border-[#F0A010] bg-[#F0A010] text-[#19182B] font-bold"
                            : "border-[#3E3B59] bg-[#202038] text-[#E4E2F0] hover:border-[#F0A010]/50"
                      )}
                    >
                      <span>{d.dayShort}</span>
                      <span>{d.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="date">Or Pick Any Date</Label>
                  <Input
                    id="date"
                    type="date"
                    {...register("date")}
                    min={format(new Date(), "yyyy-MM-dd")}
                  />
                  {errors.date && (
                    <p className="text-xs text-red-400">{errors.date.message}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="guests">Party Size</Label>
                  <select
                    id="guests"
                    {...register("guests")}
                    className="flex h-10 w-full rounded-md border border-[#3E3B59] bg-[#202038]/85 px-3 py-2 text-sm text-white"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 16].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? "Guest" : "Guests"}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {wednesdaySelected && (
                <div className="flex items-start gap-3 rounded-xl border border-[#F0A010]/50 bg-[#F0A010]/10 p-4 text-sm text-[#FFD16E]">
                  <AlertTriangle className="h-5 w-5 text-[#F0A010] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white">Closed on Wednesdays</p>
                    <p className="text-xs text-zinc-300 mt-0.5">
                      Tandoori Nights is closed every Wednesday. Please select another day to
                      confirm your booking.
                    </p>
                  </div>
                </div>
              )}

              {/* Service Window */}
              <div className="space-y-2">
                <Label>Service Window</Label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setValue("service", "lunch");
                      setValue("timeSlot", LUNCH_SLOTS[1]);
                    }}
                    className={cn(
                      "rounded-xl border p-3 text-left transition-all",
                      selectedService === "lunch"
                        ? "border-[#F0A010] bg-[#F0A010]/15 text-white"
                        : "border-[#3E3B59] bg-[#202038]/85 text-[#D4D2E0]"
                    )}
                  >
                    <p className="font-semibold text-sm">Lunch Service</p>
                    <p className="text-xs text-[#C8C6D4]">11:30am – 2:00pm</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setValue("service", "evening");
                      setValue("timeSlot", EVENING_DINING_SLOTS[3]);
                    }}
                    className={cn(
                      "rounded-xl border p-3 text-left transition-all",
                      selectedService === "evening"
                        ? "border-[#F0A010] bg-[#F0A010]/15 text-white"
                        : "border-[#3E3B59] bg-[#202038]/85 text-[#D4D2E0]"
                    )}
                  >
                    <p className="font-semibold text-sm">Evening Service</p>
                    <p className="text-xs text-[#C8C6D4]">5:30pm – 10:30pm</p>
                  </button>
                </div>
              </div>

              {/* Time Slots */}
              <div className="space-y-2">
                <Label>Select Arrival Time</Label>
                <div className="flex flex-wrap gap-2">
                  {availableSlots.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setValue("timeSlot", slot)}
                      className={cn(
                        "rounded-lg border px-3.5 py-2 text-sm font-mono transition-all",
                        selectedTimeSlot === slot
                          ? "border-[#F0A010] bg-[#F0A010] text-[#19182B] font-bold"
                          : "border-[#3E3B59] bg-[#202038] text-[#D4D2E0] hover:border-[#3E3B59]"
                      )}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Guest Details */}
          <Card className="border-[#3E3B59]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Users className="h-5 w-5 text-[#F0A010]" />
                2. Guest Details &amp; Preferences
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" {...register("name")} />
                {errors.name && (
                  <p className="text-xs text-red-400">{errors.name.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="phone">Phone Number</Label>
                <Input id="phone" {...register("phone")} />
                {errors.phone && (
                  <p className="text-xs text-red-400">{errors.phone.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email">Email Address</Label>
                <Input id="email" type="email" {...register("email")} />
                {errors.email && (
                  <p className="text-xs text-red-400">{errors.email.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="seatingPreference">Seating Preference</Label>
                <select
                  id="seatingPreference"
                  {...register("seatingPreference")}
                  className="flex h-10 w-full rounded-md border border-[#3E3B59] bg-[#202038]/85 px-3 py-2 text-sm text-white"
                >
                  <option value="main_dining">Main Dining Room</option>
                  <option value="window">Torquay Road Window Table</option>
                  <option value="quiet_corner">Quiet Corner Booth</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="occasion">Occasion (Optional)</Label>
                <Input
                  id="occasion"
                  placeholder="Birthday, Anniversary, Family Dinner..."
                  {...register("occasion")}
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="dietaryNotes">
                  Allergies or Special Requests (Optional)
                </Label>
                <Textarea
                  id="dietaryNotes"
                  placeholder="Highchair needed, nut allergy, wheelchair access..."
                  {...register("dietaryNotes")}
                />
              </div>
            </CardContent>
          </Card>

          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={wednesdaySelected}
          >
            {wednesdaySelected
              ? "Wednesdays Closed — Choose Another Date"
              : `Confirm Table for ${selectedTimeSlot} on ${selectedDate}`}
          </Button>
        </form>

        {/* Sidebar Info */}
        <div className="lg:col-span-4 space-y-5">
          <Card className="border-[#F0A010]/45">
            <CardHeader>
              <CardTitle className="text-lg">Dining Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-[#D4D2E0]">
              <div className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[#F0A010] shrink-0 mt-1" />
                <div>
                  <p className="font-semibold text-white">Location</p>
                  <p>{RESTAURANT_INFO.address}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="h-4 w-4 text-[#F0A010] shrink-0 mt-1" />
                <div>
                  <p className="font-semibold text-white">Service Times</p>
                  <p>Lunch: 11:30am – 2:00pm</p>
                  <p>Evening: 5:30pm – 10:30pm</p>
                  <p className="text-red-400 font-semibold mt-1">
                    Closed every Wednesday
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Phone className="h-4 w-4 text-[#F0A010] shrink-0 mt-1" />
                <div>
                  <p className="font-semibold text-white">
                    Parties of 10+ Guests?
                  </p>
                  <p>
                    Call us directly on{" "}
                    <a
                      href={RESTAURANT_INFO.phoneHref}
                      className="text-[#F0A010] underline"
                    >
                      {RESTAURANT_INFO.phone}
                    </a>{" "}
                    for group banquets.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
