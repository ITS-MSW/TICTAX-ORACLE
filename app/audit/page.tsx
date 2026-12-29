import { redirect } from "next/navigation";
import { Alert, Card, Table, Td, Th } from "@/components/ui";
import { messageErreur, withDb } from "@/lib/oracle";
import { droits } from "@/lib/roles";
import { getSession } from "@/lib/session";

type Ligne = {
  ID_AUDIT: number;
  NOM_TABLE: string;
  OPERATION: string;
  UTILISATEUR: string;
  DATE_ACTION: Date;
  DETAILS: string;
};

export default async function AuditPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (!droits(session.user).peutVoirAudit) {
    return <Alert>ORA-01031: ce compte ne peut pas lire l&apos;audit.</Alert>;
  }

  let lignes: Ligne[] = [];
  let erreur = "";
  try {
    lignes = await withDb(session.user, session.password, async (conn) => {
      const sql =
        session.user === "TICTAX_ADMIN"
          ? `SELECT id_audit, nom_table, operation, utilisateur, date_action, details
               FROM audit_donnees ORDER BY id_audit DESC`
          : `SELECT id_audit, nom_table, operation, utilisateur, date_action, details
               FROM tictax_admin.audit_donnees ORDER BY id_audit DESC`;
      const r = await conn.execute<Ligne>(sql);
      return r.rows || [];
    });
  } catch (err) {
    erreur = messageErreur(err);
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-lg font-medium">Audit des données</h1>
      {erreur && <Alert>{erreur}</Alert>}
      <Card className="p-0">
        <Table>
          <thead>
            <tr>
              <Th>N°</Th>
              <Th>Table</Th>
              <Th>Opération</Th>
              <Th>Utilisateur</Th>
              <Th>Date</Th>
              <Th>Détails</Th>
            </tr>
          </thead>
          <tbody>
            {lignes.map((l) => (
              <tr key={l.ID_AUDIT}>
                <Td>{l.ID_AUDIT}</Td>
                <Td>{l.NOM_TABLE}</Td>
                <Td>{l.OPERATION}</Td>
                <Td>{l.UTILISATEUR}</Td>
                <Td>
                  {l.DATE_ACTION
                    ? new Date(l.DATE_ACTION).toLocaleString("fr-FR")
                    : ""}
                </Td>
                <Td>{l.DETAILS}</Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>
    </div>
  );
}
