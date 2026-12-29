"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export function Nav({ voirAudit }: { voirAudit: boolean }) {
  const pathname = usePathname();
  const liens = [
    { href: "/comptes", label: "Comptes" },
    { href: "/transactions", label: "Transactions" },
    { href: "/budgets", label: "Budgets" },
    ...(voirAudit ? [{ href: "/audit", label: "Audit" }] : []),
  ];

  return (
    <nav className="flex gap-1 text-sm">
      {liens.map((lien) => {
        const actif = pathname === lien.href;
        return (
          <Link
            key={lien.href}
            href={lien.href}
            className={cn(
              "rounded-md px-2.5 py-1",
              actif
                ? "bg-accent font-medium text-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-foreground",
            )}
          >
            {lien.label}
          </Link>
        );
      })}
    </nav>
  );
}
