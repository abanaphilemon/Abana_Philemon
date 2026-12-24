export type Identity = "Cybersecurity" | "Fashion" | "Visuals" | "Other";
export const IDENTITIES: Identity[] = ["Cybersecurity", "Fashion", "Visuals"];
export const ALL_IDENTITIES: Identity[] = ["Cybersecurity", "Fashion", "Visuals", "Other"];

export type ContentType =
  | "Projects" | "Products" | "Skills" | "Tools"
  | "Research" | "Publications" | "Articles"
  | "About" | "Experience" | "Education" | "Certifications" | "Awards" | "Events" | "Resume" | "Contact";

export type Item = {
  id: string;
  type: ContentType;
  title: string;
  summary: string;
  body: string;
  category: string;
  date: string;
  endDate?: string;
  status: string;
  level: string;
  identities: Identity[];
  featured: boolean;
  published: boolean;
  file: string;
  link: string;
  repo: string;
  related: string;
  location: string;
  issuer: string;
  role: string;
  tags: string;
  // product-specific / rich fields stored in body or generic keys
  docLink?: string;
  seoTitle?: string;
  seoDescription?: string;
};

export const TYPE_LABELS: Record<ContentType, string> = {
  Projects: "Projects", Products: "Products", Skills: "Skills", Tools: "Tools & Technologies",
  Research: "Research", Publications: "Publications", Articles: "Articles & Blog",
  About: "About", Experience: "Experience", Education: "Education & School", Certifications: "Certifications & Training",
  Awards: "Awards & Recognition", Events: "Speaking & Events", Resume: "Resume / CV", Contact: "Contact",
};

export function typeFromSlug(slug?: string): ContentType | "" {
  const wanted = (slug || "").toLowerCase();
  return (Object.keys(TYPE_LABELS).find(t =>
    t.toLowerCase() === wanted || TYPE_LABELS[t as ContentType].toLowerCase() === wanted
  ) || "") as ContentType;
}

export const NAV = {
  main: ["Home", "Identities", "Work", "Expertise", "Insights", "More"] as const,
  Identities: ["Cybersecurity", "Fashion", "Visuals"],
  Work: ["Projects", "Products"],
  Expertise: ["Skills", "Tools"],
  Insights: ["Research", "Publications", "Articles"],
  More: ["About", "Experience", "Education", "Certifications", "Awards", "Events", "Resume", "Contact"],
};

export const IDENTITY_INFO: Record<string, { tagline: string; intro: string; accent: string }> = {
  Cybersecurity: {
    tagline: "Defend. Analyze. Strengthen.",
    intro: "Security work grounded in curiosity, rigor, and real-world impact — from threat analysis and ethical research to building safer systems and tools.",
    accent: "The digital shield",
  },
  Fashion: {
    tagline: "Form. Texture. Statement.",
    intro: "Fashion as a language of identity — exploring concepts, collections, and collaborations that balance bold vision with intentional craft.",
    accent: "The editorial eye",
  },
  Visuals: {
    tagline: "Light. Motion. Meaning.",
    intro: "Visual storytelling through photography, videography, and design — capturing mood, detail, and narrative in every frame.",
    accent: "The cinematic lens",
  },
};
