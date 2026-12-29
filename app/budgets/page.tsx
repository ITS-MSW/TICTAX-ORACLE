import { redirect } from "next/navigation";
import { definirBudget } from "@/app/actions";
import {
  Alert,
  Button,
  Card,
  Field,
  Input,
  Select,
  Table,
  Td,
  Th,
} from "@/components/ui";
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
    <div className="flex flex-col gap-4">
      <h1 className="text-lg font-medium">Budgets</h1>
      {(erreur || lectureErreur) && <Alert>{erreur || lectureErreur}</Alert>}
      {ok && <Alert tone="ok">{ok}</Alert>}
      <Card className="p-0">
        <Table>
          <thead>
            <tr>
              <Th>Catégorie</Th>
              <Th>Mois</Th>
              <Th>Année</Th>
              <Th>Maximum</Th>
              <Th>Dépenses</Th>
            </tr>
          </thead>
          <tbody>
            {budgets.map((b) => (
              <tr key={b.ID_BUDGET}>
                <Td>{b.NOM_CATEGORIE}</Td>
                <Td>{b.MOIS}</Td>
                <Td>{b.ANNEE}</Td>
                <Td>{b.MONTANT_MAX}</Td>
                <Td>{b.DEPENSES}</Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>
      {d.peutGerer ? (
        <Card>
          <h2 className="mb-3 font-medium">Définir un budget</h2>
          <form action={definirBudget} className="grid gap-3 sm:grid-cols-5">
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
              <Input name="mois" type="number" min={1} max={12} defaultValue={12} />
            </Field>
            <Field label="Année">
              <Input name="annee" type="number" defaultValue={2026} />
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
