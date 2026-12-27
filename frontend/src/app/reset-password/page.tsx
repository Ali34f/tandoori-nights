"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertCircle, CheckCircle2, KeyRound } from "lucide-react";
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

const requestSchema = z.object({
  email: z.string().email("Please enter your account email address"),
});

const confirmSchema = z.object({
  token: z.string().min(6, "Enter the reset token"),
  newPassword: z.string().min(6, "Password must be at least 6 characters"),
});

type RequestValues = z.infer<typeof requestSchema>;
type ConfirmValues = z.infer<typeof confirmSchema>;

export default function ResetPasswordPage() {
  const [step, setStep] = useState<"request" | "confirm" | "done">("request");
  const [sentTo, setSentTo] = useState<string>("");
  const [previewToken, setPreviewToken] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const requestForm = useForm<RequestValues>({
    resolver: zodResolver(requestSchema),
  });

  const confirmForm = useForm<ConfirmValues>({
    resolver: zodResolver(confirmSchema),
  });

  const onRequestSubmit = async (data: RequestValues) => {
    setErrorMsg(null);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: data.email }),
      });
      const json = (await res.json()) as {
        resetToken?: string;
        error?: string;
      };
      if (!res.ok) {
        setErrorMsg(json.error || "Could not create reset token");
        return;
      }
      setSentTo(data.email);
      if (json.resetToken) {
        setPreviewToken(json.resetToken);
        confirmForm.setValue("token", json.resetToken);
      }
      setStep("confirm");
    } catch {
      setErrorMsg("Network error requesting password reset");
    }
  };

  const onConfirmSubmit = async (data: ConfirmValues) => {
    setErrorMsg(null);
    try {
      const res = await fetch("/api/auth/reset-password/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setErrorMsg(json.error || "Invalid or expired reset token");
        return;
      }
      setStep("done");
    } catch {
      setErrorMsg("Network error confirming password reset");
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:py-16">
      <Card className="border-[#F0A010]/45">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#F0A010]/45 bg-[#292742] text-[#F0A010]">
            <KeyRound className="h-6 w-6" />
          </div>
          <CardTitle className="text-2xl">Reset Password</CardTitle>
          <CardDescription>
            {step === "request"
              ? "Enter your account email to generate a 15-minute reset token."
              : step === "confirm"
                ? `Enter the reset token for ${sentTo} and choose a new password.`
                : "Your password has been updated."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {step === "done" ? (
            <div className="space-y-4 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
              <p className="text-sm text-[#E4E2F0]">
                Password updated for{" "}
                <strong className="text-[#F0A010]">{sentTo}</strong>. You can now
                sign in with your new password.
              </p>
              <Link href="/login" className="block">
                <Button className="w-full">Go to Sign In</Button>
              </Link>
            </div>
          ) : step === "confirm" ? (
            <form
              onSubmit={confirmForm.handleSubmit(onConfirmSubmit)}
              className="space-y-4"
            >
              {previewToken && (
                <div className="rounded-lg border border-[#F0A010]/45 bg-[#202038] p-3 text-xs text-[#F7D7A8]">
                  <p className="font-semibold">Dev Reset Token Preview:</p>
                  <p className="font-mono mt-1 text-white break-all">
                    {previewToken}
                  </p>
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="reset-token">Reset Token</Label>
                <Input
                  id="reset-token"
                  placeholder="rst-..."
                  {...confirmForm.register("token")}
                />
                {confirmForm.formState.errors.token && (
                  <p className="text-xs text-red-400">
                    {confirmForm.formState.errors.token.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="reset-new-pw">New Password</Label>
                <Input
                  id="reset-new-pw"
                  type="password"
                  {...confirmForm.register("newPassword")}
                />
                {confirmForm.formState.errors.newPassword && (
                  <p className="text-xs text-red-400">
                    {confirmForm.formState.errors.newPassword.message}
                  </p>
                )}
              </div>

              {errorMsg && (
                <div className="flex items-center gap-2 rounded-lg border border-red-500/40 bg-red-950/40 px-3 py-2 text-xs text-red-200">
                  <AlertCircle className="h-4 w-4 text-red-400 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={confirmForm.formState.isSubmitting}
              >
                {confirmForm.formState.isSubmitting
                  ? "Updating Password..."
                  : "Confirm New Password"}
              </Button>
            </form>
          ) : (
            <form
              onSubmit={requestForm.handleSubmit(onRequestSubmit)}
              className="space-y-4"
            >
              <div className="space-y-1.5">
                <Label htmlFor="reset-email">Email Address</Label>
                <Input
                  id="reset-email"
                  type="email"
                  placeholder="oliver@example.com"
                  {...requestForm.register("email")}
                />
                {requestForm.formState.errors.email && (
                  <p className="text-xs text-red-400">
                    {requestForm.formState.errors.email.message}
                  </p>
                )}
              </div>

              {errorMsg && (
                <div className="flex items-center gap-2 rounded-lg border border-red-500/40 bg-red-950/40 px-3 py-2 text-xs text-red-200">
                  <AlertCircle className="h-4 w-4 text-red-400 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={requestForm.formState.isSubmitting}
              >
                {requestForm.formState.isSubmitting
                  ? "Generating Token..."
                  : "Send Reset Token"}
              </Button>
              <div className="text-center">
                <Link
                  href="/login"
                  className="text-xs text-[#C8C6D4] hover:text-[#F0A010]"
                >
                  Return to Sign In
                </Link>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
