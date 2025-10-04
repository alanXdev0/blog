import { Outlet } from "react-router-dom";
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";
import { Seo } from "@/components/seo/Seo";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";

export const BaseLayout = () => (
  <div className="flex min-h-screen flex-col bg-neutral-100 text-neutral-900 transition-colors dark:bg-neutral-950 dark:text-neutral-100">
    <Seo />
    <GoogleAnalytics />
    <Navbar />
    <main className="flex-1 pt-16">
      <Outlet />
    </main>
    <Footer />
  </div>
);

export default BaseLayout;
