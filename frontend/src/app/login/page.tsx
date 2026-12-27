"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertCircle, Flame, User } from "lucide-react";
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
import { Separator } from "@/components/ui/separator";
import { useAppStore } from "@/store/useAppStore";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginValues = z.infer<typeof loginSchema>;

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/orders";
  const login = useAppStore((s) => s.login);

  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginValues) => {
    setServerError(null);
    const result = await login(data.email, data.password);
    if (!result.ok) {
      setServerError(result.error || "Invalid email or password");
      return;
    }
    router.push(nextPath);
    router.refresh();
  };

  const handleTestAccountLogin = async () => {
    setValue("email", "oliver@example.com");
    setValue("password", "Tandoori123!");
    setServerError(null);
    const result = await login("oliver@example.com", "Tandoori123!");
    if (!result.ok) {
      setServerError(result.error || "Sign in failed");
      return;
    }
    router.push(nextPath);
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-md px-4 py-10 sm:py-14 space-y-6">
      <Card className="border-[#F0A010]/45">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#F0A010] text-zinc-950">
            <Flame className="h-6 w-6 fill-zinc-950" />
          </div>
          <CardTitle className="text-2xl">Sign In to Tandoori Nights</CardTitle>
          <CardDescription>
            Access your saved Paignton delivery address and takeaway order history.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="login-email">Email Address</Label>
              <Input
                id="login-email"
                type="email"
                placeholder="oliver@example.com"
                {...register("email")}
              />
              {errors.email && (
                <p className="text-xs text-red-400">{errors.email.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="login-password">Password</Label>
                <Link
                  href="/reset-password"
                  className="text-xs text-[#F0A010] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <Input
                id="login-password"
                type="password"
                placeholder="••••••••"
                {...register("password")}
              />
              {errors.password && (
                <p className="text-xs text-red-400">{errors.password.message}</p>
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
              className="w-full"
              size="lg"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Signing In..." : "Sign In"}
            </Button>
          </form>

          <Separator />

          <Button
            type="button"
            variant="outline"
            className="w-full gap-2"
            disabled={isSubmitting}
            onClick={handleTestAccountLogin}
          >
            <User className="h-4 w-4 text-[#F0A010]" />
            Sign In with Test Customer (oliver@example.com)
          </Button>

          <p className="text-center text-xs text-[#C8C6D4]">
            New to Tandoori Nights?{" "}
            <Link
              href="/register"
              className="text-[#F0A010] font-medium hover:underline"
            >
              Create an account
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-14 text-center text-[#C8C6D4]">
          Loading sign in...
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
