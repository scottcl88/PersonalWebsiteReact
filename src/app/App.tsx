import './App.scss';
import './theme.css';
import React, { useEffect } from 'react';
import { Route, Routes, useLocation } from "react-router-dom";
import Home from './home/Home';
import About from './about/About';
import Header from './shared/Header';
import Footer from './shared/Footer';
import Portfolio from './portfolio/Portfolio';
import Resume from './resume/Resume';
import Contact from './contact/Contact';
import AI from './ai/AI';
import NotFound from './NotFound';
import { usePageMetadata } from './seo';

function RouteScrollHandler() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const target = hash
      ? document.getElementById(decodeURIComponent(hash.slice(1)))
      : null;

    if (target) {
      window.scrollTo(0, Math.max(0, target.getBoundingClientRect().top + window.scrollY - 71));
    } else if (!hash) {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return null;
}

function App() {
  const location = useLocation();
  usePageMetadata(location.pathname);

  return (
    <div className="App">
      <RouteScrollHandler />

      <a className="fab-schedule" href="https://tidycal.com/scottcl" target="_blank" rel="noreferrer">
        Schedule time with me
      </a>
      <Header />
      <main role="main">
        <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/home" element={<Home />} />
            <Route path="/portfolio" element={<Portfolio />} />
            <Route path="/resume" element={<Resume />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/about" element={<About />} />
            <Route path="/ai" element={<AI />} />
            <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;