import { useEffect, useState } from "react";
import { useServerFn } from "@/lib/router";
import { toast } from "sonner";
import { Loader2, Upload } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { adminSaveLibraryItem } from "@/lib/admin-fns";
import { LIBRARY_CATEGORIES } from "@/lib/portal-data";

const EMPTY = {
  title: "", category: "lecture", description: "", media_type: "link", media_url: "", file_uri: "",
  thumbnail: "", author: "", tags: "", publish_date: "", access: "public", status: "published",
};

const MEDIA_TYPES = [
  { value: "video", label: "Video" },
  { value: "document", label: "Document" },
  { value: "image", label: "Image" },
  { value: "audio", label: "Audio" },
  { value: "link", label: "External Link" },
];

export default function ContentForm({ open, onOpenChange, initial, onSaved }) {
  const save = useServerFn(adminSaveLibraryItem);
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState("");

  useEffect(() => {
    if (!open) return;
    setForm(initial ? { ...EMPTY, ...initial, tags: (initial.tags ?? []).join(", ") } : EMPTY);
  }, [open, initial]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const uploadFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading("file");
    try {
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
      setForm((f) => ({ ...f, file_uri, media_type: f.media_type === "link" ? "document" : f.media_type }));
      toast.success("Document uploaded (stored privately)");
    } catch {
      toast.error("Upload failed. Please try again.");
    } finally {
      setUploading("");
      e.target.value = "";
    }
  };

  const uploadThumbnail = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading("thumb");
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      setForm((f) => ({ ...f, thumbnail: file_url }));
      toast.success("Thumbnail uploaded (stored publicly — anyone with the link can open it)");
    } catch {
      toast.error("Upload failed. Please try again.");
    } finally {
      setUploading("");
      e.target.value = "";
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const data = {
        title: form.title,
        category: form.category,
        description: form.description,
        media_type: form.media_type,
        media_url: form.media_url,
        file_uri: form.file_uri,
        thumbnail: form.thumbnail,
        author: form.author,
        tags: form.tags.split(",").map((s) => s.trim()).filter(Boolean),
        publish_date: form.publish_date,
        access: form.access,
        status: form.status,
      };
      await save({ data: { id: initial?.id, data } });
      toast.success(initial?.id ? "Resource updated" : "Resource added");
      onOpenChange(false);
      onSaved?.();
    } catch {
      toast.error("Could not save the resource. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{initial?.id ? "Edit Resource" : "Add Resource"}</DialogTitle>
          <DialogDescription>Upload documents, videos and pictures with categorised details for the Content Library.</DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="l-title">Title *</Label>
            <Input id="l-title" required value={form.title} onChange={set("title")} />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Select value={form.category} onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {LIBRARY_CATEGORIES.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Media type</Label>
              <Select value={form.media_type} onValueChange={(v) => setForm((f) => ({ ...f, media_type: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {MEDIA_TYPES.map((m) => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Access</Label>
              <Select value={form.access} onValueChange={(v) => setForm((f) => ({ ...f, access: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="public">Public</SelectItem>
                  <SelectItem value="restricted">Restricted (signed-in users)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="l-url">Video / resource link (YouTube or external URL)</Label>
            <Input id="l-url" value={form.media_url} onChange={set("media_url")} placeholder="https://…" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Upload document / file</Label>
              <div className="flex items-center gap-2">
                <label className="inline-flex cursor-pointer items-center rounded-md border border-input bg-background px-3 py-1.5 text-sm font-medium shadow-sm transition-colors hover:bg-accent">
                  {uploading === "file" ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Upload className="mr-1.5 h-4 w-4" />}
                  Choose file
                  <input type="file" className="hidden" disabled={uploading === "file"} onChange={uploadFile} />
                </label>
                {form.file_uri && <span className="truncate text-xs text-muted-foreground">File attached ✓</span>}
              </div>
              <p className="text-xs text-muted-foreground">Stored privately; visitors get a secure, time-limited link.</p>
            </div>
            <div className="space-y-1.5">
              <Label>Thumbnail</Label>
              <div className="flex items-center gap-2">
                <label className="inline-flex cursor-pointer items-center rounded-md border border-input bg-background px-3 py-1.5 text-sm font-medium shadow-sm transition-colors hover:bg-accent">
                  {uploading === "thumb" ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Upload className="mr-1.5 h-4 w-4" />}
                  Upload image
                  <input type="file" accept="image/*" className="hidden" disabled={uploading === "thumb"} onChange={uploadThumbnail} />
                </label>
                {form.thumbnail && <span className="truncate text-xs text-muted-foreground">Image set ✓</span>}
              </div>
              <Input value={form.thumbnail} onChange={set("thumbnail")} placeholder="…or paste an image URL" className="mt-2" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="l-desc">Description</Label>
            <Textarea id="l-desc" rows={3} value={form.description} onChange={set("description")} />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="l-author">Author / Source</Label>
              <Input id="l-author" value={form.author} onChange={set("author")} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="l-date">Publish date</Label>
              <Input id="l-date" type="date" value={form.publish_date} onChange={set("publish_date")} />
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
            <Label htmlFor="l-tags">Tags (comma separated)</Label>
            <Input id="l-tags" value={form.tags} onChange={set("tags")} placeholder="lecture, cosmology" />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={busy || !!uploading}>
              {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} {initial?.id ? "Save Changes" : "Add Resource"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}