const LIBELLES: Record<string, string> = {
  REVENU: "Revenu",
  DEPENSE: "Dépense",
  COURANT: "Courant",
  EPARGNE: "Épargne",
  ESPECES: "Espèces",
};

export function formatMad(montant: number) {
  return (
    new Intl.NumberFormat("fr-FR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(montant) + " MAD"
  );
}

export function libelle(code: string) {
  return LIBELLES[code] || code;
}

export function roleFrancais(utilisateur: string) {
  const u = utilisateur.toUpperCase();
  if (u === "USER_LECTURE") return "Lecture seule";
  if (u === "USER_SAISIE") return "Saisie";
  if (u === "USER_GESTION") return "Gestion";
  if (u === "TICTAX_ADMIN") return "Administrateur";
  return utilisateur;
}
