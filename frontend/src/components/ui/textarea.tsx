import * as React from "react";
import { cn } from "@/lib/utils";

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentProps<"textarea">
>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        "flex min-h-[90px] w-full rounded-md border border-[#3E3B59] bg-[#19182B] px-3 py-2 text-sm text-white ring-offset-background placeholder:text-[#8E8BA6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F0A010]/70 focus-visible:border-[#F0A010] disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

export { Textarea };
