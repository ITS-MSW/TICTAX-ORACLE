"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getSession, setSession, clearSession } from "@/lib/session";
import { messageErreur, testerConnexion, withDb } from "@/lib/oracle";

function retour(chemin: string, erreur?: string, ok?: string) {
  const q = new URLSearchParams();
  if (erreur) q.set("erreur", erreur);
  if (ok) q.set("ok", ok);
  const s = q.toString();
  redirect(s ? `${chemin}?${s}` : chemin);
}

export async function connexion(formData: FormData) {
  const user = String(formData.get("user") || "").trim();
  const password = String(formData.get("password") || "");
  if (!user || !password) retour("/login", "Identifiant et mot de passe requis.");
  try {
    await testerConnexion(user, password);
  } catch (err) {
    retour("/login", messageErreur(err));
  }
  await setSession(user, password);
  redirect("/comptes");
}

export async function deconnexion() {
  await clearSession();
  redirect("/login");
}

async function sessionOuLogin() {
  const session = await getSession();
  if (!session) redirect("/login");
  return session;
}

export async function ajouterTransaction(formData: FormData) {
  const session = await sessionOuLogin();
  try {
    await withDb(session.user, session.password, async (conn) => {
      // on prend le type (revenu ou dépense) depuis la catégorie
      const categorie = Number(formData.get("categorie"));
      const cat = await conn.execute<{ TYPE_CATEGORIE: string }>(
        "SELECT type_categorie FROM categories WHERE id_categorie = :id",
        { id: categorie },
      );
      const type_op = cat.rows?.[0]?.TYPE_CATEGORIE;
      if (!type_op) {
        throw new Error("ORA-20004: Catégorie inconnue : " + categorie);
      }
      await conn.execute(
        `BEGIN
           pkg_tictax.ajouter_transaction(:compte, :categorie, :montant, :type_op, :description);
         END;`,
        {
          compte: Number(formData.get("compte")),
          categorie,
          montant: Number(formData.get("montant")),
          type_op,
          description: String(formData.get("description") || ""),
        },
      );
      await conn.commit();
    });
  } catch (err) {
    retour("/transactions", messageErreur(err));
  }
  revalidatePath("/transactions");
  revalidatePath("/comptes");
  retour("/transactions", undefined, "Transaction ajoutée.");
}

export async function ajouterCompte(formData: FormData) {
  const session = await sessionOuLogin();
  try {
    await withDb(session.user, session.password, async (conn) => {
      await conn.execute(
        `BEGIN
           pkg_tictax.ajouter_compte(:nom, :type_compte, :solde);
         END;`,
        {
          nom: String(formData.get("nom")),
          type_compte: String(formData.get("type_compte")),
          solde: Number(formData.get("solde")),
        },
      );
      await conn.commit();
    });
  } catch (err) {
    retour("/comptes", messageErreur(err));
  }
  revalidatePath("/comptes");
  retour("/comptes", undefined, "Compte créé.");
}

export async function definirBudget(formData: FormData) {
  const session = await sessionOuLogin();
  try {
    await withDb(session.user, session.password, async (conn) => {
      await conn.execute(
        `BEGIN
           pkg_tictax.definir_budget(:categorie, :mois, :annee, :montant);
         END;`,
        {
          categorie: Number(formData.get("categorie")),
          mois: Number(formData.get("mois")),
          annee: Number(formData.get("annee")),
          montant: Number(formData.get("montant")),
        },
      );
      await conn.commit();
    });
  } catch (err) {
    retour("/budgets", messageErreur(err));
  }
  revalidatePath("/budgets");
  retour("/budgets", undefined, "Budget défini.");
}
