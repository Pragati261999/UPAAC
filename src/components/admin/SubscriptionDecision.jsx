import { useState } from "react";
import { useServerFn } from "@/lib/router";
import { useRouter } from "@/lib/router";
import { toast } from "sonner";
import { Check, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { adminDecideSubscription } from "@/lib/admin-fns";

// Super Admin actions for one pending membership request: Approve (activates the
// membership, issues the membership ID, enables login and emails the applicant)
// or Reject (emails the applicant and activates nothing).
export default function SubscriptionDecision({ request, onDone }) {
  const decide = useServerFn(adminDecideSubscription);
  const router = useRouter();
  const [busy, setBusy] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const run = async (decision) => {
    setBusy(decision);
    try {
      const res = await decide({ data: { id: request.id, decision } });
      const mail = res.emailSent === false ? " Email notification could not be sent." : "";
      toast.success(
        decision === "approve"
          ? `Membership approved — ${res.membership_id || "ID issued"}.${mail}`
          : `Request rejected.${mail}`,
      );
      setConfirmOpen(false);
      if (onDone) onDone();
      else router.invalidate();
    } catch (err) {
      toast.error(err?.message || "Could not update this request.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-end gap-1.5">
      <Button size="sm" onClick={() => run("approve")} disabled={Boolean(busy)}>
        {busy === "approve" ? <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" /> : <Check className="mr-1 h-3.5 w-3.5" />} Approve
      </Button>
      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogTrigger asChild>
          <Button size="sm" variant="outline" className="text-destructive hover:text-destructive" disabled={Boolean(busy)}>
            {busy === "reject" ? <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" /> : <X className="mr-1 h-3.5 w-3.5" />} Reject
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reject this membership request?</AlertDialogTitle>
            <AlertDialogDescription>
              {request.full_name} ({request.email}) will be emailed that the request was not approved. No account or
              membership will be activated.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={Boolean(busy)}>Cancel</AlertDialogCancel>
            <Button
              type="button"
              disabled={Boolean(busy)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => run("reject")}
            >
              {busy === "reject" ? "Rejecting…" : "Reject request"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}