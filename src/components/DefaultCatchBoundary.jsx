import { isRouteErrorResponse, useRouteError } from "react-router-dom";
import { Link, useRouter } from "@/lib/router";
import { Button } from "@/components/ui/button";
import { NotFound } from "@/components/NotFound";

// Router error element (also usable with an explicit `error` prop). A 404 Response
// thrown by a loader (notFound()) renders the NotFound screen.
export function DefaultCatchBoundary({ error: errorProp }) {
  const routeError = useRouteError();
  const error = errorProp ?? routeError;
  const router = useRouter();

  if (isRouteErrorResponse(error) && error.status === 404) {
    return <NotFound />;
  }

  const message = error?.message || error?.statusText || "Something went wrong.";

  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 py-24 text-center">
      <p className="text-5xl font-semibold tracking-tight text-primary">Oops</p>
      <p className="max-w-md text-muted-foreground">{message}</p>
      <div className="flex gap-2">
        <Button variant="outline" onClick={() => router.invalidate()}>
          Try again
        </Button>
        <Button asChild>
          <Link to="/">Home</Link>
        </Button>
      </div>
    </div>
  );
}

export default DefaultCatchBoundary;
