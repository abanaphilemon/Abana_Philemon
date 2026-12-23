import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import Navigation from "./components/Navigation";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import IdentitiesIndex from "./pages/IdentitiesIndex";
import IdentityPage from "./pages/Identity";
import SectionPage from "./pages/Section";
import SearchPage from "./pages/Search";
import DetailPage from "./pages/Detail";
import ResumePage from "./pages/Resume";
import { all } from "./lib/content";
import { getSite } from "./lib/site";
import { TYPE_LABELS, type ContentType } from "./lib/types";

function useMeta() {
  const location = useLocation();
  useEffect(() => {
    const seg = location.pathname.replace(/^\//, "").replace(/\/$/, "");
    const label = seg ? (TYPE_LABELS[seg[0].toUpperCase() + seg.slice(1) as ContentType] || seg[0].toUpperCase() + seg.slice(1)) : "Home";
    const site = getSite();
    document.title = `${label} | ${site.name}`;
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute("content", `${site.name} — Cybersecurity, Fashion and Visuals. ${site.headline}`);
    const og = document.querySelector('meta[property="og:title"]');
    if (og) og.setAttribute("content", `${label} | ${site.name}`);
  }, [location]);
}

export default function App() {
  useMeta();
  return (
    <div className="shell">
      <a className="skip-link" href="#main">Skip to content</a>
      <Navigation />
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/identities" element={<IdentitiesIndex />} />
          <Route path="/cybersecurity" element={<IdentityPage />} />
          <Route path="/fashion" element={<IdentityPage />} />
          <Route path="/visuals" element={<IdentityPage />} />
          <Route path="/resume" element={<ResumePage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/item/:id" element={<DetailPage />} />
          <Route path="/:slug" element={<SectionPage />} />
          <Route path="*" element={<SectionPage />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
