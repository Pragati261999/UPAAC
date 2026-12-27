import { createBrowserRouter } from "react-router-dom";

import RootLayout from "@/pages/RootLayout";
import { DefaultCatchBoundary } from "@/components/DefaultCatchBoundary";
import { NotFound } from "@/components/NotFound";

import SiteLayout, { siteLayoutLoader } from "@/pages/SiteLayout";
import Home, { homeLoader } from "@/pages/public/Home";
import About from "@/pages/public/About";
import MembersList, { membersLoader } from "@/pages/public/MembersList";
import MemberDetail, { memberDetailLoader } from "@/pages/public/MemberDetail";
import ActivitiesList, { activitiesLoader } from "@/pages/public/ActivitiesList";
import ActivityDetail, { activityDetailLoader } from "@/pages/public/ActivityDetail";
import LibraryList, { libraryLoader } from "@/pages/public/LibraryList";
import LibraryDetail, { libraryDetailLoader } from "@/pages/public/LibraryDetail";
import NewsList, { newsLoader } from "@/pages/public/NewsList";
import NewsDetail, { newsDetailLoader } from "@/pages/public/NewsDetail";
import Contact from "@/pages/public/Contact";

import Login from "@/pages/auth/Login";
import Register from "@/pages/auth/Register";
import ForgotPassword from "@/pages/auth/ForgotPassword";
import ResetPassword from "@/pages/auth/ResetPassword";

import { adminGuard, memberGuard } from "@/lib/guards";
import AdminShell from "@/pages/dashboard/AdminShell";
import MemberShell from "@/pages/dashboard/MemberShell";
import AdminDashboard, { adminDashboardLoader } from "@/pages/admin/AdminDashboard";
import AdminMembers, { adminMembersLoader } from "@/pages/admin/AdminMembers";
import AdminActivities, { adminActivitiesLoader } from "@/pages/admin/AdminActivities";
import AdminLibrary, { adminLibraryLoader } from "@/pages/admin/AdminLibrary";
import AdminAnnouncements, { adminAnnouncementsLoader } from "@/pages/admin/AdminAnnouncements";
import AdminSubscribers, { adminSubscribersLoader } from "@/pages/admin/AdminSubscribers";
import AdminMessages, { adminMessagesLoader } from "@/pages/admin/AdminMessages";
import AdminUsers, { adminUsersLoader } from "@/pages/admin/AdminUsers";
import AdminReports, { adminReportsLoader } from "@/pages/admin/AdminReports";
import AdminLogs, { adminLogsLoader } from "@/pages/admin/AdminLogs";
import AdminSettings, { adminSettingsLoader } from "@/pages/admin/AdminSettings";
import MemberDashboard, { memberDashboardLoader } from "@/pages/member/MemberDashboard";
import MemberProfile, { memberProfileLoader } from "@/pages/member/MemberProfile";

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <DefaultCatchBoundary />,
    children: [
      {
        element: <SiteLayout />,
        loader: siteLayoutLoader,
        children: [
          { index: true, loader: homeLoader, element: <Home /> },
          { path: "about", element: <About /> },
          { path: "members", loader: membersLoader, element: <MembersList /> },
          { path: "members/:memberId", loader: memberDetailLoader, element: <MemberDetail /> },
          { path: "activities", loader: activitiesLoader, element: <ActivitiesList /> },
          { path: "activities/:activityId", loader: activityDetailLoader, element: <ActivityDetail /> },
          { path: "library", loader: libraryLoader, element: <LibraryList /> },
          { path: "library/:itemId", loader: libraryDetailLoader, element: <LibraryDetail /> },
          { path: "news", loader: newsLoader, element: <NewsList /> },
          { path: "news/:newsId", loader: newsDetailLoader, element: <NewsDetail /> },
          { path: "contact", element: <Contact /> },
        ],
      },

      { path: "login", element: <Login /> },
      { path: "register", element: <Register /> },
      { path: "forgot-password", element: <ForgotPassword /> },
      { path: "reset-password", element: <ResetPassword /> },

      {
        path: "admin",
        element: <AdminShell />,
        loader: adminGuard,
        children: [
          { index: true, loader: adminDashboardLoader, element: <AdminDashboard /> },
          { path: "members", loader: adminMembersLoader, element: <AdminMembers /> },
          { path: "activities", loader: adminActivitiesLoader, element: <AdminActivities /> },
          { path: "library", loader: adminLibraryLoader, element: <AdminLibrary /> },
          { path: "announcements", loader: adminAnnouncementsLoader, element: <AdminAnnouncements /> },
          { path: "subscribers", loader: adminSubscribersLoader, element: <AdminSubscribers /> },
          { path: "messages", loader: adminMessagesLoader, element: <AdminMessages /> },
          { path: "users", loader: adminUsersLoader, element: <AdminUsers /> },
          { path: "reports", loader: adminReportsLoader, element: <AdminReports /> },
          { path: "logs", loader: adminLogsLoader, element: <AdminLogs /> },
          { path: "settings", loader: adminSettingsLoader, element: <AdminSettings /> },
        ],
      },

      {
        path: "member",
        element: <MemberShell />,
        loader: memberGuard,
        children: [
          { index: true, loader: memberDashboardLoader, element: <MemberDashboard /> },
          { path: "profile", loader: memberProfileLoader, element: <MemberProfile /> },
        ],
      },

      { path: "*", element: <NotFound /> },
    ],
  },
]);
