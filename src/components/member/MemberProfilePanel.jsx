import { useState } from "react";
import { useServerFn } from "@/lib/router";
import { toast } from "sonner";
import { History, IdCard, Loader2, Save, UserCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { updateMyProfile } from "@/lib/portal-auth-fns";
import { useAuth } from "@/lib/AuthContext";
import { PORTAL_ROLES, can } from "@/lib/portalRoles";
import { formatDate, labelFor, MEMBER_CATEGORIES } from "@/lib/portal-data";

const formatWhen = (value) =>
  value
    ? new Date(value).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Kolkata",
      })
    : "—";

const STATUS_STYLES = {
  active: "bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/15",
  inactive: "bg-muted text-muted-foreground hover:bg-muted",
  deceased: "bg-destructive/10 text-destructive hover:bg-destructive/10",
};

// A member's own profile: editable contact details, membership record and sign-in history.
export default function MemberProfilePanel({ data, onChanged }) {
  const save = useServerFn(updateMyProfile);
  const { user: me } = useAuth();
  const canEdit = can(me, "profile", "edit");
  const profile = data?.profile ?? {};
  const membership = data?.membership ?? null;
  const logins = data?.logins ?? [];
  const [form, setForm] = useState({
    phone: profile.phone || "",
    institution: profile.institution || "",
    research_interests: profile.research_interests || "",
  });
  const [busy, setBusy] = useState(false);

  const setField = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await save({ data: form });
      toast.success("Profile updated");
      onChanged();
    } catch (err) {
      toast.error(err?.message || "Could not save your profile.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardContent className="p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/5 text-primary">
              <UserCircle className="h-6 w-6" />
            </span>
            <div className="min-w-0">
              <h2 className="font-heading text-lg font-semibold text-primary">My profile</h2>
              <p className="text-xs text-muted-foreground">Update the details UPAAC keeps on your account.</p>
            </div>
          </div>

          <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
            <div className="rounded-lg border border-border p-3">
              <dt className="text-xs text-muted-foreground">Full name</dt>
              <dd className="mt-0.5 font-medium text-foreground">{profile.full_name || "—"}</dd>
            </div>
            <div className="rounded-lg border border-border p-3">
              <dt className="text-xs text-muted-foreground">Email (sign-in)</dt>
              <dd className="mt-0.5 truncate font-medium text-foreground">{profile.email || "—"}</dd>
            </div>
            <div className="rounded-lg border border-border p-3">
              <dt className="text-xs text-muted-foreground">Portal role</dt>
              <dd className="mt-0.5">
                <Badge variant="secondary">{PORTAL_ROLES[profile.portal_role]?.label || "Member"}</Badge>
              </dd>
            </div>
            <div className="rounded-lg border border-border p-3">
              <dt className="text-xs text-muted-foreground">Account status</dt>
              <dd className="mt-0.5">
                <Badge className={profile.is_active ? STATUS_STYLES.active : STATUS_STYLES.deceased}>
                  {profile.is_active ? "Active" : "Deactivated"}
                </Badge>
              </dd>
            </div>
          </dl>

          {!canEdit && (
            <p className="mt-6 rounded-lg border border-border bg-muted/40 p-3 text-xs text-muted-foreground">
              Your permissions do not include editing your profile. Contact a Super Admin to change this.
            </p>
          )}
          {canEdit && (
          <form onSubmit={submit} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="profile-phone">Phone</Label>
                <Input id="profile-phone" value={form.phone} onChange={setField("phone")} placeholder="Optional" maxLength={20} disabled={busy} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="profile-institution">Institution</Label>
                <Input id="profile-institution" value={form.institution} onChange={setField("institution")} placeholder="College, university or organisation" maxLength={200} disabled={busy} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="profile-interests">Research interests</Label>
              <Textarea
                id="profile-interests"
                value={form.research_interests}
                onChange={setField("research_interests")}
                placeholder="e.g. Variable stars, exoplanets, astrophotography"
                rows={3}
                maxLength={1000}
                disabled={busy}
              />
            </div>
            <Button type="submit" disabled={busy}>
              {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              Save profile
            </Button>
          </form>
          )}
        </CardContent>
      </Card>

      <div className="space-y-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/5 text-primary">
                <IdCard className="h-6 w-6" />
              </span>
              <h2 className="font-heading text-lg font-semibold text-primary">Membership details</h2>
            </div>
            {membership ? (
              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Membership ID</dt>
                  <dd className="text-right font-medium text-foreground">{membership.membership_id || "—"}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Type</dt>
                  <dd className="text-right text-foreground">{labelFor(MEMBER_CATEGORIES, membership.membership_type) || "—"}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Member since</dt>
                  <dd className="text-right text-foreground">{membership.join_year || "—"}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Designation</dt>
                  <dd className="text-right text-foreground">{membership.designation || "—"}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Institution</dt>
                  <dd className="text-right text-foreground">{membership.institution || "—"}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Status</dt>
                  <dd className="text-right">
                    <Badge className={STATUS_STYLES[membership.status] ?? STATUS_STYLES.active}>
                      {membership.status || "active"}
                    </Badge>
                  </dd>
                </div>
              </dl>
            ) : (
              <p className="mt-4 text-sm text-muted-foreground">
                No membership record is linked to your email yet. Contact UPAAC to have your membership details added.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/5 text-primary">
                <History className="h-6 w-6" />
              </span>
              <h2 className="font-heading text-lg font-semibold text-primary">Recent sign-in activity</h2>
            </div>
            <div className="mt-4 space-y-2">
              {logins.length === 0 && <p className="text-sm text-muted-foreground">No sign-in history recorded yet.</p>}
              {logins.map((entry) => (
                <div key={entry.id} className="flex items-center justify-between gap-3 rounded-lg border border-border p-3">
                  <div>
                    <p className="text-sm font-medium capitalize text-foreground">{entry.action}</p>
                    <p className="text-xs text-muted-foreground">{formatWhen(entry.created_date)}</p>
                  </div>
                  <Badge variant="secondary" className="shrink-0">{entry.action === "login" ? "Signed in" : "Signed out"}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}