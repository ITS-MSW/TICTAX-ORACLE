import { redirect } from "next/navigation";
import { definirBudget } from "@/app/actions";
import {
  Alert,
  Button,
  Card,
  Empty,
  Field,
  Input,
  Select,
  Table,
  Td,
  Th,
} from "@/components/ui";
import { formatMad } from "@/lib/format";
import { messageErreur, withDb } from "@/lib/oracle";
import { droits } from "@/lib/roles";
import { getSession } from "@/lib/session";

type Budget = {
  ID_BUDGET: number;
  ID_CATEGORIE: number;
  NOM_CATEGORIE: string;
  MOIS: number;
  ANNEE: number;
  MONTANT_MAX: number;
  DEPENSES: number;
};

type Categorie = { ID_CATEGORIE: number; NOM_CATEGORIE: string };

export default async function BudgetsPage({
  searchParams,
}: {
  searchParams: Promise<{ erreur?: string; ok?: string }>;
}) {
  const session = await getSession();
  if (!session) redirect("/login");
  const { erreur, ok } = await searchParams;
  const d = droits(session.user);
  const maintenant = new Date();

  let budgets: Budget[] = [];
  let categories: Categorie[] = [];
  let lectureErreur = "";
  try {
    const data = await withDb(session.user, session.password, async (conn) => {
      const b = await conn.execute<Budget>(
        `SELECT b.id_budget, b.id_categorie, c.nom_categorie, b.mois, b.annee, b.montant_max
           FROM budgets b
           JOIN categories c ON c.id_categorie = b.id_categorie
          ORDER BY b.annee DESC, b.mois DESC, b.id_budget`,
      );
      const rows = b.rows || [];
      const result: Budget[] = [];
      for (const row of rows) {
        const total = await conn.execute<{ TOTAL: number }>(
          `SELECT pkg_tictax.get_total_depenses_mois(:id, :mois, :annee) AS total FROM dual`,
          { id: row.ID_CATEGORIE, mois: row.MOIS, annee: row.ANNEE },
        );
        result.push({ ...row, DEPENSES: total.rows?.[0]?.TOTAL ?? 0 });
      }
      const cats = await conn.execute<Categorie>(
        "SELECT id_categorie, nom_categorie FROM categories WHERE type_categorie = 'DEPENSE' ORDER BY id_categorie",
      );
      return { budgets: result, categories: cats.rows || [] };
    });
    budgets = data.budgets;
    categories = data.categories;
  } catch (err) {
    lectureErreur = messageErreur(err);
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-lg font-medium">Budgets</h1>
      {(erreur || lectureErreur) && <Alert>{erreur || lectureErreur}</Alert>}
      {ok && <Alert tone="ok">{ok}</Alert>}
      <Card className="p-0">
        {budgets.length === 0 && !lectureErreur ? (
          <Empty>Aucun budget pour le moment.</Empty>
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>Catégorie</Th>
                <Th>Période</Th>
                <Th className="text-right">Maximum</Th>
                <Th className="text-right">Dépenses</Th>
                <Th>Utilisation</Th>
              </tr>
            </thead>
            <tbody>
              {budgets.map((b) => {
                const ratio = b.MONTANT_MAX > 0 ? b.DEPENSES / b.MONTANT_MAX : 0;
                const pct = Math.min(100, Math.round(ratio * 100));
                const depasse = b.DEPENSES > b.MONTANT_MAX;
                return (
                  <tr key={b.ID_BUDGET}>
                    <Td>{b.NOM_CATEGORIE}</Td>
                    <Td>
                      {String(b.MOIS).padStart(2, "0")}/{b.ANNEE}
                    </Td>
                    <Td className="text-right tabular-nums">
                      {formatMad(b.MONTANT_MAX)}
                    </Td>
                    <Td className="text-right tabular-nums">
                      {formatMad(b.DEPENSES)}
                    </Td>
                    <Td>
                      <div className="flex min-w-40 flex-col gap-1">
                        <div className="h-2 overflow-hidden rounded-full bg-muted">
                          <div
                            className={
                              depasse
                                ? "h-full bg-destructive"
                                : "h-full bg-primary"
                            }
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span
                          className={
                            depasse
                              ? "text-xs text-destructive-foreground"
                              : "text-xs text-muted-foreground"
                          }
                        >
                          {depasse ? "Budget dépassé" : `${pct} %`}
                        </span>
                      </div>
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        )}
      </Card>
      {d.peutGerer ? (
        <Card>
          <h2 className="mb-4 font-medium">Définir un budget</h2>
          <form action={definirBudget} className="grid gap-4 sm:grid-cols-5">
            <Field label="Catégorie">
              <Select name="categorie" required>
                {categories.map((c) => (
                  <option key={c.ID_CATEGORIE} value={c.ID_CATEGORIE}>
                    {c.NOM_CATEGORIE}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Mois">
              <Input
                name="mois"
                type="number"
                min={1}
                max={12}
                defaultValue={maintenant.getMonth() + 1}
              />
            </Field>
            <Field label="Année">
              <Input
                name="annee"
                type="number"
                defaultValue={maintenant.getFullYear()}
              />
            </Field>
            <Field label="Montant max">
              <Input name="montant" type="number" step="0.01" required />
            </Field>
            <div className="flex items-end">
              <Button type="submit">Enregistrer</Button>
            </div>
          </form>
        </Card>
      ) : (
        <p className="text-sm text-muted-foreground">
          Ce compte Oracle ne peut pas définir de budget.
        </p>
      )}
    </div>
  );
}
