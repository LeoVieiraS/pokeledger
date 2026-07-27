"use client";

import { Button } from "@pokeledger/ui";
import { useEffect, useState } from "react";
import { resendVerificationEmail } from "../services/account-mutations";

/** Espelha o ISSUE_COOLDOWN_MS do domínio: reenviar antes disso não gera e-mail nenhum. */
const COOLDOWN_SECONDS = 60;

/**
 * Botão de reenvio da confirmação, usado na tela pós-cadastro, no login e na página de confirmação.
 *
 * O contador não é enfeite: o servidor ignora pedidos dentro do cooldown, e sem o feedback visual
 * o usuário clicaria várias vezes achando que nada acontece.
 */
export function ResendVerificationButton({ email }: { email: string }) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    if (secondsLeft <= 0) {
      return;
    }

    const timer = setTimeout(() => setSecondsLeft((current) => current - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  async function handleResend() {
    setStatus("sending");

    try {
      await resendVerificationEmail(email);
      setStatus("sent");
      setSecondsLeft(COOLDOWN_SECONDS);
    } catch {
      // Só falha de rede chega aqui: a mutation responde sucesso mesmo para e-mail sem conta.
      setStatus("error");
    }
  }

  const isBlocked = status === "sending" || secondsLeft > 0;

  return (
    <div className="flex flex-col gap-2">
      <Button type="button" variant="outline" onClick={handleResend} disabled={isBlocked}>
        {status === "sending"
          ? "Enviando..."
          : secondsLeft > 0
            ? `Reenviar em ${secondsLeft}s`
            : "Reenviar e-mail de confirmação"}
      </Button>

      {status === "sent" ? (
        <p className="text-xs text-poke-ink-600">
          Se houver uma conta pendente para este e-mail, o link foi reenviado.
        </p>
      ) : null}

      {status === "error" ? (
        <p className="text-xs text-poke-red-600">
          Não foi possível reenviar agora. Tente novamente em instantes.
        </p>
      ) : null}
    </div>
  );
}
