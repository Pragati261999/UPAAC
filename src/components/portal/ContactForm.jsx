import { useState } from "react";
import { useServerFn } from "@/lib/router";
import { toast } from "sonner";
import { Loader2, Send, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitContact } from "@/lib/server-fns";

const EMPTY = { name: "", email: "", phone: "", subject: "", message: "" };

export default function ContactForm() {
  const submit = useServerFn(submitContact);
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await submit({ data: form });
      setForm(EMPTY);
      setSent(true);
      toast.success("Your message has been sent to UPAAC.");
    } catch {
      setError("Could not send your message. Please check the details and try again.");
    } finally {
      setBusy(false);
    }
  };

  if (sent) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-border bg-muted/50 p-10 text-center">
        <CheckCircle2 className="h-10 w-10 text-primary" />
        <p className="font-heading text-lg font-semibold text-primary">Thank you for writing to us</p>
        <p className="max-w-sm text-sm text-muted-foreground">Your message has reached the UPAAC secretariat. We will get back to you soon.</p>
        <Button variant="outline" onClick={() => setSent(false)}>Send another message</Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="c-name">Full name *</Label>
          <Input id="c-name" required value={form.name} onChange={set("name")} placeholder="Your name" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="c-email">Email *</Label>
          <Input id="c-email" type="email" required value={form.email} onChange={set("email")} placeholder="you@example.com" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="c-phone">Phone</Label>
          <Input id="c-phone" value={form.phone} onChange={set("phone")} placeholder="Optional" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="c-subject">Subject *</Label>
          <Input id="c-subject" required value={form.subject} onChange={set("subject")} placeholder="How can we help?" />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="c-message">Message *</Label>
        <Textarea id="c-message" required rows={5} value={form.message} onChange={set("message")} placeholder="Write your message…" />
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button type="submit" disabled={busy}>
        {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />} Send Message
      </Button>
    </form>
  );
}