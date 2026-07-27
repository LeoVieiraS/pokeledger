"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { emailSchema } from "@pokeledger/domain";
import { Button, Input } from "@pokeledger/ui";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { extractGraphQLErrorMessage } from "@/lib/graphql-error";
import { resendVerificationEmail } from "../services/account-mutations";

const schema = z.object({ email: emailSchema });
type FormValues = z.infer<typeof schema>;

export function ResendVerificationForm() {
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
      await resendVerificationEmail(values.email);
      setSent(true);
    } catch (error) {
      setServerError(extractGraphQLErrorMessage(error, "Não foi possível enviar o e-mail."));
    }
  }

  if (sent) {
    return (
      <div className="flex flex-col gap-3 text-center">
        {/* Confirmação deliberadamente vaga: dizer "enviado" para um e-mail cadastrado e "não
            encontrado" para os demais transformaria esta tela num verificador de contas. */}
        <p className="text-sm text-poke-ink-800">
          Se houver uma conta pendente com esse e-mail, enviamos um novo link de confirmação.
        </p>
        <Link href="/login" className="text-sm font-medium text-poke-red-600 hover:underline">
          Voltar ao login
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <label htmlFor="resend-email" className="text-sm font-medium text-poke-ink-700">
          E-mail
        </label>
        <Input id="resend-email" type="email" autoComplete="email" {...register("email")} />
        {errors.email ? <p className="text-xs text-poke-red-600">{errors.email.message}</p> : null}
      </div>

      {serverError ? <p className="text-sm text-poke-red-600">{serverError}</p> : null}

      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? "Enviando..." : "Enviar link de confirmação"}
      </Button>
    </form>
  );
}
