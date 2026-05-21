import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { lazy, Suspense, useEffect } from "react";
import { createBrowserRouter, Navigate, Outlet, RouterProvider } from "react-router-dom";
import { AppShell } from "@/components/layout/app-shell";
import { getSession } from "@/lib/api";
import { useAuth } from "@/store/auth";
import { AuthPage } from "@/pages/auth-page";
import "./index.css";

const queryClient = new QueryClient();
const AnalyticsPage = lazy(() => import("@/pages/analytics-page").then((module) => ({ default: module.AnalyticsPage })));
const DashboardPage = lazy(() => import("@/pages/dashboard-page").then((module) => ({ default: module.DashboardPage })));
const PathsPage = lazy(() => import("@/pages/paths-page").then((module) => ({ default: module.PathsPage })));
const QuizPage = lazy(() => import("@/pages/quiz-page").then((module) => ({ default: module.QuizPage })));
const SearchPage = lazy(() => import("@/pages/search-page").then((module) => ({ default: module.SearchPage })));
const StudioPage = lazy(() => import("@/pages/studio-page").then((module) => ({ default: module.StudioPage })));
const TutorPage = lazy(() => import("@/pages/tutor-page").then((module) => ({ default: module.TutorPage })));

function SessionGate() {
  const { user, hydrated, setUser, setHydrated } = useAuth();

  useEffect(() => {
    getSession()
      .then(setUser)
      .catch(() => setUser(undefined))
      .finally(() => setHydrated(true));
  }, [setHydrated, setUser]);

  if (!hydrated) {
    return <div className="grid min-h-screen place-items-center bg-background text-white/60">Warming the forge...</div>;
  }

  if (!user) return <Navigate to="/auth" replace />;
  return (
    <AppShell>
      <Suspense fallback={<div className="grid min-h-[40vh] place-items-center text-white/55">Loading workspace...</div>}>
        <Outlet />
      </Suspense>
    </AppShell>
  );
}

const router = createBrowserRouter([
  { path: "/auth", element: <AuthPage /> },
  {
    element: <SessionGate />,
    children: [
      { path: "/", element: <DashboardPage /> },
      { path: "/tutor", element: <TutorPage /> },
      { path: "/paths", element: <PathsPage /> },
      { path: "/studio", element: <StudioPage /> },
      { path: "/quizzes", element: <QuizPage /> },
      { path: "/analytics", element: <AnalyticsPage /> },
      { path: "/search", element: <SearchPage /> },
    ],
  },
]);

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}

import { createRoot } from "react-dom/client";

createRoot(document.getElementById("root")!).render(<App />);
