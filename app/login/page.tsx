import { AuthForm } from "@/features/auth/auth-form";
import { LoginRedirect } from "@/components/layout/login-redirect";

export default function LoginPage() {
  return (
    <>
      <LoginRedirect />
      <AuthForm mode="login" />
    </>
  );
}
