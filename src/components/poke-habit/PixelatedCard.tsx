import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export function PixelatedCard({ className, children, ...props }: { className?: string; children: ReactNode } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "bg-card border-4 border-slate-800 rounded-md shadow-[6px_6px_0px_rgba(30,41,59,0.8)]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
