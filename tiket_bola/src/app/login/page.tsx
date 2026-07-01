import { Suspense } from "react";
import LoginForm from "./LoginForm";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f4f6f9]">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#1976d2] border-t-transparent" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
