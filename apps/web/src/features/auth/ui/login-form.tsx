"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useLogin } from "../model/queries";
import { loginSchema } from "@repo/shared";
import { Input } from "@/shared/ui/input";
import { Button } from "@/shared/ui/button";
import { FormField } from "@/shared/ui/form-field";
import { getErrorMessage } from "@/shared/api/errors";
import { applyFieldErrors } from "@/shared/lib/form-errors";
import { Loader } from "lucide-react";
import Link from "next/link";

export function LoginForm() {
  const router = useRouter();
  const login = useLogin();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(loginSchema)
  });

  const onSubmit = handleSubmit((values) => {
    login.mutate(values, {
      onError: (error) => {
        if (applyFieldErrors(error, setError, ["email", "password"])) return;
        toast.error(getErrorMessage(error));
      },
      onSuccess: () => {
        router.replace("/users");
        router.refresh();
      }
    });
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <FormField label="Email" htmlFor="email" error={errors.email?.message}>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          className="py-5"
          {...register("email")}
        />
      </FormField>
      <FormField
        label="Password"
        htmlFor="password"
        hint="At least 1 character"
        error={errors.password?.message}
      >
        <Input
          id="password"
          type="password"
          autoComplete="new-password"
          className="py-5"
          {...register("password")}
        />
      </FormField>
      <Button type="submit" size="lg" disabled={login.isPending} className="mt-2 w-full py-5">
        {login.isPending ? (
          <>
            <Loader className="animate-spin" />
            <span className="sr-only">Logging in...</span>
          </>
        ) : (
          "Log In"
        )}
      </Button>
      <div className="flex justify-between text-sm">
        <Link href="/register" className="link text-foreground">
          Create an account
        </Link>
        <Link href="/forgot-password" className="link">
          Forgot password?
        </Link>
      </div>
    </form>
  );
}
