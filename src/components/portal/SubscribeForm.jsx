import { useState } from "react";
import { useServerFn } from "@/lib/router";
import { Loader2, UserPlus, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { subscribe } from "@/lib/server-fns";
import { MEMBERSHIP_REQUEST_TYPES } from "@/lib/portal-data";

const EMPTY = {
  full_name: "",
  email: "",
  phone: "",
  membership_type: "Annual Member",
};

// Public Subscribe form: submits a membership request that waits for Super Admin
// approval. Nothing is activated on submit.
export default function SubscribeForm() {
  const subscribeFn = useServerFn(subscribe);
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(null);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await subscribeFn({ data: form });
      setDone(res);
      setForm(EMPTY);
    } catch {
      setError("Could not submit your subscription request. Please check your details and try again.");
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-border bg-muted/50 p-10 text-center">
        <CheckCircle2 className="h-10 w-10 text-primary" />
        <p className="font-heading text-lg font-semibold text-primary">
          {done.alreadyApproved ? "You are already a UPAAC member" : "Subscription request submitted"}
        </p>
        <p className="max-w-sm text-sm text-muted-foreground">
          {done.alreadyApproved
            ? "This email address already has an active UPAAC membership. Sign in to open your Member Dashboard."
            : "Your subscription request has been submitted successfully. Waiting for Super Admin approval."}
        </p>
        <Button variant="outline" onClick={() => setDone(null)}>Submit another request</Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="s-name">Full name *</Label>
          <Input id="s-name" required value={form.full_name} onChange={set("full_name")} placeholder="Your name" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="s-email">Email *</Label>
          <Input id="s-email" type="email" required value={form.email} onChange={set("email")} placeholder="you@example.com" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="s-phone">Phone number *</Label>
          <Input id="s-phone" type="tel" required value={form.phone} onChange={set("phone")} placeholder="+91 98765 43210" />
        </div>
        <div className="space-y-1.5">
          <Label>Membership type *</Label>
          <Select value={form.membership_type} onValueChange={(value) => setForm((f) => ({ ...f, membership_type: value }))}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {MEMBERSHIP_REQUEST_TYPES.map((t) => (
                <SelectItem key={t} value={t}>{t}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button type="submit" disabled={busy}>
        {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UserPlus className="mr-2 h-4 w-4" />} Subscribe
      </Button>
    </form>
  );
}