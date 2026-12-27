"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, Clock, Mail, MapPin, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { OPENING_HOURS, RESTAURANT_INFO } from "@/lib/restaurant";

const contactSchema = z.object({
  name: z.string().min(2, "Please enter your name"),
  email: z.string().email("Please enter a valid email"),
  phone: z.string().optional(),
  subject: z.string().min(3, "Please enter a subject"),
  message: z.string().min(10, "Please enter your message"),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export default function ContactPage() {
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = () => {
    setSent(true);
    reset();
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 space-y-10">
      <div className="space-y-2">
        <h1 className="font-sans text-4xl font-bold text-white">
          Contact &amp; Find Us
        </h1>
        <p className="text-[#D4D2E0]">
          Located in the heart of Preston, Paignton — easy parking nearby on Torquay Road.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <Card className="border-[#F0A010]/45">
            <CardHeader>
              <CardTitle>Restaurant Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-[#D4D2E0]">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-[#F0A010] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">Address</p>
                  <p>{RESTAURANT_INFO.address}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-[#F0A010] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">Telephone</p>
                  <a
                    href={RESTAURANT_INFO.phoneHref}
                    className="text-[#F0A010] hover:underline font-medium"
                  >
                    {RESTAURANT_INFO.phone}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-[#F0A010] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">Email</p>
                  <p>{RESTAURANT_INFO.email}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-[#3E3B59]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Clock className="h-5 w-5 text-[#F0A010]" />
                Opening Hours
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              {OPENING_HOURS.map((row) => (
                <div
                  key={row.day}
                  className={`flex justify-between rounded-lg px-3 py-2 ${
                    row.closed
                      ? "bg-[#F0A010]/15 text-[#FFD16E] border border-[#F0A010]/40 font-semibold"
                      : "bg-[#202038] text-zinc-200"
                  }`}
                >
                  <span>{row.day}</span>
                  <span>
                    {row.closed ? "CLOSED" : `${row.lunch} & ${row.evening}`}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <Card className="border-[#3E3B59]">
            <CardHeader>
              <CardTitle>Send Us a Message</CardTitle>
            </CardHeader>
            <CardContent>
              {sent ? (
                <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/30 p-6 text-center space-y-3">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
                  <h3 className="font-sans text-xl font-bold text-white">
                    Message Received
                  </h3>
                  <p className="text-sm text-[#D4D2E0]">
                    Thanks for getting in touch! For urgent same-day orders or table
                    changes, please call {RESTAURANT_INFO.phone}.
                  </p>
                  <Button variant="outline" onClick={() => setSent(false)}>
                    Send Another Message
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="c-name">Full Name</Label>
                      <Input id="c-name" {...register("name")} />
                      {errors.name && (
                        <p className="text-xs text-red-400">{errors.name.message}</p>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="c-email">Email</Label>
                      <Input id="c-email" type="email" {...register("email")} />
                      {errors.email && (
                        <p className="text-xs text-red-400">{errors.email.message}</p>
                      )}
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="c-phone">Phone (Optional)</Label>
                      <Input id="c-phone" {...register("phone")} />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="c-subject">Subject</Label>
                      <Input
                        id="c-subject"
                        placeholder="Group booking, allergen enquiry..."
                        {...register("subject")}
                      />
                      {errors.subject && (
                        <p className="text-xs text-red-400">{errors.subject.message}</p>
                      )}
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="c-message">Message</Label>
                    <Textarea id="c-message" {...register("message")} />
                    {errors.message && (
                      <p className="text-xs text-red-400">{errors.message.message}</p>
                    )}
                  </div>
                  <Button type="submit" size="lg">
                    Send Enquiry
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>

          {/* Location Map Card */}
          <Card className="border-[#3E3B59] overflow-hidden">
            <CardContent className="p-0">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-gradient-to-r from-[#292742] to-[#202038] p-6">
                <div className="space-y-1">
                  <p className="font-sans text-lg font-semibold text-white">
                    286 Torquay Road, Preston, Paignton, TQ3 2EU
                  </p>
                  <p className="text-xs text-[#C8C6D4]">
                    Just opposite Preston Green / short walk from Preston Sands beach.
                  </p>
                </div>
                <a
                  href="https://maps.google.com/?q=286+Torquay+Road+Preston+Paignton+TQ3+2EU"
                  target="_blank"
                  rel="noreferrer"
                >
                  <Button variant="outline">Open in Google Maps ↗</Button>
                </a>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
