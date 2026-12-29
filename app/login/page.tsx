import { LoginForm } from "@/components/login-form";
import { Alert, Card } from "@/components/ui";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ erreur?: string }>;
}) {
  const { erreur } = await searchParams;
  return (
    <div className="mx-auto max-w-md pt-6">
      <Card className="p-6">
        <h1 className="mb-1 text-lg font-medium">Connexion</h1>
        <p className="mb-5 text-sm text-muted-foreground">
          Utilisez un compte Oracle du projet TIC-TAX.
        </p>
        {erreur && (
          <div className="mb-4">
            <Alert>{erreur}</Alert>
          </div>
        )}
        <LoginForm />
      </Card>
    </div>
  );
}
