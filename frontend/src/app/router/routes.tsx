import {
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  useNavigate,
} from '@tanstack/react-router';
import { lazy, Suspense } from 'react';
import { KioskOrchestrator } from '#app/kiosk/KioskOrchestrator.tsx';
import { ProgressRing } from '#shared/ui/index.ts';

const LazyLiveWallPage = lazy(() =>
  import('#pages/live-wall/index.ts').then((m) => ({ default: m.LiveWallPage })),
);

const LazyAdminConsolePage = lazy(() =>
  import('#pages/admin-console/index.ts').then((m) => ({ default: m.AdminConsolePage })),
);

function RouteLoadingFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas">
      <ProgressRing size={64} progress={0.65} indicatorClassName="stroke-brass animate-spin" />
    </div>
  );
}

function KioskRouteView() {
  const navigate = useNavigate();
  return <KioskOrchestrator onOpenAdmin={() => void navigate({ to: '/admin' })} />;
}

function LiveWallRouteView() {
  return (
    <Suspense fallback={<RouteLoadingFallback />}>
      <LazyLiveWallPage />
    </Suspense>
  );
}

function AdminRouteView() {
  const navigate = useNavigate();
  return (
    <Suspense fallback={<RouteLoadingFallback />}>
      <LazyAdminConsolePage
        onReturnToKiosk={() => void navigate({ to: '/' })}
        onOpenLiveWall={() => void navigate({ to: '/live-wall' })}
      />
    </Suspense>
  );
}

const rootRoute = createRootRoute({
  component: () => <Outlet />,
});

const kioskRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: KioskRouteView,
});

const liveWallRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/live-wall',
  component: LiveWallRouteView,
});

const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin',
  component: AdminRouteView,
});

const routeTree = rootRoute.addChildren([kioskRoute, liveWallRoute, adminRoute]);

export const router = createRouter({ routeTree });
