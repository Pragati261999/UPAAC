import { useState } from "react";
import { useServerFn } from "@/lib/router";
import { toast } from "sonner";
import { ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import PermissionsDialog from "@/components/admin/PermissionsDialog";
import { useAuth } from "@/lib/AuthContext";
import { PORTAL_ROLES, ROLE_VALUES } from "@/lib/portalRoles";
import { updatePortalUser } from "@/lib/portal-auth-fns";

// Super Admin only: assign portal roles, activate/deactivate accounts and manage permissions.
export default function UsersPanel({ users, onChanged }) {
  const { user: me } = useAuth();
  const update = useServerFn(updatePortalUser);
  const [busyId, setBusyId] = useState(null);
  const [permUser, setPermUser] = useState(null);

  const run = async (target, patch, success) => {
    setBusyId(target.id);
    try {
      await update({ data: { id: target.id, ...patch } });
      toast.success(success);
      onChanged();
    } catch (err) {
      toast.error(err?.message || "Could not update the user.");
    } finally {
      setBusyId(null);
    }
  };

  const changeRole = (u, portal_role) => {
    if (portal_role === u.portal_role) return;
    run(u, { portal_role }, `${u.email || u.full_name} is now ${PORTAL_ROLES[portal_role].label}`);
  };

  const toggleActive = (u) => {
    const next = !u.is_active;
    run(u, { is_active: next }, next ? `${u.email || u.full_name} activated` : `${u.email || u.full_name} deactivated`);
  };

  return (
    <>
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead className="w-[190px]">Role</TableHead>
              <TableHead className="hidden sm:table-cell">Status</TableHead>
              <TableHead className="w-[150px] text-right">Access</TableHead>
              <TableHead className="w-[200px] text-right">Permissions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((u) => {
              const isSelf = u.id === me?.id;
              // Super Admin accounts are protected: no one can change their role or deactivate them.
              const protectedRow = u.portal_role === "super_admin";
              const locked = isSelf || protectedRow;
              const busy = busyId === u.id;
              return (
                <TableRow key={u.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-foreground">{u.full_name || u.email || "—"}</p>
                      {isSelf && <Badge variant="secondary">You</Badge>}
                      {protectedRow && <Badge variant="secondary">Protected</Badge>}
                    </div>
                    <p className="truncate text-xs text-muted-foreground">{u.email}</p>
                  </TableCell>
                  <TableCell>
                    <Select value={u.portal_role} onValueChange={(value) => changeRole(u, value)} disabled={locked || busy}>
                      <SelectTrigger aria-label="Portal role"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {ROLE_VALUES.map((r) => (
                          <SelectItem key={r} value={r}>{PORTAL_ROLES[r].label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <Badge className={u.is_active ? "bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/15" : "bg-destructive/10 text-destructive hover:bg-destructive/10"}>
                      {u.is_active ? "Active" : "Deactivated"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <span className="text-xs text-muted-foreground">{u.is_active ? "Active" : "Off"}</span>
                      <Switch
                        checked={u.is_active}
                        onCheckedChange={() => toggleActive(u)}
                        disabled={locked || busy}
                        aria-label={u.is_active ? "Deactivate account" : "Activate account"}
                      />
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="outline" size="sm" onClick={() => setPermUser(u)}>
                      <ShieldCheck className="mr-1.5 h-4 w-4" /> Manage Permissions
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <PermissionsDialog
        user={permUser}
        open={!!permUser}
        onOpenChange={(open) => !open && setPermUser(null)}
        onSaved={onChanged}
      />
    </>
  );
}