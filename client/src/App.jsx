import { Routes, Route } from "react-router-dom";
import Layout from "./components/layout/Layout";
import AdminLayout from "./components/AdminLayout";
import RequireAuth from "./components/RequireAuth";
import RequireRole from "./components/RequireRole";
import TextPage from "./components/TextPage";
import Home from "./pages/Home";
import HowItWorks from "./pages/HowItWorks";
import Rights from "./pages/Rights";
import WhereToComplain from "./pages/WhereToComplain";
import Faq from "./pages/Faq";
import Contact from "./pages/Contact";
import Start from "./pages/Start";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Cases from "./pages/Cases";
import CaseDetail from "./pages/CaseDetail";
import Profile from "./pages/Profile";
import Notifications from "./pages/Notifications";
import ErrorPage from "./pages/ErrorPage";
import ComponentsDemo from "./pages/ComponentsDemo";
import AdminOverview from "./pages/admin/Overview";
import AdminContent from "./pages/admin/Content";
import AdminFeedback from "./pages/admin/Feedback";
import AdminUsers from "./pages/admin/Users";
import AdminAnalytics from "./pages/admin/Analytics";
import AdminAudit from "./pages/admin/Audit";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* Public */}
        <Route path="/" element={<Home />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/rights" element={<Rights />} />
        <Route path="/where-to-complain" element={<WhereToComplain />} />
        <Route path="/faq" element={<Faq />} />
        <Route path="/start" element={<Start />} />
        <Route path="/about" element={<TextPage ns="about" />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/privacy" element={<TextPage ns="privacy" />} />
        <Route path="/terms" element={<TextPage ns="terms" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/500" element={<ErrorPage type="server" />} />
        <Route path="/components-demo" element={<ComponentsDemo />} />

        {/* Signed-in only */}
        <Route element={<RequireAuth />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/cases" element={<Cases />} />
          <Route path="/cases/:id" element={<CaseDetail />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/notifications" element={<Notifications />} />

          {/* Staff only (the server checks the role again on every request) */}
          <Route element={<RequireRole roles={["admin", "reviewer"]} />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminOverview />} />
              <Route path="content" element={<AdminContent />} />
              <Route path="feedback" element={<AdminFeedback />} />
              <Route element={<RequireRole roles={["admin"]} />}>
                <Route path="users" element={<AdminUsers />} />
                <Route path="analytics" element={<AdminAnalytics />} />
                <Route path="audit" element={<AdminAudit />} />
              </Route>
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<ErrorPage type="notFound" />} />
      </Route>
    </Routes>
  );
}