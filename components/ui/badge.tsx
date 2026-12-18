import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-sm px-2.5 py-0.5 text-[11px] font-medium tracking-wider uppercase transition-colors",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground",
        gold: "bg-surface text-gold-deep border border-border",
        outline: "border border-input text-muted-foreground",
        success:
          "bg-success-bg text-success-fg border border-success-border",
        warning:
          "bg-warning-bg text-warning-fg border border-warning-border",
        danger: "bg-danger-bg text-danger-fg border border-danger-border",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export type BadgeProps = React.HTMLAttributes<HTMLSpanElement> &
  VariantProps<typeof badgeVariants>;

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
