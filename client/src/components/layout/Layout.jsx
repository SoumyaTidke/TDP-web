import { Outlet } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Navbar from "./Navbar";
import Footer from "./Footer";
import BottomTabs from "./BottomTabs";

export default function Layout() {
  const { t } = useTranslation();
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-input focus:bg-surface focus:px-4 focus:py-2"
      >
        {t("nav.skip")}
      </a>

      <Navbar />

      <main id="main" className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-8 pb-24 lg:pb-8">
        <Outlet />
      </main>

      <Footer />
      <BottomTabs />
    </div>
  );
}