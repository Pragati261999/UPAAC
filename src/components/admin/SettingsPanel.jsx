import { useRef, useState } from "react";
import { useServerFn } from "@/lib/router";
import { toast } from "sonner";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Image } from "@/components/ui/image";
import { savePortalSettings } from "@/lib/portal-auth-fns";

// Super Admin only: public registration switch and the portal logo.
export default function SettingsPanel({ settings, onChanged }) {
  const save = useServerFn(savePortalSettings);
  const fileRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const logoUrl = settings?.logo_url || "";

  const toggleRegistration = async (value) => {
    setBusy(true);
    try {
      await save({ data: { registration_enabled: value } });
      toast.success(value ? "Public registration enabled" : "Public registration disabled");
      onChanged();
    } catch (err) {
      toast.error(err?.message || "Could not save the setting.");
    } finally {
      setBusy(false);
    }
  };

  const onPickLogo = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file.");
      return;
    }
    setUploading(true);
    try {
      // Public logo: it is shown to every visitor on the public portal.
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      await save({ data: { logo_url: file_url } });
      toast.success("Logo updated");
      onChanged();
    } catch (err) {
      toast.error(err?.message || "Could not upload the logo.");
    } finally {
      setUploading(false);
    }
  };

  const removeLogo = async () => {
    setBusy(true);
    try {
      await save({ data: { logo_url: "" } });
      toast.success("Logo removed");
      onChanged();
    } catch (err) {
      toast.error(err?.message || "Could not remove the logo.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardContent className="p-6">
          <h2 className="font-heading text-lg font-semibold text-primary">Public registration</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            When enabled, visitors can sign up as a <span className="font-medium text-foreground">Member</span>.
            Super Admin and Admin accounts can only be created by a Super Admin.
          </p>
          <div className="mt-5 flex items-center justify-between gap-4 rounded-xl border border-border p-4">
            <div>
              <p className="text-sm font-medium text-foreground">Allow public Member registration</p>
              <p className="text-xs text-muted-foreground">{settings?.registration_enabled ? "Registration is open" : "Registration is closed"}</p>
            </div>
            <Switch
              checked={Boolean(settings?.registration_enabled)}
              onCheckedChange={toggleRegistration}
              disabled={busy}
              aria-label="Toggle public registration"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <h2 className="font-heading text-lg font-semibold text-primary">Portal logo</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            Shown in the public portal header and footer in place of the default telescope mark.
          </p>
          <div className="mt-5 flex items-center gap-4">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-muted">
              {logoUrl ? (
                <Image src={logoUrl} alt="Portal logo" className="h-full w-full object-contain p-1.5" fittingType="fit" />
              ) : (
                <span className="text-xs text-muted-foreground">No logo</span>
              )}
            </div>
            <div className="flex flex-col gap-2">
              <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" className="hidden" onChange={onPickLogo} />
              <Button type="button" variant="outline" onClick={() => fileRef.current?.click()} disabled={uploading || busy}>
                {uploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ImagePlus className="mr-2 h-4 w-4" />}
                {uploading ? "Uploading…" : logoUrl ? "Replace logo" : "Upload logo"}
              </Button>
              {logoUrl && (
                <Button type="button" variant="ghost" onClick={removeLogo} disabled={busy || uploading}>
                  <Trash2 className="mr-2 h-4 w-4" /> Remove logo
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}