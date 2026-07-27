import { ForgotPasswordForm } from "@/features/auth/components/forgot-password-form";

// Não redireciona quem já tem sessão: trocar a senha estando logado é um caso legítimo.
export default function ForgotPasswordPage() {
  return (
    <div>
      <h2 className="mb-4 text-lg font-semibold text-poke-ink-900">Esqueci minha senha</h2>
      <ForgotPasswordForm />
    </div>
  );
}
