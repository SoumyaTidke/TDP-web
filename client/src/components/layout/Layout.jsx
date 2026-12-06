import { useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { APP_NAME } from "../../config/app";
import Navbar from "./Navbar";
import Footer from "./Footer";
import BottomTabs from "./BottomTabs";

function pageTitle() {
  const h1 = document.querySelector("#main h1");
  const text = h1 ? h1.textContent.trim() : "";
  return text ? `${text} | ${APP_NAME}` : APP_NAME;
}

export default function Layout() {
  const { t, i18n } = useTranslation();
  const { pathname } = useLocation();
  const first = useRef(true);

  // New page: scroll to top, set the tab title, and move focus into the page
  useEffect(() => {
    const id = setTimeout(() => {
      document.title = pageTitle();
      if (first.current) {
        first.current = false;
        return;
      }
      window.scrollTo({ top: 0 });
      const main = document.getElementById("main");
      // Leave focus alone if a page already focused something inside (like the wizard heading)
      if (main && !main.contains(document.activeElement)) main.focus({ preventScroll: true });
    }, 100);
    return () => clearTimeout(id);
  }, [pathname]);

  // Language change: update the title only, never move focus
  useEffect(() => {
    const id = setTimeout(() => {
      document.title = pageTitle();
    }, 100);
    return () => clearTimeout(id);
  }, [i18n.language]);

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-input focus:bg-surface focus:px-4 focus:py-2"
      >
        {t("nav.skip")}
      </a>

      <Navbar />

      <main
        id="main"
        tabIndex={-1}
        className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-8 pb-24 outline-none lg:pb-8"
      >
        <Outlet />
      </main>

      <Footer />
      <BottomTabs />
    </div>
  );
}