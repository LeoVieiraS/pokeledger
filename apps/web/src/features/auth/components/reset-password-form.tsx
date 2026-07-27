"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { passwordSchema } from "@pokeledger/domain";
import { Button, Input } from "@pokeledger/ui";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { extractGraphQLErrorMessage } from "@/lib/graphql-error";
import { resetPassword } from "../services/account-mutations";

const schema = z
  .object({
    password: passwordSchema,
    passwordConfirmation: z.string(),
  })
  // A confirmação é só de interface — o domínio recebe uma senha só. Existe para pegar erro de
  // digitação num campo mascarado, onde a pessoa não consegue reler o que escreveu.
  .refine((values) => values.password === values.passwordConfirmation, {
    message: "As senhas não conferem",
    path: ["passwordConfirmation"],
  });

type FormValues = z.infer<typeof schema>;

export function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [done, setDone] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  async function onSubmit(values: FormValues) {
    setServerError(null);

    if (!token) {
      setServerError("O link de redefinição está incompleto.");
      return;
    }

    try {
      await resetPassword({ token, password: values.password });
      setDone(true);
    } catch (error) {
      setServerError(
        extractGraphQLErrorMessage(error, "Não foi possível redefinir sua senha."),
      );
    }
  }

  if (!token) {
    return (
      <div className="flex flex-col gap-3 text-center">
        <p className="text-sm text-poke-red-600">O link de redefinição está incompleto.</p>
        <Link
          href="/forgot-password"
          className="text-sm font-medium text-poke-red-600 hover:underline"
        >
          Pedir um novo link
        </Link>
      </div>
    );
  }

  if (done) {
    return (
      <div className="flex flex-col gap-4 text-center">
        <h2 className="text-lg font-semibold text-poke-ink-900">Senha redefinida</h2>
        <p className="text-sm text-poke-ink-700">Agora você já pode entrar com a nova senha.</p>
        <Link href="/login">
          <Button className="w-full">Entrar</Button>
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <label htmlFor="new-password" className="text-sm font-medium text-poke-ink-700">
          Nova senha
        </label>
        <Input
          id="new-password"
          type="password"
          autoComplete="new-password"
          {...register("password")}
        />
        {errors.password ? (
          <p className="text-xs text-poke-red-600">{errors.password.message}</p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="confirm-password" className="text-sm font-medium text-poke-ink-700">
          Confirme a nova senha
        </label>
        <Input
          id="confirm-password"
          type="password"
          autoComplete="new-password"
          {...register("passwordConfirmation")}
        />
        {errors.passwordConfirmation ? (
          <p className="text-xs text-poke-red-600">{errors.passwordConfirmation.message}</p>
        ) : null}
      </div>

      {serverError ? (
        <div className="flex flex-col gap-2">
          <p className="text-sm text-poke-red-600">{serverError}</p>
          <Link
            href="/forgot-password"
            className="text-sm font-medium text-poke-red-600 hover:underline"
          >
            Pedir um novo link
          </Link>
        </div>
      ) : null}

      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? "Salvando..." : "Redefinir senha"}
      </Button>
    </form>
  );
}
