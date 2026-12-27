import { useEffect, useState } from "react";
import { useServerFn } from "@/lib/router";
import { toast } from "sonner";
import { Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { adminBroadcast } from "@/lib/admin-fns";

const EMPTY = { subject: "", message: "" };

export default function BroadcastDialog({ open, onOpenChange }) {
  const send = useServerFn(adminBroadcast);
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!open) return;
    setForm(EMPTY);
    setResult(null);
  }, [open]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setResult(null);
    try {
      const res = await send({ data: { subject: form.subject, message: form.message } });
      setResult(res);
      toast.success(`Update accepted for delivery to ${res.sent} subscriber${res.sent === 1 ? "" : "s"}`);
    } catch {
      toast.error("Could not send the update. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Send Update to Subscribers</DialogTitle>
          <DialogDescription>
            E-mail an update to stakeholders who subscribed with e-mail updates enabled.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="b-subject">Subject *</Label>
            <Input id="b-subject" required value={form.subject} onChange={set("subject")} placeholder="e.g. UPAAC Sky Watch Workshop — registration open" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="b-message">Message *</Label>
            <Textarea id="b-message" rows={6} required value={form.message} onChange={set("message")} placeholder="Write the update for your subscribers…" />
          </div>
          {result && (
            <div className="rounded-lg border border-border bg-muted/60 p-3 text-xs leading-relaxed text-muted-foreground">
              <p className="font-medium text-foreground">
                Accepted for delivery to {result.sent} of {result.total} e-mail subscribers.
              </p>
              {result.failed > 0 && (
                <p className="mt-1">
                  {result.failed} could not be accepted — delivery to addresses outside registered app users needs a connected custom domain on a paid plan.
                </p>
              )}
              {result.smsCount > 0 && (
                <p className="mt-1">
                  {result.smsCount} subscriber{result.smsCount === 1 ? "" : "s"} opted for SMS — SMS sending needs an SMS gateway connected.
                </p>
              )}
            </div>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Close</Button>
            <Button type="submit" disabled={busy}>
              {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-1.5 h-4 w-4" />} Send Update
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}