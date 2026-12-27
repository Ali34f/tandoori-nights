import Link from "next/link";
import { AlertTriangle, Phone, ShieldAlert } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { INITIAL_MENU_ITEMS } from "@/data/menu";
import { RESTAURANT_INFO } from "@/lib/restaurant";

const FOURTEEN_ALLERGENS = [
  { name: "Dairy / Milk", note: "Ghee, butter, cream, yoghurt marinades, paneer, naan" },
  { name: "Tree Nuts (Almonds / Cashews)", note: "Korma, Passanda, Tikka Masala, Butter Chicken, Peshwari Naan" },
  { name: "Gluten (Wheat)", note: "Naan breads, Puri, Samosa pastry, King Prawn Butterfly coating" },
  { name: "Crustaceans", note: "Prawn & King Prawn dishes, Balti Special, Special Biryani, Scampi" },
  { name: "Mustard", note: "Tandoori marinades, mango/mint chutneys, pickled accompaniments" },
  { name: "Eggs", note: "Special Fried Rice, Egg Fried Rice, Biryani omelette garnish, Butterfly batter" },
  { name: "Sulphites", note: "Sultanas in Passanda & Biryani, tamarind/lemon dressings" },
  { name: "Peanuts / Sesame / Soy / Celery / Fish / Lupin / Molluscs", note: "Please ask kitchen staff before ordering if severely allergic" },
];

export default function AllergensPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 space-y-8">
      <div className="space-y-2">
        <Badge variant="crimson">Food Safety &amp; Natasha&apos;s Law</Badge>
        <h1 className="font-sans text-4xl font-bold text-white">
          Allergen &amp; Dietary Guide
        </h1>
        <p className="text-[#D4D2E0] max-w-3xl text-sm">
          Our kitchen handles nuts (almonds, cashews), dairy (ghee, yoghurt, cream), wheat
          flour, mustard, eggs, and crustaceans daily. While we take every precaution, traces
          may be present across shared cooking equipment.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-[#F7D7A8]/45 bg-[#292742] p-5">
        <div className="flex items-start gap-3">
          <AlertTriangle className="h-6 w-6 text-[#F7D7A8] shrink-0 mt-0.5" />
          <div className="text-sm text-zinc-100">
            <p className="font-semibold text-[#F7D7A8]">Food Allergy? Severe Allergy Notice</p>
            <p className="text-zinc-300 text-xs mt-0.5">
              Before placing your order please inform a member of staff if a person in your
              party has a food allergy.
            </p>
          </div>
        </div>
        <a href={RESTAURANT_INFO.phoneHref}>
          <Button className="gap-2 shrink-0">
            <Phone className="h-4 w-4" /> Call {RESTAURANT_INFO.phone}
          </Button>
        </a>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {FOURTEEN_ALLERGENS.map((a) => (
          <Card key={a.name} className="border-[#3E3B59]">
            <CardContent className="p-4 space-y-1">
              <p className="font-semibold text-[#F0A010] flex items-center gap-2 text-sm">
                <ShieldAlert className="h-4 w-4" /> {a.name}
              </p>
              <p className="text-xs text-[#D4D2E0]">{a.note}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-[#3E3B59]">
        <CardHeader>
          <CardTitle>Dish-by-Dish Allergen Reference</CardTitle>
        </CardHeader>
        <CardContent>
          {/* Mobile card list (avoids cramped horizontal table scrolling on phones) */}
          <div className="space-y-3 md:hidden">
            {INITIAL_MENU_ITEMS.map((item) => (
              <div
                key={item.id}
                className="rounded-lg border border-[#3E3B59] bg-[#202038] p-3.5 space-y-1.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold text-sm text-white">{item.name}</p>
                  <span className="text-[11px] text-[#F7D7A8] shrink-0">
                    {item.category}
                  </span>
                </div>
                <p className="text-xs text-[#C8C6D4]">
                  {item.vegan
                    ? "Vegan"
                    : item.vegetarian
                      ? "Vegetarian"
                      : "Meat / Seafood"}
                  {item.glutenFree ? " • Gluten Free" : ""}
                </p>
                <p className="text-xs text-[#FFD16E]">
                  Allergens:{" "}
                  {item.allergens.length > 0
                    ? item.allergens.join(", ")
                    : "None declared"}
                </p>
              </div>
            ))}
          </div>

          {/* Desktop & tablet table */}
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Dish</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Dietary</TableHead>
                  <TableHead>Declared Allergens</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {INITIAL_MENU_ITEMS.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium text-white">
                      {item.name}
                    </TableCell>
                    <TableCell className="text-[#C8C6D4] text-xs">
                      {item.category}
                    </TableCell>
                    <TableCell className="text-xs">
                      {item.vegan
                        ? "Vegan"
                        : item.vegetarian
                          ? "Vegetarian"
                          : "Meat / Seafood"}
                      {item.glutenFree ? " • GF" : ""}
                    </TableCell>
                    <TableCell className="text-xs text-[#D4D2E0]">
                      {item.allergens.length > 0 ? item.allergens.join(", ") : "None declared"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <div>
        <Link href="/menu">
          <Button>Back to Interactive Menu</Button>
        </Link>
      </div>
    </div>
  );
}
