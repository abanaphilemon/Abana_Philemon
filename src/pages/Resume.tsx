import { useEffect, useRef, useState } from "react";
import { fileUrl } from "../lib/content";
import { cvItems, periodOf, shortDate } from "../lib/cv";
import { getSite } from "../lib/site";

function CvText({ text }: { text?: string }) {
  const clean = (text || "").trim();
  if (!clean) return null;
  const lines = clean.split("\n").map(l => l.trim()).filter(Boolean);
  const bullets = lines.filter(l => /^[-*]\s+/.test(l));
  if (bullets.length && bullets.length === lines.length) {
    return <ul className="cv-bullets">{bullets.map((l, i) => <li key={i}>{l.replace(/^[-*]\s+/, "")}</li>)}</ul>;
  }
  return <p className="cv-text">{clean.replace(/\n+/g, " ")}</p>;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="cv-section">
      <h3 className="cv-section__title">{title}</h3>
      {children}
    </section>
  );
}

function Entry({ title, subtitle, meta, text }: { title: string; subtitle?: string; meta?: string; text?: string }) {
  return (
    <article className="cv-entry">
      <div className="cv-entry__top">
        <div className="cv-entry__titles">
          <h4>{title}</h4>
          {subtitle && <p className="cv-entry__sub">{subtitle}</p>}
        </div>
        {meta && <p className="cv-entry__meta">{meta}</p>}
      </div>
      <CvText text={text} />
    </article>
  );
}

export default function ResumePage() {
  const [printing, setPrinting] = useState(false);
  const originalTitle = useRef(document.title);

  useEffect(() => {
    const restore = () => {
      document.title = originalTitle.current;
      setPrinting(false);
    };
    window.addEventListener("afterprint", restore);
    return () => {
      window.removeEventListener("afterprint", restore);
      document.title = originalTitle.current;
    };
  }, []);

  const site = getSite();
  const download = () => {
    document.title = `${site.name} — Curriculum Vitae`;
    setPrinting(true);
    setTimeout(() => window.print(), 60);
  };

  const contactLine = [
    site.email?.replace(/^mailto:/i, ""),
    site.phone?.replace(/^tel:/i, ""),
    site.location,
    ...site.socials.map(s => `${s.title}: ${s.link.replace(/^https?:\/\//i, "").replace(/\/$/, "")}`),
  ].filter(Boolean).join("  ·  ");

  const education = cvItems("Education");
  const experience = cvItems("Experience");
  const skills = cvItems("Skills");
  const tools = cvItems("Tools");
  const certifications = cvItems("Certifications");
  const awards = cvItems("Awards");
  const projects = cvItems("Projects").filter(i => (i.summary || "").trim() || (i.body || "").trim()).slice(0, 3);
  const summary = (site.about?.summary || site.bio || "").trim();

  return (
    <div className="page page--cv">
      <div className="cv-toolbar">
        <div className="cv-toolbar__intro">
          <p className="eyebrow">Curriculum Vitae</p>
          <h1>Your CV</h1>
          <p className="lead">A clean, print-ready CV built only from your real entries. Sample content, project pictures and business logos are never included. Add Education, Experience and Skills in the dashboard to complete it.</p>
        </div>
        <div className="cv-toolbar__actions">
          <button type="button" className="btn" onClick={download} disabled={printing}>Download PDF ↓</button>
        </div>
      </div>

      <div className="cv-sheet">
        <header className="cv-head">
          <div className="cv-head__main">
            <h2>{site.name}</h2>
            {site.headline && <p className="cv-head__role">{site.headline}</p>}
            {contactLine && <p className="cv-head__contact">{contactLine}</p>}
          </div>
          {site.portrait && <div className="cv-head__photo"><img src={fileUrl(site.portrait)} alt={site.name} /></div>}
        </header>

        {summary && (
          <Section title="Profile">
            <CvText text={summary} />
          </Section>
        )}

        {education.length > 0 && (
          <Section title="Education">
            {education.map(i => <Entry key={i.id}
              title={i.title}
              subtitle={[i.issuer, i.category].filter(Boolean).join(" · ") || undefined}
              meta={[periodOf(i), i.location].filter(Boolean).join(" · ") || undefined}
              text={i.body}
            />)}
          </Section>
        )}

        {experience.length > 0 && (
          <Section title="Experience">
            {experience.map(i => <Entry key={i.id}
              title={i.title}
              subtitle={i.issuer || i.role || undefined}
              meta={[periodOf(i), i.location].filter(Boolean).join(" · ") || undefined}
              text={i.body}
            />)}
          </Section>
        )}

        {(skills.length > 0 || tools.length > 0) && (
          <Section title="Skills & Tools">
            <ul className="cv-list">
              {[...skills, ...tools].map(i => (
                <li key={i.id}><strong>{i.title}</strong>{[i.category, i.level].filter(Boolean).length ? ` — ${[i.category, i.level].filter(Boolean).join(", ")}` : ""}</li>
              ))}
            </ul>
          </Section>
        )}

        {(certifications.length > 0 || awards.length > 0) && (
          <Section title="Certifications & Awards">
            {[...certifications, ...awards].map(i => <Entry key={i.id}
              title={i.title}
              subtitle={i.issuer || i.category || undefined}
              meta={shortDate(i.date) || undefined}
              text={i.body}
            />)}
          </Section>
        )}

        {projects.length > 0 && (
          <Section title="Selected Projects">
            {projects.map(i => <Entry key={i.id}
              title={i.title}
              subtitle={i.category || undefined}
              text={i.summary || i.body}
            />)}
          </Section>
        )}

        <footer className="cv-foot">
          <span>{site.name}</span>
          <span>{new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</span>
        </footer>
      </div>
    </div>
  );
}
