import { useLoaderData } from "@/lib/router";
import { PageHeader } from "@/components/admin/ui";
import ReportsPanel from "@/components/admin/ReportsPanel";
import { adminReportData } from "@/lib/admin-fns";

export async function adminReportsLoader() {
  return adminReportData();
}

export default function AdminReports() {
  const data = useLoaderData();
  return (
    <div>
      <PageHeader
        title="Reports"
        description="Summary of portal records and downloadable CSV exports for members, activities, library and subscribers."
      />
      <ReportsPanel data={data} />
    </div>
  );
}
