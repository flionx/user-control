import { RegisterForm } from "@/features/auth";

export default function RegisterPage() {
  return (
    <>
      <h1 className="mb-2 text-2xl font-semibold">Create an account</h1>
      <p className="text-muted-foreground mb-6 text-sm">
        Join User Control by creating a new account!
      </p>
      <RegisterForm />
    </>
  );
}
