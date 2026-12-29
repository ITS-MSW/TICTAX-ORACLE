import { redirect } from "next/navigation";
import { ajouterTransaction } from "@/app/actions";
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

type Transaction = {
  ID_TRANSACTION: number;
  NOM_COMPTE: string;
  NOM_CATEGORIE: string;
  MONTANT: number;
  TYPE_OP: string;
  DESCRIPTION: string;
  DATE_OP: Date;
};

type Option = { ID: number; NOM: string; TYPE?: string };

export default async function TransactionsPage({
  searchParams,
}: {
  searchParams: Promise<{ erreur?: string; ok?: string }>;
}) {
  const session = await getSession();
  if (!session) redirect("/login");
  const { erreur, ok } = await searchParams;
  const d = droits(session.user);

  let transactions: Transaction[] = [];
  let comptes: Option[] = [];
  let categories: Option[] = [];
  let lectureErreur = "";
  try {
    const data = await withDb(session.user, session.password, async (conn) => {
      const t = await conn.execute<Transaction>(
        `SELECT t.id_transaction, c.nom_compte, g.nom_categorie, t.montant,
                t.type_op, t.description, t.date_op
           FROM transactions t
           JOIN comptes c ON c.id_compte = t.id_compte
           JOIN categories g ON g.id_categorie = t.id_categorie
          ORDER BY t.id_transaction DESC`,
      );
      const c = await conn.execute<{ ID_COMPTE: number; NOM_COMPTE: string }>(
        "SELECT id_compte, nom_compte FROM comptes ORDER BY id_compte",
      );
      const g = await conn.execute<{
        ID_CATEGORIE: number;
        NOM_CATEGORIE: string;
        TYPE_CATEGORIE: string;
      }>("SELECT id_categorie, nom_categorie, type_categorie FROM categories ORDER BY id_categorie");
      return {
        transactions: t.rows || [],
        comptes: (c.rows || []).map((r: { ID_COMPTE: number; NOM_COMPTE: string }) => ({
          ID: r.ID_COMPTE,
          NOM: r.NOM_COMPTE,
        })),
        categories: (g.rows || []).map((r: { ID_CATEGORIE: number; NOM_CATEGORIE: string; TYPE_CATEGORIE: string }) => ({
          ID: r.ID_CATEGORIE,
          NOM: r.NOM_CATEGORIE,
          TYPE: r.TYPE_CATEGORIE,
        })),
      };
    });
    transactions = data.transactions;
    comptes = data.comptes;
    categories = data.categories;
  } catch (err) {
    lectureErreur = messageErreur(err);
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-lg font-medium">Transactions</h1>
      {(erreur || lectureErreur) && <Alert>{erreur || lectureErreur}</Alert>}
      {ok && <Alert tone="ok">{ok}</Alert>}
      {d.peutSaisir ? (
        <Card>
          <h2 className="mb-3 font-medium">Nouvelle transaction</h2>
          <form action={ajouterTransaction} className="grid gap-3 sm:grid-cols-2">
            <Field label="Compte">
              <Select name="compte" required>
                {comptes.map((c) => (
                  <option key={c.ID} value={c.ID}>
                    {c.NOM}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Catégorie">
              <Select name="categorie" required>
                {categories.map((c) => (
                  <option key={c.ID} value={c.ID}>
                    {c.NOM} ({c.TYPE})
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Montant">
              <Input name="montant" type="number" step="0.01" required />
            </Field>
            <Field label="Type">
              <Select name="type_op" defaultValue="DEPENSE">
                <option>DEPENSE</option>
                <option>REVENU</option>
              </Select>
            </Field>
            <Field label="Description">
              <Input name="description" />
            </Field>
            <div className="flex items-end">
              <Button type="submit">Ajouter</Button>
            </div>
          </form>
        </Card>
      ) : (
        <p className="text-sm text-muted-foreground">
          Ce compte Oracle peut seulement consulter les transactions.
        </p>
      )}
      <Card className="p-0">
        <Table>
          <thead>
            <tr>
              <Th>N°</Th>
              <Th>Date</Th>
              <Th>Compte</Th>
              <Th>Catégorie</Th>
              <Th>Type</Th>
              <Th>Montant</Th>
              <Th>Description</Th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((t) => (
              <tr key={t.ID_TRANSACTION}>
                <Td>{t.ID_TRANSACTION}</Td>
                <Td>
                  {t.DATE_OP
                    ? new Date(t.DATE_OP).toLocaleDateString("fr-FR")
                    : ""}
                </Td>
                <Td>{t.NOM_COMPTE}</Td>
                <Td>{t.NOM_CATEGORIE}</Td>
                <Td>{t.TYPE_OP}</Td>
                <Td>{t.MONTANT}</Td>
                <Td>{t.DESCRIPTION}</Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>
    </div>
  );
}
