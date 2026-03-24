import React from "react";
import { createBrowserRouter } from "react-router";
import { ProtectedRoute, AdminRoute } from "./components/ProtectedRoute";
import Login from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";
import Dashboard from "./pages/Dashboard";
import UserRegistration from "./pages/UserRegistration";
import UserManagement from "./pages/UserManagement";
import SpaceManagement from "./pages/SpaceManagement";
import EquipmentManagement from "./pages/EquipmentManagement";
import ReservationManagement from "./pages/ReservationManagement";
import AuditHistory from "./pages/AuditHistory";
import Profile from "./pages/Profile";
import Resources from "./pages/Resources";
import Settings from "./pages/Settings";
import Support from "./pages/Support";
import NewRequest from "./pages/NewRequest";
import RequestHistory from "./pages/RequestHistory";
import ApplicantPortal from "./pages/ApplicantPortal";

export const router = createBrowserRouter([
    {
        path: "/",
        Component: Login,
    },
    {
        path: "/login",
        Component: Login,
    },
    {
        path: "/forgot-password",
        Component: ForgotPassword,
    },
    // Rutas protegidas (cualquier usuario autenticado)
    {
        path: "/portal",
        element: <ProtectedRoute><ApplicantPortal /></ProtectedRoute>,
    },
    {
        path: "/dashboard",
        element: <ProtectedRoute><Dashboard /></ProtectedRoute>,
    },
    {
        path: "/new-request",
        element: <ProtectedRoute><NewRequest /></ProtectedRoute>,
    },
    {
        path: "/request-history",
        element: <ProtectedRoute><RequestHistory /></ProtectedRoute>,
    },
    {
        path: "/profile",
        element: <ProtectedRoute><Profile /></ProtectedRoute>,
    },
    {
        path: "/resources",
        element: <ProtectedRoute><Resources /></ProtectedRoute>,
    },
    {
        path: "/settings",
        element: <ProtectedRoute><Settings /></ProtectedRoute>,
    },
    {
        path: "/support",
        element: <ProtectedRoute><Support /></ProtectedRoute>,
    },
    // Rutas solo para administradores
    {
        path: "/users",
        element: <AdminRoute><UserManagement /></AdminRoute>,
    },
    {
        path: "/users/new",
        element: <AdminRoute><UserRegistration /></AdminRoute>,
    },
    {
        path: "/infrastructure",
        element: <AdminRoute><SpaceManagement /></AdminRoute>,
    },
    {
        path: "/inventory",
        element: <AdminRoute><EquipmentManagement /></AdminRoute>,
    },
    {
        path: "/reservations",
        element: <AdminRoute><ReservationManagement /></AdminRoute>,
    },
    {
        path: "/audit",
        element: <AdminRoute><AuditHistory /></AdminRoute>,
    },
]);
