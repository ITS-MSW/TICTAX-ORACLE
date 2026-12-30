"use client";

import { useState } from "react";
import { connexion } from "@/app/actions";
import { Button, Field, Input } from "@/components/ui";

const COMPTES = [
  { user: "USER_LECTURE", password: "Lecture#2026", role: "Lecture seule" },
  { user: "USER_SAISIE", password: "Saisie#2026", role: "Saisie" },
  { user: "USER_GESTION", password: "Gestion#2026", role: "Gestion" },
  { user: "TICTAX_ADMIN", password: "TicTax_Admin#2026", role: "Administrateur" },
];

export function LoginForm() {
  const [user, setUser] = useState("");
  const [password, setPassword] = useState("");

  return (
    <>
      <form action={connexion} className="flex flex-col gap-3">
        <Field label="Utilisateur">
          <Input
            name="user"
            autoComplete="username"
            required
            value={user}
            onChange={(e) => setUser(e.target.value)}
          />
        </Field>
        <Field label="Mot de passe">
          <Input
            name="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>
        <Button type="submit">Se connecter</Button>
      </form>
      <div className="mt-5">
        <p className="mb-2 text-sm text-muted-foreground">
          Comptes de démonstration
        </p>
        <div className="flex flex-col gap-1.5">
          {COMPTES.map((compte) => (
            <button
              key={compte.user}
              type="button"
              className="focus-ring flex items-center justify-between rounded-md border border-input bg-card px-3 py-2 text-left text-sm hover:bg-accent"
              onClick={() => {
                setUser(compte.user);
                setPassword(compte.password);
              }}
            >
              <span>{compte.user}</span>
              <span className="text-muted-foreground">{compte.role}</span>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
