import { useState } from "react";
import { useServerFn } from "@/lib/router";
import { toast } from "sonner";
import { Loader2, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PORTAL_ROLES, ROLE_VALUES } from "@/lib/portalRoles";
import { createPortalUser } from "@/lib/portal-auth-fns";

// Super Admin only: invite a new user and assign their portal role.
export default function AddUserDialog({ onCreated }) {
  const create = useServerFn(createPortalUser);
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState("member");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await create({ data: { email: email.trim(), full_name: fullName.trim() || undefined, portal_role: role } });
      toast.success(
        `Invitation email sent to ${email.trim()} — the ${PORTAL_ROLES[role].label} role is assigned when they accept`,
      );
      setEmail("");
      setFullName("");
      setRole("member");
      setOpen(false);
      onCreated();
    } catch (err) {
      toast.error(err?.message || "Could not create the user.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button><UserPlus className="mr-1.5 h-4 w-4" /> Add User</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create a user</DialogTitle>
          <DialogDescription>
            Only a Super Admin can create accounts or assign roles. The user receives a secure email invitation to join the
            portal and set their password; their role is applied when they first sign in.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="new-user-email">Email</Label>
            <Input id="new-user-email" type="email" required placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} disabled={busy} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="new-user-name">Full name</Label>
            <Input id="new-user-name" placeholder="Optional" value={fullName} onChange={(e) => setFullName(e.target.value)} disabled={busy} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="new-user-role">Role</Label>
            <Select value={role} onValueChange={setRole} disabled={busy}>
              <SelectTrigger id="new-user-role"><SelectValue /></SelectTrigger>
              <SelectContent>
                {ROLE_VALUES.map((r) => (
                  <SelectItem key={r} value={r}>{PORTAL_ROLES[r].label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={busy}>Cancel</Button>
            <Button type="submit" disabled={busy || !email.trim()}>
              {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Send invitation
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}