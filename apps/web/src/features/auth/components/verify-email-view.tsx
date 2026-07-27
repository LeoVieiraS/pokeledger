"use client";

import { Button } from "@pokeledger/ui";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { extractGraphQLErrorMessage } from "@/lib/graphql-error";
import { verifyEmail } from "../services/account-mutations";
import { ResendVerificationForm } from "./resend-verification-form";

type Status = "verifying" | "success" | "error";

/**
 * Confirma a conta a partir do token na URL.
 *
 * É um client component que dispara a mutation no mount, e não um server component que confirmaria
 * durante o GET. O motivo é concreto: scanners de link corporativos (Outlook SafeLinks, antivírus
 * de e-mail) fazem GET nos links da mensagem antes de o usuário clicar. Como o token é de uso
 * único, um GET que confirma queimaria o link — a pessoa clicaria e veria "já utilizado". Esses
 * scanners não executam JavaScript, então mover a escrita para o cliente os torna inofensivos.
 */
export function VerifyEmailView() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [status, setStatus] = useState<Status>("verifying");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  // O StrictMode do React monta o componente duas vezes em dev; sem a trava, a segunda execução
  // veria o token já consumido. O caso de uso é idempotente, mas evitar a chamada dupla mantém o
  // comportamento em dev igual ao de produção.
  const hasRun = useRef(false);

  useEffect(() => {
    if (hasRun.current) {
      return;
    }
    hasRun.current = true;

    if (!token) {
      setStatus("error");
      setErrorMessage("O link de confirmação está incompleto.");
      return;
    }

    verifyEmail(token)
      .then(() => setStatus("success"))
      .catch((error) => {
        setErrorMessage(
          extractGraphQLErrorMessage(error, "Não foi possível confirmar seu e-mail."),
        );
        setStatus("error");
      });
  }, [token]);

  if (status === "verifying") {
    return <p className="text-center text-sm text-poke-ink-700">Confirmando seu e-mail...</p>;
  }

  if (status === "success") {
    return (
      <div className="flex flex-col gap-4 text-center">
        <h2 className="text-lg font-semibold text-poke-ink-900">E-mail confirmado</h2>
        <p className="text-sm text-poke-ink-700">
          Sua conta está ativa. Agora é só entrar e começar a montar sua coleção.
        </p>
        <Link href="/login">
          <Button className="w-full">Entrar</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 text-center">
        <h2 className="text-lg font-semibold text-poke-ink-900">Não foi possível confirmar</h2>
        <p className="text-sm text-poke-red-600">{errorMessage}</p>
      </div>

      {/* Link inválido e link expirado levam à mesma saída — pedir um novo. Por isso a mesma tela
          serve os dois casos, sem tentar distinguir o que o usuário não pode resolver. */}
      <div className="border-t border-poke-ink-200 pt-4">
        <p className="mb-3 text-sm text-poke-ink-700">
          Informe seu e-mail para receber um novo link de confirmação:
        </p>
        <ResendVerificationForm />
      </div>
    </div>
  );
}
