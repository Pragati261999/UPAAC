import { Link, useRouter } from "@/lib/router";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

// Route-level error screen for the /admin/* dashboard. Shows the actual failure
// message (with a copy button) instead of the generic "Something went wrong!",
// so a dashboard error can be diagnosed without a browser console.
export default function AdminError({ error }) {
  const router = useRouter();
  const message = error?.message || String(error ?? "Unknown error");
  const status = error?.status;
  const stack = typeof error?.stack === "string" ? error.stack.split("\n").slice(0, 6).join("\n") : "";

  const copy = () => {
    navigator.clipboard?.writeText(`${message}\n${status ? `status: ${status}\n` : ""}${stack}`).catch(() => {});
  };

  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 px-4 py-24 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
        <AlertTriangle className="h-6 w-6" />
      </span>
      <h1 className="font-heading text-2xl font-bold text-primary">The dashboard could not load</h1>
      <p className="max-w-xl break-words rounded-xl border border-border bg-card px-4 py-3 text-left text-sm text-muted-foreground">
        {message}
        {status ? <span className="mt-1 block text-xs opacity-70">Status: {status}</span> : null}
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <Button variant="outline" onClick={() => router.invalidate()}>Try again</Button>
        <Button variant="outline" onClick={copy}>Copy details</Button>
        <Button asChild><Link to="/">Back to portal</Link></Button>
      </div>
    </div>
  );
}