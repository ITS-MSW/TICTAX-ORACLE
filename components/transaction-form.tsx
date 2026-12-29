"use client";

import { useMemo, useState } from "react";
import { ajouterTransaction } from "@/app/actions";
import { Button, Field, Input, Select } from "@/components/ui";
import { libelle } from "@/lib/format";

type Option = { ID: number; NOM: string; TYPE?: string };

export function TransactionForm({
  comptes,
  categories,
}: {
  comptes: Option[];
  categories: Option[];
}) {
  const [categorie, setCategorie] = useState(String(categories[0]?.ID ?? ""));
  const typeOp = useMemo(() => {
    return categories.find((c) => String(c.ID) === categorie)?.TYPE || "DEPENSE";
  }, [categorie, categories]);

  return (
    <form action={ajouterTransaction} className="grid gap-4 sm:grid-cols-2">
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
        <Select
          name="categorie"
          required
          value={categorie}
          onChange={(e) => setCategorie(e.target.value)}
        >
          {categories.map((c) => (
            <option key={c.ID} value={c.ID}>
              {c.NOM} ({libelle(c.TYPE || "")})
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Montant">
        <Input name="montant" type="number" step="0.01" min="0.01" required />
      </Field>
      <Field label="Type">
        <Input value={libelle(typeOp)} readOnly />
        <input type="hidden" name="type_op" value={typeOp} />
      </Field>
      <Field label="Description">
        <Input name="description" />
      </Field>
      <div className="flex items-end">
        <Button type="submit">Ajouter</Button>
      </div>
    </form>
  );
}
