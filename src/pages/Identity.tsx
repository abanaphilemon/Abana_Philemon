import { Link, useLocation } from "react-router-dom";
import Hero3D from "../components/Hero3D";
import Browser from "../components/Browser";
import { byIdentity, byTypeAndIdentity } from "../lib/content";
import { CV_INFO, type CvVersion } from "../lib/cv";
import { IDENTITY_INFO, type Identity as IdentityType } from "../lib/types";
import { getBrand } from "../lib/settings";

export default function IdentityPage() {
  const slug = useLocation().pathname.replace(/^\//, "");
  const name = (["cybersecurity", "fashion", "visuals"].includes(slug || "") ? (slug![0].toUpperCase() + slug!.slice(1)) : "") as IdentityType;
  if (!name) return <div className="page"><h1>Not found</h1><p>This identity does not exist.</p></div>;
  const info = IDENTITY_INFO[name];
  const brand = getBrand(name);
  const all = byIdentity(name);
  const projects = byTypeAndIdentity("Projects", name);
  const products = byTypeAndIdentity("Products", name);
  const skills = byTypeAndIdentity("Skills", name);
  const tools = byTypeAndIdentity("Tools", name);
  const education = byTypeAndIdentity("Education", name);
  const experience = byTypeAndIdentity("Experience", name);
  const certifications = byTypeAndIdentity("Certifications", name);
  const awards = byTypeAndIdentity("Awards", name);
  const version = name as CvVersion;

  return (
    <div className="page">
      <section className={`identity-hero identity-hero--${name.toLowerCase()}`}>
        <div>
          <p className="eyebrow">Identity / {brand.accent}</p>
          <div className="identity-hero__brand">
            {brand.logoUrl && <img className="identity-hero__logo" src={brand.logoUrl} alt={`${brand.name} logo`} />}
            <h1>{brand.name}</h1>
          </div>
          <p className="identity-hero__tag">{brand.tagline}</p>
          <p className="lead">{brand.intro}</p>
          <div className="hero__actions">
            <Link className="btn" to={`/resume?version=${version}`}>Download {CV_INFO[version].label} ↓</Link>
            <Link className="btn btn--ghost" to="/contact">Work with me →</Link>
          </div>
        </div>
        <Hero3D variant={name.toLowerCase() as "cybersecurity" | "fashion" | "visuals"} />
      </section>
      <div className="identity-jump">
        <button type="button" onClick={() => document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" })}>Projects ({projects.length})</button>
        <button type="button" onClick={() => document.getElementById("products")?.scrollIntoView({ behavior: "smooth" })}>Products ({products.length})</button>
        <button type="button" onClick={() => document.getElementById("expertise")?.scrollIntoView({ behavior: "smooth" })}>Skills & tools</button>
        <button type="button" onClick={() => document.getElementById("background")?.scrollIntoView({ behavior: "smooth" })}>Education & background</button>
        <button type="button" onClick={() => document.getElementById("all")?.scrollIntoView({ behavior: "smooth" })}>All {name.toLowerCase()} content</button>
      </div>
      <section id="projects"><Browser heading="Projects" items={projects} compact /></section>
      <section id="products"><Browser heading="Products" items={products} compact /></section>
      <section id="expertise" className="block--split">
        <Browser heading="Skills" items={skills} compact showSearch={false} />
        <Browser heading="Tools & Technologies" items={tools} compact showSearch={false} />
      </section>
      <section id="background" className="block--split">
        <div><Browser heading="Education" items={education} compact showSearch={false} /><Browser heading="Experience" items={experience} compact showSearch={false} /></div>
        <div><Browser heading="Certifications" items={certifications} compact showSearch={false} /><Browser heading="Awards" items={awards} compact showSearch={false} /></div>
      </section>
      <section id="all"><Browser heading={`All ${name} content`} intro="Research, publications, experience, and more associated with this identity." items={all} /></section>
    </div>
  );
}
