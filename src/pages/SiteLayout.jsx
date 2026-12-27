import { useLoaderData } from "@/lib/router";
import Layout from "@/components/Layout";
import { getPortalSettings } from "@/lib/portal-auth-fns";

export async function siteLayoutLoader() {
  try {
    return await getPortalSettings();
  } catch {
    return { registration_enabled: true, logo_url: "" };
  }
}

export default function SiteLayout() {
  const settings = useLoaderData();
  return <Layout settings={settings} />;
}
