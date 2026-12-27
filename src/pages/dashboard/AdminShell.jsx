import { Outlet } from "@/lib/router";
import DashboardLayout from "@/components/DashboardLayout";

export default function AdminShell() {
  return (
    <DashboardLayout>
      <Outlet />
    </DashboardLayout>
  );
}
