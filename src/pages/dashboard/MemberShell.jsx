import { Outlet } from "@/lib/router";
import DashboardLayout from "@/components/DashboardLayout";

export default function MemberShell() {
  return (
    <DashboardLayout>
      <Outlet />
    </DashboardLayout>
  );
}
