"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertCircle, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAppStore } from "@/store/useAppStore";

const registerSchema = z
  .object({
    name: z.string().min(2, "Enter your full name"),
    email: z.string().email("Enter a valid email"),
    phone: z.string().min(8, "Enter a valid UK phone number"),
    defaultAddress: z.string().min(4, "Enter your street address"),
    postcode: z.string().min(4, "Enter your postcode (e.g. TQ3 2EU)"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type RegisterValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const registerAccount = useAppStore((s) => s.registerAccount);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterValues) => {
    setServerError(null);
    const result = await registerAccount({
      name: data.name,
      email: data.email,
      phone: data.phone,
      defaultAddress: data.defaultAddress,
      postcode: data.postcode,
      password: data.password,
    });
    if (!result.ok) {
      setServerError(result.error || "Could not create account");
      return;
    }
    router.push("/profile");
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-md px-4 py-10 sm:py-14">
      <Card className="border-[#F0A010]/45">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#F0A010]/45 bg-[#292742] text-[#F0A010]">
            <UserPlus className="h-6 w-6" />
          </div>
          <CardTitle className="text-2xl">Create Customer Account</CardTitle>
          <CardDescription>
            Save your Paignton or Torquay address for faster £1 / £3.50 delivery checkout.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="reg-name">Full Name</Label>
              <Input id="reg-name" {...register("name")} />
              {errors.name && (
                <p className="text-xs text-red-400">{errors.name.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="reg-email">Email Address</Label>
              <Input id="reg-email" type="email" {...register("email")} />
              {errors.email && (
                <p className="text-xs text-red-400">{errors.email.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="reg-address">Street Address</Label>
              <Input
                id="reg-address"
                placeholder="14 Marine Drive, Preston"
                {...register("defaultAddress")}
              />
              {errors.defaultAddress && (
                <p className="text-xs text-red-400">
                  {errors.defaultAddress.message}
                </p>
              )}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="reg-phone">Phone</Label>
                <Input id="reg-phone" {...register("phone")} />
                {errors.phone && (
                  <p className="text-xs text-red-400">{errors.phone.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reg-postcode">Postcode</Label>
                <Input
                  id="reg-postcode"
                  placeholder="TQ3 2EU"
                  {...register("postcode")}
                />
                {errors.postcode && (
                  <p className="text-xs text-red-400">
                    {errors.postcode.message}
                  </p>
                )}
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="reg-pw">Password</Label>
              <Input id="reg-pw" type="password" {...register("password")} />
              {errors.password && (
                <p className="text-xs text-red-400">
                  {errors.password.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="reg-cpw">Confirm Password</Label>
              <Input
                id="reg-cpw"
                type="password"
                {...register("confirmPassword")}
              />
              {errors.confirmPassword && (
                <p className="text-xs text-red-400">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            {serverError && (
              <div className="flex items-center gap-2 rounded-lg border border-red-500/40 bg-red-950/40 px-3 py-2.5 text-xs text-red-200">
                <AlertCircle className="h-4 w-4 text-red-400 shrink-0" />
                <span>{serverError}</span>
              </div>
            )}

            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Creating Account..." : "Create Account"}
            </Button>
          </form>

          <p className="mt-4 text-center text-xs text-[#C8C6D4]">
            Already registered?{" "}
            <Link href="/login" className="text-[#F0A010] hover:underline">
              Sign in
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
