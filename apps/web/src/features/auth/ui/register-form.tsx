"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useRegister } from "../model/queries";
import { registerSchema } from "@repo/shared";
import { Input } from "@/shared/ui/input";
import { Button } from "@/shared/ui/button";
import { FormField } from "@/shared/ui/form-field";
import { getErrorMessage, isApiError } from "@/shared/api/errors";
import { applyFieldErrors } from "@/shared/lib/form-errors";
import { Loader } from "lucide-react";
import Link from "next/link";

export function RegisterForm() {
  const registerUser = useRegister();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(registerSchema)
  });

  const onSubmit = handleSubmit((values) => {
    registerUser.mutate(values, {
      onError: (error) => {
        if (applyFieldErrors(error, setError, ["email", "password"])) return;
        if (isApiError(error) && error.status === 409 && error.message.includes("email")) {
          setError("email", { type: "server", message: error.message });
        }
        toast.error(getErrorMessage(error));
      }
    });
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <FormField label="Name" htmlFor="name" error={errors.name?.message}>
        <Input id="name" type="text" autoComplete="name" {...register("name")} className="py-5" />
      </FormField>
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
      <Button
        type="submit"
        size="lg"
        disabled={registerUser.isPending}
        className="mt-2 w-full py-5"
      >
        {registerUser.isPending ? (
          <>
            <Loader className="animate-spin" />
            <span className="sr-only">Creating account...</span>
          </>
        ) : (
          "Sign Up"
        )}
      </Button>
      <p className="text-sm">
        Already have an account?{" "}
        <Link href="/login" className="link">
          Log in
        </Link>
      </p>
    </form>
  );
}
