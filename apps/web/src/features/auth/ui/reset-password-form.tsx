"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader } from "lucide-react";
import { useResetPassword } from "../model/queries";
import { resetPasswordSchema } from "@repo/shared";
import { Input } from "@/shared/ui/input";
import { Button } from "@/shared/ui/button";
import { FormField } from "@/shared/ui/form-field";

interface ResetPasswordFormProps {
  token: string;
  onReset: () => void;
}

export function ResetPasswordForm({ token, onReset }: ResetPasswordFormProps) {
  const router = useRouter();
  const resetPassword = useResetPassword();

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { token, password: "" }
  });

  const onSubmit = handleSubmit((values) => {
    resetPassword.mutate(values, {
      onSuccess: () => router.replace("/login")
    });
    onReset();
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <FormField label="New password" htmlFor="password" error={errors.password?.message}>
        <Input
          id="password"
          type="password"
          autoComplete="new-password"
          className="py-5"
          {...register("password")}
        />
      </FormField>
      <Button type="submit" size="lg" disabled={resetPassword.isPending} className="w-full py-5">
        {resetPassword.isPending ? (
          <>
            <Loader className="animate-spin" />
            <span className="sr-only">Updating...</span>
          </>
        ) : (
          "Update password"
        )}
      </Button>
    </form>
  );
}
