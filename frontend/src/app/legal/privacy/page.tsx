import { Shield } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RESTAURANT_INFO } from "@/lib/restaurant";

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 space-y-6">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 text-[#F0A010] text-xs font-semibold uppercase tracking-widest">
          <Shield className="h-4 w-4" /> Legal
        </div>
        <h1 className="font-sans text-4xl font-bold text-white">
          Privacy Policy
        </h1>
        <p className="text-sm text-[#C8C6D4]">
          Last updated: December 2026 • Tandoori Nights, {RESTAURANT_INFO.address}
        </p>
      </div>

      <Card className="border-[#3E3B59]">
        <CardHeader>
          <CardTitle>1. Data We Collect</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-[#D4D2E0] leading-relaxed">
          <p>
            When you place a takeaway order, book a table, or create an account with
            Tandoori Nights ({RESTAURANT_INFO.address}), we collect only the personal
            information needed to prepare and deliver your meal: your name, telephone
            number, email address, delivery address/postcode, and any dietary or allergen
            notes you provide.
          </p>
          <p>
            Card payments are processed securely by our payment provider (Stripe in
            production); Tandoori Nights never stores your full card number or CVV.
          </p>
        </CardContent>
      </Card>

      <Card className="border-[#3E3B59]">
        <CardHeader>
          <CardTitle>2. How We Use Your Information &amp; UK GDPR Rights</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-[#D4D2E0] leading-relaxed">
          <p>
            We use your details strictly for order fulfilment, table reservations, customer
            support ({RESTAURANT_INFO.phone}), and verifying local delivery zones (Paignton
            3-mile radius vs Torquay).
          </p>
          <p>
            Under UK GDPR, you have the right to access, correct, or request deletion of
            your personal data at any time by contacting {RESTAURANT_INFO.email} or calling{" "}
            {RESTAURANT_INFO.phone}.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
