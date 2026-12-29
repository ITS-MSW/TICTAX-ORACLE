import { redirect } from "next/navigation";
import { Alert, Card, Empty, Table, Td, Th } from "@/components/ui";
import { messageErreur, withDb } from "@/lib/oracle";
import { droits } from "@/lib/roles";
import { getSession } from "@/lib/session";

type LigneDonnees = {
  ID_AUDIT: number;
  NOM_TABLE: string;
  OPERATION: string;
  UTILISATEUR: string;
  DATE_ACTION: Date;
  DETAILS: string;
};

type LigneStructure = {
  ID_AUDIT: number;
  OPERATION: string;
  TYPE_OBJET: string;
  NOM_OBJET: string;
  UTILISATEUR: string;
  DATE_ACTION: Date;
};

export default async function AuditPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const d = droits(session.user);
  if (!d.peutVoirAudit) {
    return <Alert>ORA-01031: ce compte ne peut pas lire l&apos;audit.</Alert>;
  }

  let donnees: LigneDonnees[] = [];
  let structure: LigneStructure[] = [];
  let erreur = "";
  try {
    const result = await withDb(session.user, session.password, async (conn) => {
      const sqlDonnees =
        session.user === "TICTAX_ADMIN"
          ? `SELECT id_audit, nom_table, operation, utilisateur, date_action, details
               FROM audit_donnees ORDER BY id_audit DESC`
          : `SELECT id_audit, nom_table, operation, utilisateur, date_action, details
               FROM tictax_admin.audit_donnees ORDER BY id_audit DESC`;
      const r = await conn.execute<LigneDonnees>(sqlDonnees);
      let s: LigneStructure[] = [];
      if (d.peutVoirAuditStructure) {
        const rs = await conn.execute<LigneStructure>(
          `SELECT id_audit, operation, type_objet, nom_objet, utilisateur, date_action
             FROM audit_structure ORDER BY id_audit DESC`,
        );
        s = rs.rows || [];
      }
      return { donnees: r.rows || [], structure: s };
    });
    donnees = result.donnees;
    structure = result.structure;
  } catch (err) {
    erreur = messageErreur(err);
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-lg font-medium">Audit</h1>
      {erreur && <Alert>{erreur}</Alert>}
      <section className="flex flex-col gap-3">
        <h2 className="font-medium">Audit des données</h2>
        <Card className="p-0">
          {donnees.length === 0 && !erreur ? (
            <Empty>Aucune ligne d&apos;audit des données.</Empty>
          ) : (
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
                {donnees.map((l) => (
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
          )}
        </Card>
      </section>
      {d.peutVoirAuditStructure && (
        <section className="flex flex-col gap-3">
          <h2 className="font-medium">Audit de la structure</h2>
          <Card className="p-0">
            {structure.length === 0 && !erreur ? (
              <Empty>Aucune ligne d&apos;audit de structure.</Empty>
            ) : (
              <Table>
                <thead>
                  <tr>
                    <Th>N°</Th>
                    <Th>Opération</Th>
                    <Th>Type</Th>
                    <Th>Objet</Th>
                    <Th>Utilisateur</Th>
                    <Th>Date</Th>
                  </tr>
                </thead>
                <tbody>
                  {structure.map((l) => (
                    <tr key={l.ID_AUDIT}>
                      <Td>{l.ID_AUDIT}</Td>
                      <Td>{l.OPERATION}</Td>
                      <Td>{l.TYPE_OBJET}</Td>
                      <Td>{l.NOM_OBJET}</Td>
                      <Td>{l.UTILISATEUR}</Td>
                      <Td>
                        {l.DATE_ACTION
                          ? new Date(l.DATE_ACTION).toLocaleString("fr-FR")
                          : ""}
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Card>
        </section>
      )}
    </div>
  );
}
