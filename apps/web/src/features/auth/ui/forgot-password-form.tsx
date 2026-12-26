"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { cn } from "cn";
import { Loader } from "lucide-react";
import { useForgotPassword } from "../model/queries";
import { forgotPasswordSchema } from "@repo/shared";
import { Input } from "@/shared/ui/input";
import { Button, buttonVariants } from "@/shared/ui/button";
import { FormField } from "@/shared/ui/form-field";
import { getErrorMessage } from "@/shared/api/errors";
import Link from "next/link";

export function ForgotPasswordForm({ onSend }: { onSend: () => void }) {
  const forgotPassword = useForgotPassword();

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema)
  });

  const onSubmit = handleSubmit((values) => {
    forgotPassword.mutate(values, {
      onError: (error) => toast.error(getErrorMessage(error))
    });
    onSend();
  });

  if (forgotPassword.isSuccess) {
    return (
      <div className="space-y-4">
        <p className="text-muted-foreground text-sm">
          If the email is registered, a password reset link has been sent.
        </p>
        <Link href="/login" className={cn(buttonVariants(), "w-full py-5")}>
          Back to login
        </Link>
      </div>
    );
  }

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
      <Button type="submit" size="lg" disabled={forgotPassword.isPending} className="w-full py-5">
        {forgotPassword.isPending ? (
          <>
            <Loader className="animate-spin" />
            <span className="sr-only">Sending...</span>
          </>
        ) : (
          "Send reset link"
        )}
      </Button>
      <Link href="/register" className="link mx-auto block w-fit">
        Back to login
      </Link>
    </form>
  );
}
