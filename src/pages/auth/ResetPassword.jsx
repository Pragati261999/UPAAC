import { useState } from "react";
import { Link, useSearchParams } from "@/lib/router";
import { Loader2, Check, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AuthLayout from "@/pages/auth/AuthLayout";
import { resetPasswordWithToken } from "@/lib/auth-fns";
import { DEFAULT_PASSWORD_POLICY, passwordRules } from "@/lib/passwordPolicy";

export default function ResetPassword() {
  const [sp] = useSearchParams();
  const [token, setToken] = useState(sp.get("token") || "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const rules = passwordRules(DEFAULT_PASSWORD_POLICY, password);

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await resetPasswordWithToken({ data: { resetToken: token.trim(), newPassword: password } });
      setDone(true);
    } catch (err) {
      setError(err?.message || "Could not reset your password.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Set a new password"
      subtitle="Choose a new password for your UPAAC account."
      footer={<Link to="/login" className="font-medium text-primary hover:underline">Back to sign in</Link>}
    >
      {done ? (
        <div className="space-y-4 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-500">
            <Check className="h-6 w-6" />
          </span>
          <p className="text-sm text-muted-foreground">Your password has been updated. You can now sign in.</p>
          <Button asChild className="w-full"><Link to="/login">Go to sign in</Link></Button>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="token">Account email</Label>
            <Input id="token" required value={token} onChange={(e) => setToken(e.target.value)} placeholder="you@example.com" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">New password</Label>
            <Input id="password" type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="New password" />
            {password && (
              <ul className="mt-2 space-y-1">
                {rules.map((r) => (
                  <li key={r.code} className={`flex items-center gap-1.5 text-xs ${r.met ? "text-emerald-500" : "text-muted-foreground"}`}>
                    <Check className={`h-3.5 w-3.5 ${r.met ? "opacity-100" : "opacity-30"}`} /> {r.label}
                  </li>
                ))}
              </ul>
            )}
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button type="submit" className="w-full" disabled={busy}>
            {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <KeyRound className="mr-2 h-4 w-4" />} Update password
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
