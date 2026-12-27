"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  Flame,
  MapPin,
  Menu,
  Phone,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { getServiceStatus, RESTAURANT_INFO } from "@/lib/restaurant";
import { useCartStore } from "@/store/useCartStore";
import { useAppStore } from "@/store/useAppStore";
import { cn } from "@/lib/utils";

const PUBLIC_LINKS = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Menu" },
  { href: "/offers", label: "Set Meal & Offers" },
  { href: "/booking", label: "Book Table" },
  { href: "/track-order", label: "Track Order" },
  { href: "/reviews", label: "Reviews" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const items = useCartStore((s) => s.items);
  const currentUser = useAppStore((s) => s.currentUser);
  const hydrateSession = useAppStore((s) => s.hydrateSession);

  useEffect(() => {
    setMounted(true);
    void hydrateSession();
  }, [hydrateSession]);

  const cartCount = mounted
    ? items.reduce((sum, item) => sum + item.quantity, 0)
    : 0;
  const service = getServiceStatus();

  return (
    <header className="sticky top-0 z-40 border-b border-[#3E3B59] bg-[#19182B]/95 backdrop-blur-md">
      {/* Top Info Strip: compact on mobile, detailed on desktop */}
      <div className="border-b border-[#3E3B59] bg-[#202038] px-3 sm:px-4 py-1.5 text-xs text-[#E4E2F0]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex items-center gap-1.5 font-medium text-white truncate">
              <span
                className={cn(
                  "h-2 w-2 shrink-0 rounded-full",
                  service.isOpen ? "bg-emerald-400 animate-pulse" : "bg-[#F0A010]"
                )}
              />
              <span className="truncate">{service.label}</span>
            </span>
            <span className="hidden lg:inline-flex items-center gap-1 text-[#C8C6D4]">
              <MapPin className="h-3.5 w-3.5 text-[#F0A010]" />
              {RESTAURANT_INFO.address}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <a
              href={RESTAURANT_INFO.phoneHref}
              className="inline-flex items-center gap-1 text-white hover:text-[#F0A010] font-bold"
            >
              <Phone className="h-3.5 w-3.5 text-[#F0A010]" />
              <span>{RESTAURANT_INFO.phone}</span>
            </a>
            <span className="hidden sm:inline rounded bg-[#E85008] px-2 py-0.5 text-[11px] font-semibold text-white">
              Closed Wed
            </span>
            <span className="hidden xl:inline text-[#F7D7A8] font-medium">
              £1 Delivery (&gt;£15, 3 mi) • £3.50 Torquay • Last Delivery 10pm
            </span>
          </div>
        </div>
      </div>

      {/* Main Nav */}
      <div className="mx-auto flex h-14 sm:h-16 max-w-7xl items-center justify-between px-3 sm:px-4">
        <Link href="/" className="flex items-center gap-2 sm:gap-2.5 group min-w-0">
          <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-lg bg-[#F0A010] text-[#19182B] shadow-md shadow-black/30 transition-transform group-hover:scale-105">
            <Flame className="h-5 w-5 fill-[#19182B]" />
          </div>
          <div className="min-w-0">
            <span className="block text-lg sm:text-xl font-extrabold tracking-tight text-[#F0A010] leading-none">
              Tandoori <span className="text-white">nights</span>
            </span>
            <p className="text-[10px] sm:text-[11px] font-medium uppercase tracking-wider text-[#F7D7A8] mt-0.5 truncate">
              Preston • Paignton
            </p>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden lg:flex items-center gap-1">
          {PUBLIC_LINKS.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#F0A010]/15 text-[#FFD16E] font-semibold"
                    : "text-[#D4D2E0] hover:bg-[#292742] hover:text-white"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {mounted && currentUser ? (
            <Link href="/profile" className="hidden sm:block">
              <Button variant="outline" size="sm" className="gap-1.5">
                <User className="h-3.5 w-3.5 text-[#F0A010]" />
                <span className="max-w-[100px] truncate">
                  {currentUser.name.split(" ")[0]}
                </span>
              </Button>
            </Link>
          ) : (
            <Link href="/login" className="hidden sm:block">
              <Button variant="outline" size="sm">
                Sign In
              </Button>
            </Link>
          )}

          <Link href="/cart">
            <Button size="sm" className="relative h-9 px-3">
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden xs:inline sm:inline">Basket</span>
              {cartCount > 0 && (
                <span className="ml-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#E85008] px-1.5 text-[11px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </Button>
          </Link>

          <button
            type="button"
            aria-label="Toggle Menu"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#3E3B59] text-white hover:bg-[#292742] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#3E3B59] bg-[#202038] px-4 py-4 lg:hidden max-h-[80dvh] overflow-y-auto">
          <div className="grid gap-1">
            {PUBLIC_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "rounded-lg px-3.5 py-2.5 text-sm font-medium",
                  pathname === link.href
                    ? "bg-[#F0A010]/15 text-[#FFD16E] font-semibold"
                    : "text-[#E4E2F0] hover:bg-[#292742]"
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="mt-4 border-t border-[#3E3B59] pt-4 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C8C6D4]">
              Your Account
            </p>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <Link
                href="/orders"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg border border-[#3E3B59] bg-[#292742] px-3 py-2.5 text-center text-white font-medium"
              >
                My Orders
              </Link>
              {mounted && currentUser ? (
                <Link
                  href="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg border border-[#3E3B59] bg-[#292742] px-3 py-2.5 text-center text-white font-medium"
                >
                  My Profile
                </Link>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg border border-[#F0A010]/50 bg-[#F0A010]/15 px-3 py-2.5 text-center text-[#FFD16E] font-medium"
                >
                  Sign In
                </Link>
              )}
            </div>

            <div className="flex items-center justify-between pt-1 text-xs text-[#C8C6D4]">
              <Link
                href="/booking"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center gap-1.5 text-[#F0A010] font-semibold"
              >
                <CalendarDays className="h-3.5 w-3.5" /> Book a Table (Closed Wed)
              </Link>
              <Link href="/help" onClick={() => setMobileOpen(false)}>
                Help &amp; FAQ
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
