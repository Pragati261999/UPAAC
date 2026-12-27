import { useState } from "react";
import { Link } from "@/lib/router";
import { Loader2, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AuthLayout from "@/pages/auth/AuthLayout";
import { requestPasswordReset } from "@/lib/auth-fns";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    await requestPasswordReset({ data: { email: email.trim() } }).catch(() => {});
    setBusy(false);
    setDone(true);
  };

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter the email you registered with."
      footer={<Link to="/login" className="font-medium text-primary hover:underline">Back to sign in</Link>}
    >
      {done ? (
        <div className="space-y-4 text-sm text-muted-foreground">
          <p>
            In this local build there is no mail server, so password reset is done directly on the
            {" "}
            <Link to="/reset-password" className="font-medium text-primary hover:underline">reset page</Link>{" "}
            using your email address.
          </p>
          <Button asChild className="w-full"><Link to={`/reset-password?token=${encodeURIComponent(email.trim())}`}>Set a new password</Link></Button>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </div>
          <Button type="submit" className="w-full" disabled={busy}>
            {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Mail className="mr-2 h-4 w-4" />} Continue
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
