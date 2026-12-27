import { useState } from "react";
import { Link } from "@/lib/router";
import { Loader2, UserPlus, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AuthLayout from "@/pages/auth/AuthLayout";
import { registerAccount } from "@/lib/auth-fns";
import { DEFAULT_PASSWORD_POLICY, passwordRules } from "@/lib/passwordPolicy";

export default function Register() {
  const [form, setForm] = useState({ full_name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const rules = passwordRules(DEFAULT_PASSWORD_POLICY, form.password);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { user } = await registerAccount({ data: form });
      window.location.href = user?.portal_role === "super_admin" || user?.role === "admin" ? "/admin" : "/member";
    } catch (err) {
      setError(err?.message || "Could not create your account.");
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Register for the UPAAC Digital Portal. Membership is approved by the Super Admin."
      footer={
        <>
          Already registered?{" "}
          <Link to="/login" className="font-medium text-primary hover:underline">Sign in</Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="full_name">Full name</Label>
          <Input id="full_name" required value={form.full_name} onChange={set("full_name")} placeholder="Your name" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" autoComplete="email" required value={form.email} onChange={set("email")} placeholder="you@example.com" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" autoComplete="new-password" required value={form.password} onChange={set("password")} placeholder="Create a password" />
          {form.password && (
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
          {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UserPlus className="mr-2 h-4 w-4" />} Create account
        </Button>
      </form>
    </AuthLayout>
  );
}
