import { useState } from "react";
import { Link } from "@/lib/router";
import { useServerFn } from "@/lib/router";
import {
  LayoutDashboard, Users, CalendarDays, Library, Megaphone, BellRing, Inbox,
  ExternalLink, LogOut, Telescope, Menu, UserCog, Settings as SettingsIcon,
  BarChart3, History, UserCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import AccountDeactivated from "@/components/AccountDeactivated";
import { useAuth } from "@/lib/AuthContext";
import { can, isActiveUser, resolvePortalRole, roleLabel } from "@/lib/portalRoles";
import { recordLogout } from "@/lib/portal-auth-fns";

const MANAGEMENT_NAV = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true, module: "dashboard" },
  { to: "/admin/members", label: "Members", icon: Users, module: "members" },
  { to: "/admin/activities", label: "Activities", icon: CalendarDays, module: "activities" },
  { to: "/admin/library", label: "Content Library", icon: Library, module: "library" },
  { to: "/admin/announcements", label: "Announcements", icon: Megaphone, module: "announcements" },
  { to: "/admin/subscribers", label: "Subscribers", icon: BellRing, module: "subscribers" },
  { to: "/admin/messages", label: "Messages", icon: Inbox, module: "messages" },
  { to: "/admin/reports", label: "Reports", icon: BarChart3, module: "reports" },
  { to: "/admin/logs", label: "Activity Logs", icon: History, module: "logs" },
];

const NAV_BY_ROLE = {
  super_admin: [
    ...MANAGEMENT_NAV,
    { to: "/admin/users", label: "Users & Roles", icon: UserCog },
    { to: "/admin/settings", label: "Portal Settings", icon: SettingsIcon },
  ],
  admin: MANAGEMENT_NAV,
  member: [
    { to: "/member", label: "My Dashboard", icon: LayoutDashboard, exact: true, module: "dashboard" },
    { to: "/member/profile", label: "My Profile", icon: UserCircle, module: "profile" },
  ],
};

function Sidebar({ role, user, onNavigate }) {
  const nav = (NAV_BY_ROLE[role] ?? []).filter((item) => !item.module || can(user, item.module, "view"));
  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex h-16 items-center gap-2.5 border-b border-sidebar-border px-5">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
          <Telescope className="h-5 w-5" />
        </span>
        <div className="leading-tight">
          <p className="font-heading text-sm font-bold text-white">UPAAC Portal</p>
          <p className="text-[11px] text-sidebar-foreground/60">{roleLabel({ portal_role: role })}</p>
        </div>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {nav.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            activeOptions={{ exact: item.exact }}
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-foreground/75 transition-colors hover:bg-sidebar-accent hover:text-white"
            activeProps={{ className: "!bg-sidebar-primary !text-sidebar-primary-foreground font-semibold" }}
          >
            <item.icon className="h-[18px] w-[18px]" />
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="border-t border-sidebar-border p-3">
        <Link
          to="/"
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-white"
        >
          <ExternalLink className="h-[18px] w-[18px]" /> View Portal
        </Link>
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }) {
  const { user, isLoadingAuth, logout } = useAuth();
  const logLogout = useServerFn(recordLogout);
  const [open, setOpen] = useState(false);
  const role = resolvePortalRole(user);

  // Record the sign-out in the login history, then end the session.
  const signOut = async () => {
    try {
      await logLogout();
    } catch {
      // Logging is best-effort; signing out must still work.
    }
    logout();
  };

  if (isLoadingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <p className="text-sm text-muted-foreground">Checking your access…</p>
      </div>
    );
  }

  if (user && !isActiveUser(user)) return <AccountDeactivated email={user.email} />;

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="fixed inset-y-0 left-0 w-64">
          <Sidebar role={role} user={user} />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border bg-background/90 px-4 backdrop-blur md:px-6">
          <div className="flex items-center gap-3">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="lg:hidden" aria-label="Open dashboard menu">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72 border-0 p-0">
                <SheetTitle className="sr-only">Dashboard navigation</SheetTitle>
                <Sidebar role={role} user={user} onNavigate={() => setOpen(false)} />
              </SheetContent>
            </Sheet>
            <div className="leading-tight">
              <p className="font-heading text-sm font-semibold text-primary">UPAAC Digital Portal</p>
              <p className="text-xs text-muted-foreground">{roleLabel(user)} Dashboard</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="hidden sm:inline-flex">{roleLabel(user)}</Badge>
            <span className="hidden max-w-[200px] truncate text-sm text-muted-foreground md:inline">{user?.email}</span>
            <Button variant="outline" size="sm" onClick={signOut}>
              <LogOut className="mr-1.5 h-4 w-4" /> Sign out
            </Button>
          </div>
        </header>
        <main className="flex-1 p-4 md:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}