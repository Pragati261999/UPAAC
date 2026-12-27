import { useEffect, useState } from "react";
import { useServerFn } from "@/lib/router";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { adminSaveMember } from "@/lib/admin-fns";
import { MEMBER_CATEGORIES } from "@/lib/portal-data";

const EMPTY = {
  full_name: "", designation: "", institution: "", email: "", city: "", state: "", photo: "",
  membership_type: "Life Member", membership_id: "", join_year: "", bio: "", experience: "",
  research_areas: "", achievements: "", contributions: "", status: "active", is_founder: false, featured: false,
};

export default function MemberForm({ open, onOpenChange, initial, onSaved }) {
  const save = useServerFn(adminSaveMember);
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(
      initial
        ? { ...EMPTY, ...initial, join_year: initial.join_year ?? "", research_areas: (initial.research_areas ?? []).join(", ") }
        : EMPTY,
    );
  }, [open, initial]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const data = {
        full_name: form.full_name,
        designation: form.designation,
        institution: form.institution,
        email: form.email,
        city: form.city,
        state: form.state,
        photo: form.photo,
        membership_type: form.membership_type,
        membership_id: form.membership_id,
        join_year: form.join_year === "" ? null : Number(form.join_year),
        bio: form.bio,
        experience: form.experience,
        achievements: form.achievements,
        contributions: form.contributions,
        research_areas: form.research_areas.split(",").map((s) => s.trim()).filter(Boolean),
        status: form.status,
        is_founder: form.is_founder,
        featured: form.featured,
      };
      await save({ data: { id: initial?.id, data } });
      toast.success(initial?.id ? "Member updated" : "Member added");
      onOpenChange(false);
      onSaved?.();
    } catch {
      toast.error("Could not save the member. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{initial?.id ? "Edit Member" : "Add Member"}</DialogTitle>
          <DialogDescription>Maintain details of UPAAC members since inception.</DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="m-name">Full name *</Label>
              <Input id="m-name" required value={form.full_name} onChange={set("full_name")} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="m-desig">Designation</Label>
              <Input id="m-desig" value={form.designation} onChange={set("designation")} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="m-inst">Institution</Label>
              <Input id="m-inst" value={form.institution} onChange={set("institution")} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="m-email">Email</Label>
              <Input id="m-email" type="email" value={form.email} onChange={set("email")} />
            </div>
            <div className="space-y-1.5">
              <Label>Membership category</Label>
              <Select value={form.membership_type} onValueChange={(v) => setForm((f) => ({ ...f, membership_type: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {MEMBER_CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="m-mid">Membership ID</Label>
              <Input id="m-mid" value={form.membership_id} onChange={set("membership_id")} placeholder="e.g. UPAAC-L-009" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="m-year">Associated since (year)</Label>
              <Input id="m-year" type="number" min="1900" max="2100" value={form.join_year} onChange={set("join_year")} />
            </div>
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select value={form.status} onValueChange={(v) => setForm((f) => ({ ...f, status: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="deceased">Deceased</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="m-city">City</Label>
              <Input id="m-city" value={form.city} onChange={set("city")} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="m-state">State</Label>
              <Input id="m-state" value={form.state} onChange={set("state")} />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="m-photo">Photo URL</Label>
              <Input id="m-photo" value={form.photo} onChange={set("photo")} placeholder="https://…" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="m-areas">Research areas (comma separated)</Label>
            <Input id="m-areas" value={form.research_areas} onChange={set("research_areas")} placeholder="Observational Astronomy, Variable Stars" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="m-bio">Profile / Bio</Label>
            <Textarea id="m-bio" rows={3} value={form.bio} onChange={set("bio")} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="m-exp">Experience</Label>
            <Textarea id="m-exp" rows={2} value={form.experience} onChange={set("experience")} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="m-ach">Achievements</Label>
            <Textarea id="m-ach" rows={2} value={form.achievements} onChange={set("achievements")} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="m-contrib">Contributions to Astronomy</Label>
            <Textarea id="m-contrib" rows={2} value={form.contributions} onChange={set("contributions")} />
          </div>
          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 text-sm">
              <Checkbox checked={form.is_founder} onCheckedChange={(v) => setForm((f) => ({ ...f, is_founder: !!v }))} />
              Founder member
            </label>
            <label className="flex items-center gap-2 text-sm">
              <Checkbox checked={form.featured} onCheckedChange={(v) => setForm((f) => ({ ...f, featured: !!v }))} />
              Featured
            </label>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={busy}>
              {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} {initial?.id ? "Save Changes" : "Add Member"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}