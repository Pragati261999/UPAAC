import { useState } from "react";
import { Link, useSearchParams } from "@/lib/router";
import { Loader2, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AuthLayout from "@/pages/auth/AuthLayout";
import { loginWithPassword } from "@/lib/auth-fns";
import { dashboardPathFor, isDashboardPath } from "@/lib/portalRoles";

export default function Login() {
  const [sp] = useSearchParams();
  const returnTo = sp.get("returnTo") || "";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { user } = await loginWithPassword({ data: { email: email.trim(), password } });
      const target = returnTo && returnTo !== "/" && !isDashboardPath(returnTo) ? returnTo : dashboardPathFor(user);
      window.location.href = target;
    } catch (err) {
      setError(err?.message || "Could not sign in.");
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Sign in"
      subtitle="Access your UPAAC Digital Portal dashboard."
      footer={
        <>
          New to UPAAC?{" "}
          <Link to="/register" className="font-medium text-primary hover:underline">Create an account</Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link to="/forgot-password" className="text-xs text-muted-foreground hover:text-primary">Forgot password?</Link>
          </div>
          <Input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button type="submit" className="w-full" disabled={busy}>
          {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <LogIn className="mr-2 h-4 w-4" />} Sign in
        </Button>
      </form>
    </AuthLayout>
  );
}
