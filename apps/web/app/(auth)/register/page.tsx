import Link from "next/link";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/features/auth/components/register-form";
import { auth } from "@/lib/auth";

export default async function RegisterPage() {
  const session = await auth();

  if (session?.user) {
    redirect("/dashboard");
  }

  return (
    <div>
      <h2 className="mb-4 text-lg font-semibold text-poke-ink-900">Criar conta</h2>
      <RegisterForm />
      <p className="mt-4 text-center text-sm text-poke-ink-500">
        Já tem uma conta?{" "}
        <Link href="/login" className="font-semibold text-poke-red-600 hover:underline">
          Entrar
        </Link>
      </p>
    </div>
  );
}
