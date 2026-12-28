import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import hero480Asset from "../assets/performance/hero-480.webp.asset.json";
import hero800Asset from "../assets/performance/hero-800.webp.asset.json";
import manropeAsset from "../assets/performance/manrope-variable.woff2.asset.json";
import barlowAsset from "../assets/performance/barlow-condensed-variable.woff2.asset.json";
import { captureAndPersistTracking, TRACKUP_PRODUCT_ID } from "../lib/tracking";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Formação Mecânico de Motos" },
      { name: "description", content: "Formação online em mecânica de motos, do zero ao avançado." },
      { name: "author", content: "Formação Mecânico de Motos" },
      { property: "og:title", content: "Formação Mecânico de Motos" },
      { property: "og:description", content: "Aprenda mecânica de motos com mais de 80 videoaulas práticas." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@Lovable" },
    ],
    links: [
      { rel: "preload", href: hero480Asset.url, as: "image", type: "image/webp", media: "(max-width: 520px)", fetchPriority: "high" },
      { rel: "preload", href: hero800Asset.url, as: "image", type: "image/webp", media: "(min-width: 521px)", fetchPriority: "high" },
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "preload", href: manropeAsset.url, as: "font", type: "font/woff2", crossOrigin: "anonymous" },
      { rel: "preload", href: barlowAsset.url, as: "font", type: "font/woff2", crossOrigin: "anonymous" },
      { rel: "icon", href: "/favicon-mecanica.svg", type: "image/svg+xml", sizes: "any" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  useEffect(() => {
    // Store fbclid, _fbp, _fbc and UTMs without blocking rendering.
    captureAndPersistTracking();

    // Meta may create/update _fbp/_fbc shortly after the Pixel initializes.
    // Refresh the locally stored session with the freshest cookie values so
    // the checkout URL carries them to the checkout provider.
    const refreshTimers = [2500, 7500, 15000].map((delay) =>
      window.setTimeout(() => {
        captureAndPersistTracking();
      }, delay),
    );
    const refreshOnVisible = () => {
      if (document.visibilityState === "visible") {
        captureAndPersistTracking();
      }
    };
    document.addEventListener("visibilitychange", refreshOnVisible);

    let cancelled = false;

    const loadPixel = () => {
      if (cancelled || document.getElementById("moto-meta-pixel")) return;
      const script = document.createElement("script");
      script.id = "moto-meta-pixel";
      script.src = "/meta-pixel.js?v=trackup-20261228";
      script.async = true;
      document.head.appendChild(script);
    };

    // TrackUp records visits and checkout clicks, while the existing Meta script
    // owns browser Pixel events to avoid duplicate PageView/ViewContent/IC.
    if (window.location.pathname === "/" && !(navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl && navigator.doNotTrack !== "1" && !document.getElementById("moto-trackup")) {
      const script = document.createElement("script");
      script.id = "moto-trackup";
      script.src = `https://painelpessoallow.lovable.app/trackup-site.js?product=${TRACKUP_PRODUCT_ID}&pixel_events=off&v=20261228`;
      script.async = true;
      document.head.appendChild(script);
    }

    // Load immediately, not on idle: the InitiateCheckout click listener and
    // the _fbp cookie must exist before the lead can click through to checkout.
    loadPixel();

    return () => {
      refreshTimers.forEach((timer) => window.clearTimeout(timer));
      document.removeEventListener("visibilitychange", refreshOnVisible);
      cancelled = true;
    };
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
    </QueryClientProvider>
  );
}
