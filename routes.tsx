import { createBrowserRouter } from "react-router";
import { LoginPage } from "./pages/LoginPage";
import { HODDashboard } from "./pages/HODDashboard";
import { ExamCoordinatorDashboard } from "./pages/ExamCoordinatorDashboard";
import { ModuleCoordinatorDashboard } from "./pages/ModuleCoordinatorDashboard";
import { ScrutinizerDashboard } from "./pages/ScrutinizerDashboard";
import { FacultyDashboard } from "./pages/FacultyDashboard";
import { NotFound } from "./pages/NotFound";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: LoginPage,
  },
  {
    path: "/hod",
    Component: HODDashboard,
  },
  {
    path: "/exam-coordinator",
    Component: ExamCoordinatorDashboard,
  },
  {
    path: "/module-coordinator",
    Component: ModuleCoordinatorDashboard,
  },
  {
    path: "/scrutinizer",
    Component: ScrutinizerDashboard,
  },
  {
    path: "/faculty",
    Component: FacultyDashboard,
  },
  {
    path: "*",
    Component: NotFound,
  },
]);
