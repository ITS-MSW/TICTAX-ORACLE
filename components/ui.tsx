import type * as React from "react";
import { cn } from "@/lib/utils";

export function Button({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"button"> & {
  variant?: "default" | "outline" | "ghost";
}) {
  const styles = {
    default:
      "border-primary bg-primary text-primary-foreground hover:bg-primary/88",
    outline: "border-input bg-card text-foreground hover:bg-accent",
    ghost: "border-transparent text-foreground hover:bg-accent",
  }[variant];
  return (
    <button
      className={cn(
        "focus-ring inline-flex h-8 cursor-pointer items-center justify-center rounded-md border px-3 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50",
        styles,
        className,
      )}
      {...props}
    />
  );
}

export function Input({ className, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      className={cn(
        "field-control h-8 w-full px-2.5 text-sm text-foreground placeholder:text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

export function Select({
  className,
  ...props
}: React.ComponentProps<"select">) {
  return (
    <select
      className={cn(
        "field-control h-8 w-full px-2.5 text-sm text-foreground",
        className,
      )}
      {...props}
    />
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium">{label}</span>
      {children}
    </label>
  );
}

export function Card({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "rounded-xl border bg-card p-4 text-card-foreground shadow-xs",
        className,
      )}
      {...props}
    />
  );
}

export function Alert({
  children,
  tone = "error",
}: {
  children: React.ReactNode;
  tone?: "error" | "ok";
}) {
  return (
    <div
      role="alert"
      className={cn(
        "rounded-xl border px-3.5 py-3 text-sm",
        tone === "error"
          ? "border-destructive/32 bg-destructive/4 text-destructive-foreground"
          : "border-success/32 bg-success/4 text-success-foreground",
      )}
    >
      {children}
    </div>
  );
}

export function Table({ className, ...props }: React.ComponentProps<"table">) {
  return (
    <div className="relative w-full overflow-x-auto">
      <table className={cn("w-full text-sm", className)} {...props} />
    </div>
  );
}

export function Th({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      className={cn(
        "h-8 whitespace-nowrap border-b px-3 text-left text-xs font-medium text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

export function Td({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td
      className={cn("whitespace-nowrap border-b px-3 py-2.5", className)}
      {...props}
    />
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return (
    <p className="px-4 py-8 text-center text-sm text-muted-foreground">
      {children}
    </p>
  );
}

export function TypeBadge({ type }: { type: string }) {
  const revenu = type === "REVENU";
  return (
    <span
      className={
        revenu
          ? "rounded-md bg-success/10 px-2 py-0.5 text-xs font-medium text-success-foreground"
          : "rounded-md bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive-foreground"
      }
    >
      {type === "REVENU" ? "Revenu" : type === "DEPENSE" ? "Dépense" : type}
    </span>
  );
}
