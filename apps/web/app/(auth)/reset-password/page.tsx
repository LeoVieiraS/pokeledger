import { Suspense } from "react";
import { ResetPasswordForm } from "@/features/auth/components/reset-password-form";

// Não redireciona quem já tem sessão — ver comentário em /verify-email.
export default function ResetPasswordPage() {
  return (
    <div>
      <h2 className="mb-4 text-lg font-semibold text-poke-ink-900">Redefinir senha</h2>
      <Suspense fallback={<p className="text-center text-sm text-poke-ink-700">Carregando...</p>}>
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}
