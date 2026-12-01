import { redirect } from "next/navigation";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { LoginForm } from "@/components/auth/LoginForm";
import { TryDemoButton } from "@/components/TryDemoButton";
import { getUserOrNull } from "@/lib/session";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; reset?: string }> }) {
  if (await getUserOrNull()) redirect("/dashboard");
  const { next, reset } = await searchParams;
  return (
    <AuthLayout eyebrow="Welcome back" title="Sign in to Tessera">
      <LoginForm next={next} notice={reset ? "Your password was changed. Sign in with the new one." : undefined} />
      <div className="mt-6 border-t border-line pt-5 text-center">
        <p className="mb-3 text-sm text-muted">Just looking around? Open a ready-made demo with sample matches and a live scope-change chat. No sign-up.</p>
        <TryDemoButton className="btn btn-ghost w-full" />
      </div>
    </AuthLayout>
  );
}
