// ici on cache juste les boutons, les vrais droits sont dans Oracle
export function droits(utilisateur: string) {
  const u = utilisateur.toUpperCase();
  const admin = u === "TICTAX_ADMIN";
  return {
    peutSaisir: admin || u === "USER_SAISIE" || u === "USER_GESTION",
    peutGerer: admin || u === "USER_GESTION",
    peutVoirAudit: admin || u === "USER_GESTION",
    peutVoirAuditStructure: admin,
  };
}
