"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CalendarCheck,
  Clock,
  MapPin,
  Phone,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RESTAURANT_INFO } from "@/lib/restaurant";
import { useAppStore } from "@/store/useAppStore";

function BookingConfirmationContent() {
  const searchParams = useSearchParams();
  const bookings = useAppStore((s) => s.bookings);
  const lastBookingRef = useAppStore((s) => s.lastBookingRef);

  const refParam = searchParams.get("ref") ?? lastBookingRef;
  const booking =
    bookings.find((b) => b.reference === refParam) ?? bookings[0];

  if (!booking) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
        <h1 className="font-sans text-3xl font-bold text-white">
          No Booking Found
        </h1>
        <Link href="/booking">
          <Button>Make a Reservation</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-14 space-y-6">
      <div className="text-center space-y-3">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-emerald-500/40 bg-emerald-500/15 text-emerald-400">
          <CalendarCheck className="h-9 w-9" />
        </div>
        <Badge variant="default">Table Reserved</Badge>
        <h1 className="font-sans text-4xl font-bold text-white">
          See You Soon, {booking.name.split(" ")[0]}!
        </h1>
        <p className="text-[#D4D2E0]">
          Booking Reference:{" "}
          <span className="font-mono font-bold text-[#F0A010]">
            {booking.reference}
          </span>
        </p>
      </div>

      <Card className="border-[#F0A010]/45">
        <CardHeader>
          <CardTitle>Reservation Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <div className="grid gap-4 sm:grid-cols-2 rounded-xl border border-[#3E3B59] bg-[#202038]/85 p-4">
            <div className="flex items-start gap-2.5">
              <Clock className="h-4 w-4 text-[#F0A010] mt-0.5" />
              <div>
                <p className="text-xs text-[#C8C6D4]">Date &amp; Time</p>
                <p className="font-semibold text-white">
                  {booking.date} at {booking.timeSlot}
                </p>
                <p className="text-xs text-[#C8C6D4] capitalize">
                  {booking.service} Service
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Users className="h-4 w-4 text-[#F0A010] mt-0.5" />
              <div>
                <p className="text-xs text-[#C8C6D4]">Party &amp; Seating</p>
                <p className="font-semibold text-white">
                  {booking.guests} {booking.guests === 1 ? "Guest" : "Guests"}
                </p>
                <p className="text-xs text-[#C8C6D4] capitalize">
                  {booking.seatingPreference.replace("_", " ")}
                </p>
              </div>
            </div>
          </div>

          {booking.dietaryNotes && (
            <p className="text-[#D4D2E0]">
              <strong className="text-[#F7D7A8]">Notes:</strong>{" "}
              {booking.dietaryNotes}
            </p>
          )}

          <div className="flex items-start gap-2 text-[#D4D2E0]">
            <MapPin className="h-4 w-4 text-[#F0A010] shrink-0 mt-0.5" />
            <span>{RESTAURANT_INFO.address}</span>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/menu" className="flex-1">
              <Button className="w-full">Preview the Menu</Button>
            </Link>
            <Link href="/">
              <Button variant="outline">Back to Home</Button>
            </Link>
          </div>

          <p className="text-center text-xs text-[#C8C6D4] flex items-center justify-center gap-1.5 pt-2">
            <Phone className="h-3.5 w-3.5 text-[#F0A010]" />
            Running late or need to change party size? Call {RESTAURANT_INFO.phone}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export default function BookingConfirmationPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-2xl px-4 py-16 text-center text-[#C8C6D4]">
          Loading reservation...
        </div>
      }
    >
      <BookingConfirmationContent />
    </Suspense>
  );
}
