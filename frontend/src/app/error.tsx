"use client";

import React from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center justify-center px-4 py-24 text-center space-y-5">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-red-500/40 bg-red-950/40 text-red-400">
        <AlertTriangle className="h-8 w-8" />
      </div>
      <h1 className="font-sans text-3xl font-bold text-white">
        Something Went Wrong in the Kitchen
      </h1>
      <p className="text-sm text-[#C8C6D4]">
        {error?.message || "An unexpected error occurred while loading this page."}
      </p>
      <div className="flex gap-3">
        <Button onClick={reset} className="gap-2">
          <RotateCcw className="h-4 w-4" /> Try Again
        </Button>
        <Link href="/">
          <Button variant="outline">Return Home</Button>
        </Link>
      </div>
    </div>
  );
}
