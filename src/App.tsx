import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import Background3D from "./components/Background3D";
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
import { TYPE_LABELS, typeFromSlug } from "./lib/types";

const SPECIAL_LABELS: Record<string, string> = {
  identities: "Identities", cybersecurity: "Cybersecurity", fashion: "Fashion",
  visuals: "Visuals", search: "Search", item: "Entry",
};

function useMeta() {
  const location = useLocation();
  useEffect(() => {
    const seg = (location.pathname.replace(/^\//, "").replace(/\/$/, "").split("/")[0] || "").toLowerCase();
    const type = typeFromSlug(seg);
    const label = SPECIAL_LABELS[seg] || (type ? TYPE_LABELS[type] : seg ? seg[0].toUpperCase() + seg.slice(1) : "Home");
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
      <Background3D />
      <a className="skip-link" href="#main" onClick={e => {
        e.preventDefault();
        const main = document.getElementById("main");
        main?.focus();
        main?.scrollIntoView();
      }}>Skip to content</a>
      <Navigation />
      <main id="main" tabIndex={-1}>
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
