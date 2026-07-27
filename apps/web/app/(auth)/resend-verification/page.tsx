import Link from "next/link";
import { ResendVerificationForm } from "@/features/auth/components/resend-verification-form";

// Como /verify-email, não redireciona quem já tem sessão — ver comentário lá.
export default function ResendVerificationPage() {
  return (
    <div>
      <h2 className="mb-4 text-lg font-semibold text-poke-ink-900">Reenviar confirmação</h2>
      <ResendVerificationForm />
      <p className="mt-4 text-center text-sm text-poke-ink-500">
        Já confirmou?{" "}
        <Link href="/login" className="font-semibold text-poke-red-600 hover:underline">
          Entrar
        </Link>
      </p>
    </div>
  );
}
