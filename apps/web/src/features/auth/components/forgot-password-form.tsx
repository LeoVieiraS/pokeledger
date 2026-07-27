"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { emailSchema } from "@pokeledger/domain";
import { Button, Input } from "@pokeledger/ui";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { extractGraphQLErrorMessage } from "@/lib/graphql-error";
import { requestPasswordReset } from "../services/account-mutations";

const schema = z.object({ email: emailSchema });
type FormValues = z.infer<typeof schema>;

export function ForgotPasswordForm() {
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  async function onSubmit(values: FormValues) {
    setServerError(null);

    try {
      await requestPasswordReset(values.email);
      setSent(true);
    } catch (error) {
      setServerError(extractGraphQLErrorMessage(error, "Não foi possível enviar o e-mail."));
    }
  }

  if (sent) {
    return (
      <div className="flex flex-col gap-3 text-center">
        {/* "Se existir uma conta" não é hesitação de redação: é o que impede alguém de descobrir
            quais e-mails estão cadastrados testando endereços neste formulário. */}
        <p className="text-sm text-poke-ink-800">
          Se existir uma conta com esse e-mail, enviamos um link para redefinir a senha. O link vale
          por 1 hora.
        </p>
        <Link href="/login" className="text-sm font-medium text-poke-red-600 hover:underline">
          Voltar ao login
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <p className="text-sm text-poke-ink-700">
        Informe o e-mail da sua conta e enviaremos um link para você escolher uma nova senha.
      </p>

      <div className="flex flex-col gap-1">
        <label htmlFor="forgot-email" className="text-sm font-medium text-poke-ink-700">
          E-mail
        </label>
        <Input id="forgot-email" type="email" autoComplete="email" {...register("email")} />
        {errors.email ? <p className="text-xs text-poke-red-600">{errors.email.message}</p> : null}
      </div>

      {serverError ? <p className="text-sm text-poke-red-600">{serverError}</p> : null}

      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? "Enviando..." : "Enviar link de redefinição"}
      </Button>

      <Link href="/login" className="text-center text-sm text-poke-ink-600 hover:underline">
        Voltar ao login
      </Link>
    </form>
  );
}
