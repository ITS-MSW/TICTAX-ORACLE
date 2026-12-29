import { connexion } from "@/app/actions";
import { Alert, Button, Card, Field, Input } from "@/components/ui";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ erreur?: string }>;
}) {
  const { erreur } = await searchParams;
  return (
    <div className="mx-auto max-w-md">
      <Card>
        <h1 className="mb-1 text-lg font-medium">Connexion</h1>
        <p className="mb-4 text-sm text-muted-foreground">
          Utilisez un compte Oracle du projet TIC-TAX.
        </p>
        {erreur && (
          <div className="mb-4">
            <Alert>{erreur}</Alert>
          </div>
        )}
        <form action={connexion} className="flex flex-col gap-3">
          <Field label="Utilisateur">
            <Input name="user" autoComplete="username" required />
          </Field>
          <Field label="Mot de passe">
            <Input
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          </Field>
          <Button type="submit">Se connecter</Button>
        </form>
        <ul className="mt-4 space-y-1 text-sm text-muted-foreground">
          <li>USER_LECTURE / Lecture#2026</li>
          <li>USER_SAISIE / Saisie#2026</li>
          <li>USER_GESTION / Gestion#2026</li>
          <li>TICTAX_ADMIN / TicTax_Admin#2026</li>
        </ul>
      </Card>
    </div>
  );
}
