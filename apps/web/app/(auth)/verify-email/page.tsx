import { Suspense } from "react";
import { VerifyEmailView } from "@/features/auth/components/verify-email-view";

// Ao contrário de /login e /register, esta página NÃO redireciona quem já tem sessão: alguém
// logado numa aba pode legitimamente clicar num link de confirmação recebido por e-mail, e
// mandá-lo para o dashboard deixaria a conta pendente para sempre.
export default function VerifyEmailPage() {
  return (
    <div>
      {/* useSearchParams exige um limite de Suspense para não forçar a página inteira a
          renderização dinâmica no build. */}
      <Suspense
        fallback={<p className="text-center text-sm text-poke-ink-700">Carregando...</p>}
      >
        <VerifyEmailView />
      </Suspense>
    </div>
  );
}
