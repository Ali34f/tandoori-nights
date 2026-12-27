import { Flame, Leaf, ShieldAlert, WheatOff } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Allergen, SpiceLevel } from "@/types";

const SPICE_META: Record<
  SpiceLevel,
  { label: string; flames: number; colorClass: string }
> = {
  none: { label: "No Spice", flames: 0, colorClass: "text-[#C8C6D4]" },
  mild: { label: "Mild", flames: 1, colorClass: "text-[#FFD16E]" },
  medium: { label: "Medium", flames: 2, colorClass: "text-[#F0A010]" },
  hot: { label: "Hot", flames: 3, colorClass: "text-[#F07820]" },
  "very-hot": { label: "Very Hot", flames: 4, colorClass: "text-[#E85008]" },
};

export function SpiceBadge({ level }: { level: SpiceLevel }) {
  if (level === "none") return null;
  const meta = SPICE_META[level];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border border-[#3E3B59] bg-[#202038] px-2 py-0.5 text-xs font-medium ${meta.colorClass}`}
    >
      <span className="flex items-center">
        {Array.from({ length: meta.flames }).map((_, idx) => (
          <Flame key={idx} className="h-3 w-3 fill-current" />
        ))}
      </span>
      {meta.label}
    </span>
  );
}

export function DietaryBadges({
  vegetarian,
  vegan,
  glutenFree,
}: {
  vegetarian?: boolean;
  vegan?: boolean;
  glutenFree?: boolean;
}) {
  return (
    <>
      {vegan ? (
        <Badge variant="veg" className="text-xs">
          <Leaf className="h-3 w-3" /> Vegan
        </Badge>
      ) : vegetarian ? (
        <Badge variant="veg" className="text-xs">
          <Leaf className="h-3 w-3" /> Vegetarian
        </Badge>
      ) : null}
      {glutenFree && (
        <Badge variant="secondary" className="text-xs">
          <WheatOff className="h-3 w-3 text-[#F0A010]" /> GF
        </Badge>
      )}
    </>
  );
}

export function AllergenList({ allergens }: { allergens: Allergen[] }) {
  if (!allergens.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#C8C6D4]">
      <ShieldAlert className="h-3.5 w-3.5 text-[#F7D7A8] shrink-0" />
      <span>Contains: {allergens.join(", ")}</span>
    </div>
  );
}
