import Link from "next/link";
import { Flame } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center justify-center px-4 py-24 text-center space-y-5">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#F0A010]/45 bg-[#292742] text-[#F0A010]">
        <Flame className="h-8 w-8" />
      </div>
      <p className="font-mono text-sm uppercase tracking-widest text-[#F0A010]">
        404 • Page Not Found
      </p>
      <h1 className="font-sans text-4xl font-bold text-white">
        This Dish Isn&apos;t on the Menu
      </h1>
      <p className="text-[#C8C6D4]">
        The page you&apos;re looking for may have moved or doesn&apos;t exist. Head back to
        Tandoori Nights Preston to browse our menu or book a table.
      </p>
      <div className="flex gap-3">
        <Link href="/">
          <Button>Back to Home</Button>
        </Link>
        <Link href="/menu">
          <Button variant="outline">Browse Menu</Button>
        </Link>
      </div>
    </div>
  );
}
