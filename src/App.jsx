import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { CompareProvider } from './context/CompareContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import SchoolsList from './pages/SchoolsList';
import SchoolDetail from './pages/SchoolDetail';
import Compare from './pages/Compare';
import LivingCosts from './pages/LivingCosts';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <CompareProvider>
        <ScrollToTop />
        <div className="flex flex-col min-h-screen">
          <Navbar />
          <main className="flex-1 text-slate-800">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/schools" element={<SchoolsList />} />
              <Route path="/schools/:slug" element={<SchoolDetail />} />
              <Route path="/compare" element={<Compare />} />
              <Route path="/living-costs" element={<LivingCosts />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </CompareProvider>
    </BrowserRouter>
  );
}
