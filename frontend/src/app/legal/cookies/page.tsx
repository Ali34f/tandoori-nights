import { Cookie } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function CookiesPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 space-y-6">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 text-[#F0A010] text-xs font-semibold uppercase tracking-widest">
          <Cookie className="h-4 w-4" /> Legal
        </div>
        <h1 className="font-sans text-4xl font-bold text-white">
          Cookie Policy
        </h1>
        <p className="text-sm text-[#C8C6D4]">
          How Tandoori Nights uses essential browser storage and cookies.
        </p>
      </div>

      <Card className="border-[#3E3B59]">
        <CardHeader>
          <CardTitle>Essential Storage Only (Frontend Build)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-[#D4D2E0] leading-relaxed">
          <p>
            Tandoori Nights uses essential local storage keys (
            <code className="text-[#F0A010]">tandoori-nights-cart-v1</code> and{" "}
            <code className="text-[#F0A010]">tandoori-nights-app-v1</code>) solely to keep
            your basket items, free rice/naan selections, delivery zone, and session state
            intact between page visits.
          </p>
          <p>
            We do not use third-party advertising trackers. When Stripe and Supabase are
            connected in Phase 2, strictly necessary authentication and fraud-prevention
            cookies will be documented here.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
