import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { appRoutes } from "@/config/appRoutes";
import { AlertProvider } from "@/components/AlertProvider";
import ToastContainer from "@/components/ToastContainer";
import LoginPage from "@/pages/Login.jsx";
import Steps from "@/pages/Steps";

import "./index.css";
import { PublicRoute, ProtectedRoute, PermissionRoute } from "./App.jsx";

function withPermission(route) {
  return (
    <PermissionRoute permission={route.permission}>
      {route.element}
    </PermissionRoute>
  );
}

const protectedRoutes = appRoutes.map((route) => {
  if (!route.children) {
    return {
      path: route.path,
      element: withPermission(route),
    };
  }

  return {
    path: route.path,
    children: route.children.map((child) =>
      child.index
        ? { index: true, element: withPermission(child) }
        : { path: child.routePath, element: withPermission(child) },
    ),
  };
});

const router = createBrowserRouter([
  {
    element: <PublicRoute />,
    children: [{ path: "/login", element: <LoginPage /> }],
  },
  {
    element: <PublicRoute />,
    children: [{ path: "/steps", element: <Steps /> }],
  },
  {
    element: <ProtectedRoute />,
    children: protectedRoutes,
  },
]);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AlertProvider>
      <RouterProvider router={router} />
      <ToastContainer />
    </AlertProvider>
  </StrictMode>,
);
