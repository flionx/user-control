import { LoginForm } from "@/features/auth";

export default function LoginPage() {
  return (
    <>
      <h1 className="mb-2 text-3xl font-semibold">Log in</h1>
      <p className="text-muted-foreground mb-6 text-sm">Sign in to your User Control account!</p>
      <LoginForm />
    </>
  );
}
