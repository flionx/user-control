import { RegisterForm } from "@/features/auth";

export default function RegisterPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-6">
      <h1 className="mb-2 text-2xl font-semibold">Create an account</h1>
      <p className="text-muted-foreground mb-6 text-sm">
        Join User Control by creating a new account!
      </p>
      <RegisterForm />
    </main>
  );
}
