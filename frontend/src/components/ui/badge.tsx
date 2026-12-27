import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default:
          "border-[#F0A010]/50 bg-[#F0A010]/15 text-[#FFD16E]",
        crimson:
          "border-[#E85008]/60 bg-[#E85008]/20 text-[#FFBA92]",
        veg:
          "border-emerald-400/45 bg-emerald-500/15 text-emerald-300",
        secondary:
          "border-[#49456E] bg-[#33304F] text-[#E6E4F0]",
        outline:
          "border-[#49456E] text-[#D8D6E6]",
        warning:
          "border-[#E85008]/50 bg-[#E85008]/15 text-[#FFD16E]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
