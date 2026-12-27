"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  KeyRound,
  LogOut,
  MapPin,
  Package,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { inferZoneFromPostcode, RESTAURANT_INFO } from "@/lib/restaurant";
import { useAppStore } from "@/store/useAppStore";

const profileSchema = z.object({
  name: z.string().min(2, "Name is required"),
  phone: z.string().min(8, "Valid UK phone required"),
  defaultAddress: z.string().min(4, "Address is required"),
  defaultPostcode: z.string().min(4, "Postcode is required"),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(6, "New password must be at least 6 characters"),
});

type ProfileValues = z.infer<typeof profileSchema>;
type PasswordValues = z.infer<typeof passwordSchema>;

export default function ProfilePage() {
  const router = useRouter();
  const currentUser = useAppStore((s) => s.currentUser);
  const authHydrated = useAppStore((s) => s.authHydrated);
  const saveProfile = useAppStore((s) => s.saveProfile);
  const logout = useAppStore((s) => s.logout);

  const [saved, setSaved] = useState(false);
  const [profileErr, setProfileErr] = useState<string | null>(null);
  const [pwMsg, setPwMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    values: {
      name: currentUser?.name ?? "",
      phone: currentUser?.phone ?? "",
      defaultAddress: currentUser?.defaultAddress ?? "",
      defaultPostcode: currentUser?.defaultPostcode ?? "",
    },
  });

  const pwForm = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
  });

  if (!authHydrated) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center text-[#C8C6D4]">
        Loading your profile...
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
        <h1 className="font-sans text-3xl font-bold text-white">
          Not Signed In
        </h1>
        <p className="text-[#C8C6D4]">
          Sign in to manage your Tandoori Nights profile.
        </p>
        <Link href="/login">
          <Button>Sign In</Button>
        </Link>
      </div>
    );
  }

  const postcodeVal = watch("defaultPostcode");
  const detectedZone =
    inferZoneFromPostcode(postcodeVal) ?? currentUser.deliveryZone;

  const onSubmit = async (data: ProfileValues) => {
    setProfileErr(null);
    setSaved(false);
    const res = await saveProfile({
      name: data.name,
      phone: data.phone,
      defaultAddress: data.defaultAddress,
      defaultPostcode: data.defaultPostcode.toUpperCase(),
    });
    if (!res.ok) {
      setProfileErr(res.error || "Failed to update profile");
      return;
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const onPasswordSubmit = async (data: PasswordValues) => {
    setPwMsg(null);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      const json = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setPwMsg({ ok: false, text: json.error || "Failed to change password" });
        return;
      }
      setPwMsg({ ok: true, text: json.message || "Password updated" });
      pwForm.reset();
    } catch {
      setPwMsg({ ok: false, text: "Network error changing password" });
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:py-12 space-y-6 sm:space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#F0A010]/45 bg-[#292742] text-[#F0A010]">
            <User className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <h1 className="font-sans text-2xl sm:text-3xl font-bold text-white truncate">
              {currentUser.name}
            </h1>
            <p className="text-xs sm:text-sm text-[#C8C6D4] truncate">
              {currentUser.email}
            </p>
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={async () => {
            await logout();
            router.push("/login");
            router.refresh();
          }}
          className="gap-1.5 w-fit"
        >
          <LogOut className="h-4 w-4" /> Sign Out
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-12">
        <div className="md:col-span-8 space-y-6">
          <Card className="border-[#3E3B59]">
            <CardHeader>
              <CardTitle>Saved Delivery Details</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="p-name">Full Name</Label>
                    <Input id="p-name" {...register("name")} />
                    {errors.name && (
                      <p className="text-xs text-red-400">
                        {errors.name.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="p-phone">Phone Number</Label>
                    <Input id="p-phone" {...register("phone")} />
                    {errors.phone && (
                      <p className="text-xs text-red-400">
                        {errors.phone.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="p-address">Default Delivery Address</Label>
                  <Input id="p-address" {...register("defaultAddress")} />
                  {errors.defaultAddress && (
                    <p className="text-xs text-red-400">
                      {errors.defaultAddress.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="p-postcode">Postcode</Label>
                  <Input id="p-postcode" {...register("defaultPostcode")} />
                  <p className="text-xs text-[#F0A010] flex items-start sm:items-center gap-1.5 pt-1">
                    <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5 sm:mt-0" />
                    <span>
                      Delivery Zone:{" "}
                      {RESTAURANT_INFO.deliveryFees[detectedZone].label} (£
                      {RESTAURANT_INFO.deliveryFees[detectedZone].fee.toFixed(2)})
                    </span>
                  </p>
                </div>

                {profileErr && (
                  <div className="flex items-center gap-2 text-xs text-red-400">
                    <AlertCircle className="h-4 w-4" /> {profileErr}
                  </div>
                )}

                {saved && (
                  <div className="flex items-center gap-2 text-xs text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" /> Profile saved to backend!
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full sm:w-auto"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Saving..." : "Save Profile Changes"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="border-[#3E3B59]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <KeyRound className="h-4 w-4 text-[#F0A010]" />
                Change Password
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={pwForm.handleSubmit(onPasswordSubmit)}
                className="space-y-4"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="cur-pw">Current Password</Label>
                    <Input
                      id="cur-pw"
                      type="password"
                      {...pwForm.register("currentPassword")}
                    />
                    {pwForm.formState.errors.currentPassword && (
                      <p className="text-xs text-red-400">
                        {pwForm.formState.errors.currentPassword.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="new-pw">New Password</Label>
                    <Input
                      id="new-pw"
                      type="password"
                      {...pwForm.register("newPassword")}
                    />
                    {pwForm.formState.errors.newPassword && (
                      <p className="text-xs text-red-400">
                        {pwForm.formState.errors.newPassword.message}
                      </p>
                    )}
                  </div>
                </div>

                {pwMsg && (
                  <p
                    className={`text-xs ${
                      pwMsg.ok ? "text-emerald-400" : "text-red-400"
                    }`}
                  >
                    {pwMsg.text}
                  </p>
                )}

                <Button
                  type="submit"
                  variant="secondary"
                  disabled={pwForm.formState.isSubmitting}
                >
                  {pwForm.formState.isSubmitting
                    ? "Updating..."
                    : "Update Password"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        <Card className="border-[#3E3B59] md:col-span-4 h-fit">
          <CardHeader>
            <CardTitle className="text-base">Quick Shortcuts</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2.5">
            <Link href="/orders">
              <Button variant="outline" className="w-full justify-start gap-2">
                <Package className="h-4 w-4 text-[#F0A010]" />
                My Order History
              </Button>
            </Link>
            <Link href="/track-order">
              <Button variant="outline" className="w-full justify-start gap-2">
                <MapPin className="h-4 w-4 text-[#F0A010]" />
                Track Live Order
              </Button>
            </Link>
            <Link href="/booking">
              <Button variant="outline" className="w-full justify-start gap-2">
                <CalendarDays className="h-4 w-4 text-[#F0A010]" />
                Book a Table
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
