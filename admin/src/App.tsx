import { BrowserRouter as Router, Routes, Route, Outlet } from "react-router-dom";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { ThemeProvider } from "./components/theme-provider";


import ProductsPage from "./pages/products/page";
import ServicesPage from "./pages/services/page";
import BlogPage from "./pages/blog/page";
import AboutPage from "./pages/about/page";
import WhyFlysolPage from "./pages/why-flysol/page";
import CaseStudiesPage from "./pages/case-studies/page";
import CareersPage from "./pages/careers/page";
import ContactPage from "./pages/contact/page";
import IconsPage from "./pages/icons/page";
import MediaPage from "./pages/media/page";
import SeoSettingsPage from "./pages/seo-settings/page";
import PerformanceSeoPage from "./pages/performance-seo/page";
import SitemapPage from "./pages/sitemap/page";
import RobotsTxtPage from "./pages/robots-txt/page";
import SettingsPage from "./pages/settings/page";
import LeadsPage from "./pages/leads/page";
import HomePage from "./pages/home/page";

function App() {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      <Router basename="/admin">
        <Routes>
          {/* <Route path="/login" element={<LoginPage />} /> - Login disabled */}

          <Route element={<ProtectedRoute />}>
            <Route element={<Layout><Outlet /></Layout>}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/home" element={<HomePage />} />
              <Route path="/products" element={<ProductsPage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/blog" element={<BlogPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/why-flysol" element={<WhyFlysolPage />} />
              <Route path="/case-studies" element={<CaseStudiesPage />} />
              <Route path="/careers" element={<CareersPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/icons" element={<IconsPage />} />
              <Route path="/media" element={<MediaPage />} />
              <Route path="/seo-settings" element={<SeoSettingsPage />} />
              <Route path="/performance-seo" element={<PerformanceSeoPage />} />
              <Route path="/sitemap" element={<SitemapPage />} />
              <Route path="/robots-txt" element={<RobotsTxtPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/leads" element={<LeadsPage />} />
            </Route>
          </Route>
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
