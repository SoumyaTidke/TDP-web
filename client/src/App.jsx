import { Routes, Route } from "react-router-dom";
import Layout from "./components/layout/Layout";
import TextPage from "./components/TextPage";
import Home from "./pages/Home";
import HowItWorks from "./pages/HowItWorks";
import Rights from "./pages/Rights";
import WhereToComplain from "./pages/WhereToComplain";
import Faq from "./pages/Faq";
import ErrorPage from "./pages/ErrorPage";
import Placeholder from "./pages/Placeholder";
import ComponentsDemo from "./pages/ComponentsDemo";
import Start from "./pages/Start";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/rights" element={<Rights />} />
        <Route path="/where-to-complain" element={<WhereToComplain />} />
        <Route path="/faq" element={<Faq />} />
        <Route path="/about" element={<TextPage ns="about" />} />
        <Route path="/contact" element={<TextPage ns="contact" />} />
        <Route path="/privacy" element={<TextPage ns="privacy" />} />
        <Route path="/terms" element={<TextPage ns="terms" />} />
        <Route path="/500" element={<ErrorPage type="server" />} />

        {/* Built in later stages */}
        <Route path="/start" element={<Start />} />
        <Route path="/cases" element={<Placeholder title="My cases" />} />
        <Route path="/components-demo" element={<ComponentsDemo />} />

        <Route path="*" element={<ErrorPage type="notFound" />} />
      </Route>
    </Routes>
  );
}