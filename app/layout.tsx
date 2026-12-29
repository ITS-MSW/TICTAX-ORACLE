import type { Metadata } from "next";
import Link from "next/link";
import { deconnexion } from "@/app/actions";
import { Button } from "@/components/ui";
import { droits } from "@/lib/roles";
import { getSession } from "@/lib/session";
import "./globals.css";

export const metadata: Metadata = {
  title: "TIC-TAX",
  description: "Gestion simple des finances personnelles",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  const d = session ? droits(session.user) : null;

  return (
    <html lang="fr">
      <body>
        <header className="border-b bg-card">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
            <div className="flex items-center gap-4">
              <Link href="/comptes" className="font-medium">
                TIC-TAX
              </Link>
              {session && (
                <nav className="flex gap-3 text-sm text-muted-foreground">
                  <Link href="/comptes">Comptes</Link>
                  <Link href="/transactions">Transactions</Link>
                  <Link href="/budgets">Budgets</Link>
                  {d?.peutVoirAudit && <Link href="/audit">Audit</Link>}
                </nav>
              )}
            </div>
            {session && (
              <form action={deconnexion} className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">
                  {session.user}
                </span>
                <Button variant="outline" type="submit">
                  Déconnexion
                </Button>
              </form>
            )}
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
