import { useLoaderData, useRouter } from "@/lib/router";
import { PageHeader } from "@/components/admin/ui";
import SettingsPanel from "@/components/admin/SettingsPanel";
import { getPortalSettings } from "@/lib/portal-auth-fns";

export async function adminSettingsLoader() {
  return getPortalSettings();
}

export default function AdminSettings() {
  const settings = useLoaderData();
  const router = useRouter();
  return (
    <div>
      <PageHeader
        title="Portal Settings"
        description="Control whether visitors may register and upload the UPAAC portal logo."
      />
      <SettingsPanel settings={settings} onChanged={() => router.invalidate()} />
    </div>
  );
}
