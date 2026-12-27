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
import { adminSaveActivity } from "@/lib/admin-fns";
import { ACTIVITY_TYPES } from "@/lib/portal-data";

const EMPTY = {
  title: "", type: "event", summary: "", description: "", start_date: "", end_date: "", time: "",
  venue: "", mode: "offline", image: "", registration_url: "", status: "upcoming", featured: false,
  is_public: true, tags: "",
};

export default function ActivityForm({ open, onOpenChange, initial, onSaved }) {
  const save = useServerFn(adminSaveActivity);
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(initial ? { ...EMPTY, ...initial, tags: (initial.tags ?? []).join(", ") } : EMPTY);
  }, [open, initial]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const data = {
        title: form.title,
        type: form.type,
        summary: form.summary,
        description: form.description,
        start_date: form.start_date,
        end_date: form.end_date,
        time: form.time,
        venue: form.venue,
        mode: form.mode,
        image: form.image,
        registration_url: form.registration_url,
        status: form.status,
        featured: form.featured,
        is_public: form.is_public,
        tags: form.tags.split(",").map((s) => s.trim()).filter(Boolean),
      };
      await save({ data: { id: initial?.id, data } });
      toast.success(initial?.id ? "Activity updated" : "Activity added");
      onOpenChange(false);
      onSaved?.();
    } catch {
      toast.error("Could not save the activity. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{initial?.id ? "Edit Activity" : "Add Activity"}</DialogTitle>
          <DialogDescription>Publish upcoming activities, workshops, competitions and more.</DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="a-title">Title *</Label>
            <Input id="a-title" required value={form.title} onChange={set("title")} />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label>Type</Label>
              <Select value={form.type} onValueChange={(v) => setForm((f) => ({ ...f, type: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {ACTIVITY_TYPES.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select value={form.status} onValueChange={(v) => setForm((f) => ({ ...f, status: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="upcoming">Upcoming</SelectItem>
                  <SelectItem value="ongoing">Ongoing</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Mode</Label>
              <Select value={form.mode} onValueChange={(v) => setForm((f) => ({ ...f, mode: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="offline">Offline</SelectItem>
                  <SelectItem value="online">Online</SelectItem>
                  <SelectItem value="hybrid">Hybrid</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="a-start">Start date</Label>
              <Input id="a-start" type="date" value={form.start_date} onChange={set("start_date")} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="a-end">End date</Label>
              <Input id="a-end" type="date" value={form.end_date} onChange={set("end_date")} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="a-time">Time</Label>
              <Input id="a-time" value={form.time} onChange={set("time")} placeholder="e.g. 6:00 PM – 9:00 PM" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="a-venue">Venue</Label>
              <Input id="a-venue" value={form.venue} onChange={set("venue")} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="a-summary">Short summary</Label>
            <Textarea id="a-summary" rows={2} value={form.summary} onChange={set("summary")} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="a-desc">Full description</Label>
            <Textarea id="a-desc" rows={4} value={form.description} onChange={set("description")} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="a-image">Image URL</Label>
              <Input id="a-image" value={form.image} onChange={set("image")} placeholder="https://…" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="a-reg">Registration link</Label>
              <Input id="a-reg" value={form.registration_url} onChange={set("registration_url")} placeholder="https://…" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="a-tags">Tags (comma separated)</Label>
            <Input id="a-tags" value={form.tags} onChange={set("tags")} placeholder="workshop, students" />
          </div>
          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 text-sm">
              <Checkbox checked={form.featured} onCheckedChange={(v) => setForm((f) => ({ ...f, featured: !!v }))} />
              Featured
            </label>
            <label className="flex items-center gap-2 text-sm">
              <Checkbox checked={form.is_public} onCheckedChange={(v) => setForm((f) => ({ ...f, is_public: !!v }))} />
              Show on public portal
            </label>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={busy}>
              {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} {initial?.id ? "Save Changes" : "Add Activity"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}