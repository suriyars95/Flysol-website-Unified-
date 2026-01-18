import { useState, lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import SplashCursor from './components/SplashCursor';
import LoadingFallback from './components/LoadingFallback';

const Home = lazy(() => import('./pages/Home'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const ServicesPage = lazy(() => import('./pages/ServicesPage'));
const BlogPage = lazy(() => import('./pages/BlogPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const ProductsPage = lazy(() => import('./pages/ProductsPage'));
const ProjectsPage = lazy(() => import('./pages/ProjectsPage'));
const BlogDetailPage = lazy(() => import('./pages/BlogDetailPage'));

function App() {
  const [isCursorActive, setIsCursorActive] = useState(true);

  return (
    <div className="font-sans antialiased bg-black text-white selection:bg-primary/30 min-h-screen flex flex-col">
      {isCursorActive && <SplashCursor />}
      <Navbar isCursorActive={isCursorActive} toggleCursor={() => setIsCursorActive(!isCursorActive)} />
      <div className="flex-grow">
        <Suspense fallback={<LoadingFallback />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/blog/:id" element={<BlogDetailPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
          </Routes>
        </Suspense>
      </div>
      <Footer />
    </div>
  );
}

export default App;
