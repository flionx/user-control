import { GuestGuard } from "../providers";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-6">
      <GuestGuard>{children}</GuestGuard>
    </main>
  );
}
