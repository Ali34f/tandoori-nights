import Link from "next/link";
import { HelpCircle, Phone } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RESTAURANT_INFO } from "@/lib/restaurant";

const FAQS = [
  {
    q: "What are your opening hours and which day are you closed?",
    a: "We are open 6 days a week (Monday, Tuesday, Thursday, Friday, Saturday, Sunday) for Lunch (11:30am – 2:00pm) and Evening service (5:30pm – 10:30pm). We are CLOSED every Wednesday.",
  },
  {
    q: "How much is delivery and what is the last delivery time?",
    a: "Delivery is £1.00 on orders over £15.00 within 3 miles (Preston, Paignton, Goodrington). Delivery to Torquay (TQ1/TQ2) is £3.50 on orders over £15.00. Last delivery order is 10:00pm (collection remains open until 10:30pm).",
  },
  {
    q: "Which dishes include FREE Boiled/Pilau Rice or Plain Naan?",
    a: "All Main Meals (Tandoori Specialties, House Specialities, Traditional Curries, Balti Dishes, Seafood Specials, and Vegetarian Mains) include FREE Boiled Rice, Pilau Rice, or Plain Naan. You can upgrade to Garlic, Peshwari, Keema, or Cheese Naan, or Special/Mushroom/Egg Fried Rice for £1.95.",
  },
  {
    q: "What is included in the £15.95 Set Meal?",
    a: "Our £15.95 Set Meal (For 1) includes 1 Poppadom & Mint Sauce, Onion Bhaji starter, your choice of Chicken, Lamb, or Veg Curry, Bombay Aloo side dish, Pilau Rice or Plain Naan, and a chilled soft drink can.",
  },
  {
    q: "Do you offer a collection discount?",
    a: "Yes! Enjoy 10% off collection orders over £20.00 (excludes Set Meals). This discount applies automatically when you choose Collection in your basket.",
  },
  {
    q: "How do I report food allergies or dietary requirements?",
    a: "Please inspect our 14 Allergens Matrix before ordering, add notes in the dish customiser or checkout form, and call 01803 522364 for severe allergies before placing your order.",
  },
];

export default function HelpPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 space-y-8">
      <div className="space-y-2 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#F0A010]/45 bg-[#292742] text-[#F0A010]">
          <HelpCircle className="h-6 w-6" />
        </div>
        <h1 className="font-sans text-4xl font-bold text-white">
          Help &amp; Frequently Asked Questions
        </h1>
        <p className="text-[#C8C6D4]">
          Everything you need to know about ordering, delivery zones, set meals, and dining in.
        </p>
      </div>

      <Card className="border-[#3E3B59]">
        <CardHeader>
          <CardTitle>Common Questions</CardTitle>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible className="w-full">
            {FAQS.map((faq, idx) => (
              <AccordionItem key={idx} value={`faq-${idx}`}>
                <AccordionTrigger>{faq.q}</AccordionTrigger>
                <AccordionContent className="leading-relaxed">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#F0A010]/45 bg-[#292742]/85 p-6">
        <div>
          <h3 className="font-sans text-lg font-semibold text-white">
            Still need help with an order or allergy?
          </h3>
          <p className="text-sm text-[#C8C6D4]">
            Speak directly with our team at 286 Torquay Road, Preston, Paignton.
          </p>
        </div>
        <div className="flex gap-3">
          <a href={RESTAURANT_INFO.phoneHref}>
            <Button className="gap-2">
              <Phone className="h-4 w-4" /> Call {RESTAURANT_INFO.phone}
            </Button>
          </a>
          <Link href="/legal/allergens">
            <Button variant="outline">Allergen Guide</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
