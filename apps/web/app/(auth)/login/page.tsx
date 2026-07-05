import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/features/auth/components/login-form";
import { auth } from "@/lib/auth";

export default async function LoginPage() {
  const session = await auth();

  if (session?.user) {
    redirect("/dashboard");
  }

  return (
    <div>
      <h2 className="mb-4 text-lg font-semibold text-poke-ink-900">Entrar</h2>
      <LoginForm />
      <p className="mt-4 text-center text-sm text-poke-ink-500">
        Ainda não tem uma conta?{" "}
        <Link href="/register" className="font-semibold text-poke-red-600 hover:underline">
          Cadastre-se
        </Link>
      </p>
    </div>
  );
}
