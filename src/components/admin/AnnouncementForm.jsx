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
import { adminSaveAnnouncement } from "@/lib/admin-fns";
import { NEWS_CATEGORIES } from "@/lib/portal-data";

const EMPTY = {
  title: "", category: "news", summary: "", body: "", image: "", publish_date: "",
  is_pinned: false, status: "published",
};

export default function AnnouncementForm({ open, onOpenChange, initial, onSaved }) {
  const save = useServerFn(adminSaveAnnouncement);
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(initial ? { ...EMPTY, ...initial } : EMPTY);
  }, [open, initial]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const data = {
        title: form.title,
        category: form.category,
        summary: form.summary,
        body: form.body,
        image: form.image,
        publish_date: form.publish_date,
        is_pinned: form.is_pinned,
        status: form.status,
      };
      await save({ data: { id: initial?.id, data } });
      toast.success(initial?.id ? "Announcement updated" : "Announcement published");
      onOpenChange(false);
      onSaved?.();
    } catch {
      toast.error("Could not save the announcement. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{initial?.id ? "Edit Announcement" : "New Announcement"}</DialogTitle>
          <DialogDescription>Publish news, notices and achievements on the public portal.</DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="n-title">Title *</Label>
            <Input id="n-title" required value={form.title} onChange={set("title")} />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Select value={form.category} onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {NEWS_CATEGORIES.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="n-date">Publish date</Label>
              <Input id="n-date" type="date" value={form.publish_date} onChange={set("publish_date")} />
            </div>
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select value={form.status} onValueChange={(v) => setForm((f) => ({ ...f, status: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="published">Published</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="n-summary">Short summary</Label>
            <Textarea id="n-summary" rows={2} value={form.summary} onChange={set("summary")} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="n-body">Full text</Label>
            <Textarea id="n-body" rows={6} value={form.body} onChange={set("body")} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="n-image">Image URL</Label>
            <Input id="n-image" value={form.image} onChange={set("image")} placeholder="https://…" />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <Checkbox checked={form.is_pinned} onCheckedChange={(v) => setForm((f) => ({ ...f, is_pinned: !!v }))} />
            Pin this announcement
          </label>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={busy}>
              {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} {initial?.id ? "Save Changes" : "Publish"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}