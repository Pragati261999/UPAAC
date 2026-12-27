import { ShieldAlert, LogOut, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/AuthContext";

// Shown to a signed-in user whose account a Super Admin has deactivated.
export default function AccountDeactivated({ email }) {
  const { logout } = useAuth();
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <ShieldAlert className="h-7 w-7" />
        </span>
        <h1 className="mt-4 font-heading text-2xl font-bold text-primary">Account deactivated</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {email ? (
            <>
              The account <span className="font-medium text-foreground">{email}</span> has been deactivated by the UPAAC
              Super Admin. Please contact UPAAC if you believe this is a mistake.
            </>
          ) : (
            "This account has been deactivated by the UPAAC Super Admin. Please contact UPAAC if you believe this is a mistake."
          )}
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button asChild variant="outline">
            <a href="/"><ArrowLeft className="mr-1.5 h-4 w-4" /> Public Portal</a>
          </Button>
          <Button onClick={() => logout()}>
            <LogOut className="mr-1.5 h-4 w-4" /> Sign out
          </Button>
        </div>
      </div>
    </div>
  );
}