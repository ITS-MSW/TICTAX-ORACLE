import { redirect } from "next/navigation";
import { ajouterCompte } from "@/app/actions";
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
import { formatMad, libelle } from "@/lib/format";
import { messageErreur, withDb } from "@/lib/oracle";
import { droits } from "@/lib/roles";
import { getSession } from "@/lib/session";

type Compte = {
  ID_COMPTE: number;
  NOM_COMPTE: string;
  TYPE_COMPTE: string;
  SOLDE: number;
};

export default async function ComptesPage({
  searchParams,
}: {
  searchParams: Promise<{ erreur?: string; ok?: string }>;
}) {
  const session = await getSession();
  if (!session) redirect("/login");
  const { erreur, ok } = await searchParams;
  const d = droits(session.user);

  let comptes: Compte[] = [];
  let lectureErreur = "";
  try {
    comptes = await withDb(session.user, session.password, async (conn) => {
      const liste = await conn.execute<Compte>(
        "SELECT id_compte, nom_compte, type_compte FROM comptes ORDER BY id_compte",
      );
      const rows = liste.rows || [];
      const result: Compte[] = [];
      for (const row of rows) {
        const solde = await conn.execute<{ SOLDE: number }>(
          "SELECT pkg_tictax.get_solde_compte(:id) AS solde FROM dual",
          { id: row.ID_COMPTE },
        );
        result.push({ ...row, SOLDE: solde.rows?.[0]?.SOLDE ?? 0 });
      }
      return result;
    });
  } catch (err) {
    lectureErreur = messageErreur(err);
  }

  const total = comptes.reduce((s, c) => s + Number(c.SOLDE), 0);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-end justify-between gap-4">
        <h1 className="text-lg font-medium">Comptes</h1>
        {comptes.length > 0 && (
          <p className="text-sm text-muted-foreground">
            Total : <span className="font-medium text-foreground">{formatMad(total)}</span>
          </p>
        )}
      </div>
      {(erreur || lectureErreur) && <Alert>{erreur || lectureErreur}</Alert>}
      {ok && <Alert tone="ok">{ok}</Alert>}
      <Card className="p-0">
        {comptes.length === 0 && !lectureErreur ? (
          <Empty>Aucun compte pour le moment.</Empty>
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>N°</Th>
                <Th>Nom</Th>
                <Th>Type</Th>
                <Th className="text-right">Solde</Th>
              </tr>
            </thead>
            <tbody>
              {comptes.map((c) => (
                <tr key={c.ID_COMPTE}>
                  <Td>{c.ID_COMPTE}</Td>
                  <Td>{c.NOM_COMPTE}</Td>
                  <Td>{libelle(c.TYPE_COMPTE)}</Td>
                  <Td className="text-right tabular-nums">{formatMad(c.SOLDE)}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>
      {d.peutGerer ? (
        <Card>
          <h2 className="mb-4 font-medium">Nouveau compte</h2>
          <form action={ajouterCompte} className="grid gap-4 sm:grid-cols-4">
            <Field label="Nom">
              <Input name="nom" required />
            </Field>
            <Field label="Type">
              <Select name="type_compte" defaultValue="COURANT">
                <option value="COURANT">Courant</option>
                <option value="EPARGNE">Épargne</option>
                <option value="ESPECES">Espèces</option>
              </Select>
            </Field>
            <Field label="Solde initial">
              <Input name="solde" type="number" step="0.01" defaultValue="0" />
            </Field>
            <div className="flex items-end">
              <Button type="submit">Ajouter</Button>
            </div>
          </form>
        </Card>
      ) : (
        <p className="text-sm text-muted-foreground">
          Ce compte Oracle ne peut pas créer de compte.
        </p>
      )}
    </div>
  );
}
