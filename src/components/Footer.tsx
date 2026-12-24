import { Link } from "react-router-dom";
import { getSite } from "../lib/site";
import { fileUrl } from "../lib/content";

export default function Footer() {
  const site = getSite();
  return (
    <footer className="footer">
      <div className="footer__top">
        <div>
          <p className="eyebrow">Let's create something meaningful</p>
          <h2>Start a conversation.</h2>
          {site.email && <a className="footer__email" href={site.email}>{site.email.replace(/^mailto:/, "")} ↗</a>}
        </div>
        <div className="footer__socials">
          {site.socials.map(s => <a key={s.id} href={s.link} target="_blank" rel="noopener noreferrer">{s.title} ↗</a>)}
        </div>
      </div>
      <div className="footer__bottom">
        <p className="footer__brand">{site.portrait && <img src={fileUrl(site.portrait)} alt="" />} © {new Date().getFullYear()} {site.name}</p>
        <p>Cybersecurity · Fashion · Visuals</p>
        <div>
          <Link to="/about">About</Link>
          <Link to="/resume">Download CV</Link>
          <Link to="/contact">Contact</Link>
          <Link to="/search">Search</Link>
        </div>
      </div>
    </footer>
  );
}
