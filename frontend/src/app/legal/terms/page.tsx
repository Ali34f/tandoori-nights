import { FileText } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RESTAURANT_INFO } from "@/lib/restaurant";

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 space-y-6">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 text-[#F0A010] text-xs font-semibold uppercase tracking-widest">
          <FileText className="h-4 w-4" /> Legal
        </div>
        <h1 className="font-sans text-4xl font-bold text-white">
          Terms &amp; Conditions
        </h1>
        <p className="text-sm text-[#C8C6D4]">
          Tandoori Nights • {RESTAURANT_INFO.address} • Tel: {RESTAURANT_INFO.phone}
        </p>
      </div>

      <Card className="border-[#3E3B59]">
        <CardHeader>
          <CardTitle>1. Ordering, Delivery &amp; Minimum Spend</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-[#D4D2E0] leading-relaxed">
          <p>
            • Delivery is available on orders of <strong>£15.00 or more</strong>: £1.00
            within 3 miles (Preston &amp; Paignton) and £3.50 for Torquay addresses.
          </p>
          <p>
            • Last delivery order is accepted at <strong>10:00pm</strong>; collection and
            dine-in run until 10:30pm. Tandoori Nights is <strong>closed every Wednesday</strong>.
          </p>
        </CardContent>
      </Card>

      <Card className="border-[#3E3B59]">
        <CardHeader>
          <CardTitle>2. Free Main Meal Accompaniments &amp; Offers</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-[#D4D2E0] leading-relaxed">
          <p>
            • Eligible main meals include one free Boiled Rice, Pilau Rice, or Plain Naan.
            Upgrades to Garlic, Peshwari, Keema, Cheese Naan, or speciality fried rices are
            charged at £1.95.
          </p>
          <p>
            • The 10% collection discount applies on collection orders over £20.00 and
            excludes the £15.95 Set Meal and Banquet Set Meals.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
