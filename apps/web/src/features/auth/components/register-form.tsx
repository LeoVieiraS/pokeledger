"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { registerUserInputSchema, type RegisterUserInput } from "@pokeledger/domain";
import { Button, Input } from "@pokeledger/ui";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { extractGraphQLErrorMessage } from "@/lib/graphql-error";
import { registerUser } from "../services/register-user";
import { ResendVerificationButton } from "./resend-verification-button";

export function RegisterForm() {
  const [serverError, setServerError] = useState<string | null>(null);
  // Guardar o e-mail em estado, e não numa rota tipo /register/check-email?email=..., evita expor
  // o endereço na URL, no histórico do navegador e nos logs de acesso do servidor.
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterUserInput>({ resolver: zodResolver(registerUserInputSchema) });

  async function onSubmit(values: RegisterUserInput) {
    setServerError(null);

    try {
      await registerUser(values);
    } catch (error) {
      setServerError(extractGraphQLErrorMessage(error, "Não foi possível criar sua conta"));
      return;
    }

    // Nada de login automático: a conta nasce sem confirmação e o authorize() a recusaria. O
    // acesso só existe depois que a pessoa clicar no link enviado por e-mail.
    setRegisteredEmail(values.email);
  }

  if (registeredEmail) {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold text-poke-ink-900">Confirme seu e-mail</h2>
          <p className="text-sm text-poke-ink-700">
            Enviamos um link de confirmação para{" "}
            <strong className="font-semibold">{registeredEmail}</strong>. Clique nele para ativar
            sua conta — o link vale por 24 horas.
          </p>
          <p className="text-sm text-poke-ink-600">
            Não recebeu? Verifique a caixa de spam antes de pedir um novo envio.
          </p>
        </div>

        <ResendVerificationButton email={registeredEmail} />

        <Link
          href="/login"
          className="text-center text-sm font-medium text-poke-red-600 hover:underline"
        >
          Ir para o login
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <label htmlFor="name" className="text-sm font-medium text-poke-ink-700">
          Nome
        </label>
        <Input id="name" type="text" autoComplete="name" {...register("name")} />
        {errors.name ? <p className="text-xs text-poke-red-600">{errors.name.message}</p> : null}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="email" className="text-sm font-medium text-poke-ink-700">
          E-mail
        </label>
        <Input id="email" type="email" autoComplete="email" {...register("email")} />
        {errors.email ? <p className="text-xs text-poke-red-600">{errors.email.message}</p> : null}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="password" className="text-sm font-medium text-poke-ink-700">
          Senha
        </label>
        <Input
          id="password"
          type="password"
          autoComplete="new-password"
          {...register("password")}
        />
        {errors.password ? (
          <p className="text-xs text-poke-red-600">{errors.password.message}</p>
        ) : null}
      </div>

      {serverError ? <p className="text-sm text-poke-red-600">{serverError}</p> : null}

      <Button type="submit" disabled={isSubmitting} className="mt-2 w-full">
        {isSubmitting ? "Criando conta..." : "Criar conta"}
      </Button>
    </form>
  );
}
