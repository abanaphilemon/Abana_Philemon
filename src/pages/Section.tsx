import { Link, useParams } from "react-router-dom";
import Browser from "../components/Browser";
import { byType } from "../lib/content";
import { TYPE_LABELS, type ContentType } from "../lib/types";

const INTROS: Partial<Record<ContentType, string>> = {
  Projects: "Work undertaken across disciplines — selected by identity, category, year and status.",
  Products: "Finished applications, platforms, tools and deliverables. Connected to their related projects.",
  Skills: "Core capabilities with proficiency levels and identity associations.",
  Tools: "Software, equipment and technologies with familiarity levels.",
  Research: "Topics, findings, and supporting research documents.",
  Publications: "Published papers and formal written work.",
  Articles: "Native articles and externally published writing.",
  About: "Biography and introduction.",
  Experience: "Professional history and roles.",
  Education: "Schools, degrees, diplomas and training institutions.",
  Certifications: "Professional certificates, courses, workshops and training.",
  Awards: "Awards, prizes and recognition, including award certificates.",
  Events: "Speaking engagements, event appearances, and participation.",

  Resume: "Generate and download your CV as a designed PDF.",
  Contact: "Direct email and social links — managed from the local dashboard.",
};

export default function SectionPage() {
  const { slug } = useParams();
  const key = (Object.keys(TYPE_LABELS).find(t => t.toLowerCase() === slug?.toLowerCase()) || "") as ContentType;
  if (!key) return <div className="page"><h1>Not found</h1><p>That section does not exist. <Link to="/">Return home</Link>.</p></div>;
  const items = byType(key);
  const title = TYPE_LABELS[key];
  const isSimple = ["Contact", "Resume", "About"].includes(key);

  return (
    <div className="page page--section">
      <header className="page-head">
        <p className="eyebrow">{key === "Skills" || key === "Tools" ? "Expertise" : key === "Research" || key === "Publications" || key === "Articles" ? "Insights" : key === "Projects" || key === "Products" ? "Work" : "More"}</p>
        <h1>{title}</h1>
        {INTROS[key] && <p className="lead">{INTROS[key]}</p>}
      </header>
      <Browser key={key} items={items} heading={undefined} intro={undefined} showSearch={!isSimple} />
    </div>
  );
}
