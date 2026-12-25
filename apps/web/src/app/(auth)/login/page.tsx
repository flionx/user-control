import { LoginForm } from "@/features/auth";

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-6">
      <h1 className="mb-2 text-3xl font-semibold">Log in</h1>
      <p className="text-muted-foreground mb-6 text-sm">Sign in to your User Control account!</p>
      <LoginForm />
    </main>
  );
}
