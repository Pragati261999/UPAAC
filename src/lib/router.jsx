// Compatibility shim: lets components written for TanStack Router / Start keep their
// imports while running on react-router-dom. Reused components import Link / Outlet /
// useNavigate / useRouterState / useServerFn / useRouter from here instead of from
// "@tanstack/react-router" / "@tanstack/react-start".

import {
  Link as RRLink,
  NavLink,
  Outlet,
  useLocation,
  useNavigate as useRRNavigate,
  useParams,
  useSearchParams,
  useLoaderData,
  useRevalidator,
} from "react-router-dom";
import { cn } from "@/lib/utils";

export { Outlet, useLocation, useParams, useSearchParams, useLoaderData };

// Build an href from TanStack-style { to, params, hash, search }.
export function buildHref(to, params, hash, search) {
  let path = to || "";
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      path = path.replace(`$${k}`, encodeURIComponent(v));
    }
  }
  if (search) {
    if (typeof search === "string") {
      path += search.startsWith("?") ? search : `?${search}`;
    } else if (typeof search === "object") {
      const qs = new URLSearchParams(
        Object.fromEntries(Object.entries(search).filter(([, v]) => v != null && v !== "")),
      ).toString();
      if (qs) path += `?${qs}`;
    }
  }
  if (hash) path += `#${hash}`;
  return path;
}

// Link with TanStack-flavoured props: `to`, `params`, `hash`, `search`,
// `activeProps`, `activeOptions`. `asChild`-style usage is unaffected.
export function Link({
  to,
  params,
  hash,
  search,
  activeProps,
  activeOptions,
  className,
  children,
  ...rest
}) {
  const href = buildHref(to, params, hash, search);
  if (activeProps || activeOptions) {
    const activeClassName = activeProps?.className;
    const { className: _ignore, ...activeRest } = activeProps || {};
    return (
      <NavLink
        to={href}
        end={activeOptions?.exact}
        className={({ isActive }) => cn(className, isActive && activeClassName)}
        {...activeRest}
        {...rest}
      >
        {children}
      </NavLink>
    );
  }
  return (
    <RRLink to={href} className={className} {...rest}>
      {children}
    </RRLink>
  );
}

export { NavLink };

// navigate({ to, params, hash, search, replace }) OR navigate("/path").
export function useNavigate() {
  const navigate = useRRNavigate();
  return (opts) => {
    if (typeof opts === "string") return navigate(opts);
    if (!opts) return undefined;
    return navigate(buildHref(opts.to, opts.params, opts.hash, opts.search), {
      replace: opts.replace,
    });
  };
}

// useRouterState({ select }) — minimal: exposes location.
export function useRouterState({ select } = {}) {
  const location = useLocation();
  const state = {
    location: {
      pathname: location.pathname,
      search: location.search,
      hash: location.hash,
      href: `${location.pathname}${location.search}${location.hash}`,
    },
  };
  return select ? select(state) : state;
}

// useRouter().invalidate() -> re-run the current route loaders.
export function useRouter() {
  const { revalidate } = useRevalidator();
  return { invalidate: revalidate };
}

// Server functions become plain async functions; useServerFn just returns them.
export function useServerFn(fn) {
  return fn;
}

// Thrown from a loader to trigger the 404 route.
export function notFound() {
  return new Response("Not found", { status: 404 });
}
