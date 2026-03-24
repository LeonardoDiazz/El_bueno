import { createBrowserRouter } from "react-router";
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
  {
    path: "/portal",
    Component: ApplicantPortal,
  },
  {
    path: "/dashboard",
    Component: Dashboard,
  },
  {
    path: "/new-request",
    Component: NewRequest,
  },
  {
    path: "/request-history",
    Component: RequestHistory,
  },
  {
    path: "/users",
    Component: UserManagement,
  },
  {
    path: "/users/new",
    Component: UserRegistration,
  },
  {
    path: "/infrastructure",
    Component: SpaceManagement,
  },
  {
    path: "/inventory",
    Component: EquipmentManagement,
  },
  {
    path: "/reservations",
    Component: ReservationManagement,
  },
  {
    path: "/audit",
    Component: AuditHistory,
  },
  {
    path: "/profile",
    Component: Profile,
  },
  {
    path: "/resources",
    Component: Resources,
  },
  {
    path: "/settings",
    Component: Settings,
  },
  {
    path: "/support",
    Component: Support,
  },
]);