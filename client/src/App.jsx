import { Routes, Route } from "react-router-dom";
import Layout from "./components/layout/Layout";
import Home from "./pages/Home";
import Placeholder from "./pages/Placeholder";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/how-it-works" element={<Placeholder title="How it works" />} />
        <Route path="/rights" element={<Placeholder title="Know your rights" />} />
        <Route path="/start" element={<Placeholder title="Start complaint" />} />
        <Route path="/where-to-complain" element={<Placeholder title="Where to complain" />} />
        <Route path="/faq" element={<Placeholder title="FAQ" />} />
        <Route path="/about" element={<Placeholder title="About" />} />
        <Route path="/contact" element={<Placeholder title="Contact" />} />
        <Route path="/privacy" element={<Placeholder title="Privacy" />} />
        <Route path="/terms" element={<Placeholder title="Terms and disclaimer" />} />
        <Route path="/cases" element={<Placeholder title="My cases" />} />
        <Route path="*" element={<Placeholder title="404: Page not found" />} />
      </Route>
    </Routes>
  );
}