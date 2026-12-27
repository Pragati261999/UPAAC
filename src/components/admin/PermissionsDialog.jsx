import { useEffect, useState } from "react";
import { useServerFn } from "@/lib/router";
import { toast } from "sonner";
import { Loader2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PERMISSION_ACTIONS, PERMISSION_MODULES, PORTAL_ROLES, defaultPermissions, normalizePermissions } from "@/lib/portalRoles";
import { saveUserPermissions } from "@/lib/portal-auth-fns";

// Super Admin: view and customise one user's module permissions (View, Add, Edit, Delete, Download).
export default function PermissionsDialog({ user, open, onOpenChange, onSaved }) {
  const save = useServerFn(saveUserPermissions);
  const [draft, setDraft] = useState(null);
  const [busy, setBusy] = useState(false);
  const role = user?.portal_role || "member";
  const readOnly = role === "super_admin";

  useEffect(() => {
    if (!open || !user) return;
    setDraft(readOnly ? defaultPermissions("super_admin") : normalizePermissions(role, user.permissions));
  }, [open, user, role, readOnly]);

  if (!user) return null;

  const toggle = (mod, action) =>
    setDraft((prev) => ({ ...prev, [mod]: { ...prev[mod], [action]: !prev?.[mod]?.[action] } }));

  const submit = async () => {
    setBusy(true);
    try {
      await save({ data: { id: user.id, permissions: draft } });
      toast.success(`Permissions saved for ${user.email || user.full_name}`);
      onOpenChange(false);
      onSaved();
    } catch (err) {
      toast.error(err?.message || "Could not save permissions.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-gold" /> Manage Permissions
          </DialogTitle>
          <DialogDescription>
            {user.full_name || user.email} · {user.email}
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Assigned role:</span>
          <Badge variant="secondary">{PORTAL_ROLES[role]?.label || role}</Badge>
        </div>
        {readOnly && (
          <p className="text-xs text-muted-foreground">
            Super Admin always has full access to every module and action.
          </p>
        )}

        <div className="max-h-[55vh] overflow-auto rounded-xl border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Module</TableHead>
                {PERMISSION_ACTIONS.map((a) => (
                  <TableHead key={a.key} className="text-center">{a.label}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {PERMISSION_MODULES.map((mod) => (
                <TableRow key={mod.key}>
                  <TableCell className="font-medium text-foreground">{mod.label}</TableCell>
                  {PERMISSION_ACTIONS.map((a) => (
                    <TableCell key={a.key} className="text-center">
                      {mod.actions.includes(a.key) ? (
                        <Checkbox
                          checked={!!draft?.[mod.key]?.[a.key]}
                          onCheckedChange={() => toggle(mod.key, a.key)}
                          disabled={readOnly || busy}
                          aria-label={`${mod.label} ${a.label}`}
                          className="mx-auto"
                        />
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={busy}>Close</Button>
          {!readOnly && (
            <Button onClick={submit} disabled={busy || !draft}>
              {busy && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />} Save Permissions
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}