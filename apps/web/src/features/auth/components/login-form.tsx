"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { emailSchema } from "@pokeledger/domain";
import { Button, Input } from "@pokeledger/ui";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ResendVerificationButton } from "./resend-verification-button";

const loginSchema = z.object({
  // Reusa a regra do domínio: se o login normalizasse o e-mail de outro jeito, um endereço
  // cadastrado como "Ash@Kanto.com" não conseguiria entrar.
  email: emailSchema,
  password: z.string().min(1, "Informe sua senha"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(values: LoginFormValues) {
    setServerError(null);
    setPendingEmail(null);

    const result = await signIn("credentials", {
      email: values.email,
      password: values.password,
      redirect: false,
    });

    if (result?.error) {
      // `code` vem do EmailNotVerifiedSignin. É API beta do Auth.js e já mudou de forma entre
      // releases — por isso os links abaixo do formulário existem sempre, e não só neste caso.
      if (result.code === "email_not_verified") {
        setPendingEmail(values.email);
        return;
      }

      setServerError("E-mail ou senha inválidos");
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-4">
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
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
            autoComplete="current-password"
            {...register("password")}
          />
          {errors.password ? (
            <p className="text-xs text-poke-red-600">{errors.password.message}</p>
          ) : null}
        </div>

        {serverError ? <p className="text-sm text-poke-red-600">{serverError}</p> : null}

        <Button type="submit" disabled={isSubmitting} className="mt-2 w-full">
          {isSubmitting ? "Entrando..." : "Entrar"}
        </Button>
      </form>

      {pendingEmail ? (
        <div className="flex flex-col gap-3 rounded-lg border border-poke-ink-200 bg-poke-ink-50 p-4">
          <p className="text-sm text-poke-ink-800">
            Sua conta ainda não foi confirmada. Clique no link que enviamos para{" "}
            <strong className="font-semibold">{pendingEmail}</strong> para poder entrar.
          </p>
          <ResendVerificationButton email={pendingEmail} />
        </div>
      ) : null}

      <div className="flex flex-col gap-1 text-center text-sm">
        <Link href="/forgot-password" className="text-poke-red-600 hover:underline">
          Esqueci minha senha
        </Link>
        <Link href="/resend-verification" className="text-poke-ink-600 hover:underline">
          Não recebeu o e-mail de confirmação?
        </Link>
      </div>
    </div>
  );
}
