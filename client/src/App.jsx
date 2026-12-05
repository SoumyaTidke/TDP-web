import { Routes, Route } from "react-router-dom";
import Layout from "./components/layout/Layout";
import RequireAuth from "./components/RequireAuth";
import TextPage from "./components/TextPage";
import Home from "./pages/Home";
import HowItWorks from "./pages/HowItWorks";
import Rights from "./pages/Rights";
import WhereToComplain from "./pages/WhereToComplain";
import Faq from "./pages/Faq";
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
        <Route path="/contact" element={<TextPage ns="contact" />} />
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
        </Route>

        <Route path="*" element={<ErrorPage type="notFound" />} />
      </Route>
    </Routes>
  );
}