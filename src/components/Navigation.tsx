import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { NAV, typeFromSlug } from "../lib/types";
import { getSite } from "../lib/site";
import { fileUrl } from "../lib/content";

const groupKeys = ["Identities", "Work", "Expertise", "Insights", "More"] as const;
const slugOf = (label: string) => typeFromSlug(label).toLowerCase() || label.toLowerCase();

export default function Navigation() {
  const [open, setOpen] = useState(false);
  const [group, setGroup] = useState<string | null>(null);
  const navRef = useRef<HTMLElement | null>(null);
  const location = useLocation();
  const site = getSite();
  useEffect(() => { setOpen(false); setGroup(null); }, [location]);
  useEffect(() => {
    if (!group) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setGroup(null);
    };
    const onKeyDown = (e: KeyboardEvent) => { if (e.key === "Escape") setGroup(null); };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [group]);

  return (
    <header className="nav-wrap">
      <Link className="brand" to="/" aria-label={`${site.name} — Home`}>
        {site.portrait ? <img className="brand__avatar" src={fileUrl(site.portrait)} alt="" /> : <span className="brand__mark" aria-hidden="true" />}
        <span className="brand__name">{site.name}</span>
      </Link>
      <button className="nav-toggle" type="button" aria-expanded={open} aria-controls="site-menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
        <span /><span /><span />
      </button>
      <nav ref={navRef} id="site-menu" className={`nav ${open ? "nav--open" : ""}`} aria-label="Main navigation">
        <NavLink to="/" end className={({ isActive }) => isActive ? "nav__link nav__link--active" : "nav__link"}>Home</NavLink>
        {groupKeys.map(key => (
          <div className="nav__group" key={key}>
            <button type="button" className="nav__link nav__dropdown-btn" aria-expanded={group === key}
              onClick={() => setGroup(group === key ? null : key)}>
              {key}<span className="nav__chevron" aria-hidden="true">+</span>
            </button>
            <div className={`nav__panel ${group === key ? "nav__panel--open" : ""}`}>
              {NAV[key].map(item => <Link key={item} to={"/" + slugOf(item)} onClick={() => setGroup(null)}>{item}</Link>)}
            </div>
          </div>
        ))}
        <NavLink to="/search" className={({ isActive }) => isActive ? "nav__link nav__link--active" : "nav__link"}>Search</NavLink>
      </nav>
    </header>
  );
}
