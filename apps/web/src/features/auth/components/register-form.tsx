"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { registerUserInputSchema, type RegisterUserInput } from "@pokemanager/domain";
import { Button, Input } from "@pokemanager/ui";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { extractGraphQLErrorMessage } from "@/lib/graphql-error";
import { registerUser } from "../services/register-user";

export function RegisterForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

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

    const result = await signIn("credentials", {
      email: values.email,
      password: values.password,
      redirect: false,
    });

    if (result?.error) {
      setServerError("Conta criada, mas não foi possível entrar automaticamente. Tente fazer login.");
      return;
    }

    router.push("/dashboard");
    router.refresh();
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
