import raw from "../settings.json";
import { all, fileUrl, isImage } from "./content";
import { IDENTITY_INFO } from "./types";

export type Brand = { name: string; logo: string; tagline: string; intro: string };
export type Settings = { siteName: string; tagline: string; location: string; profilePhoto: string; identities: Record<string, Brand> };

const s = (raw || {}) as Settings;

export function getSettings(): Settings {
  return s;
}

export function getBrand(identity: string) {
  const b = s.identities?.[identity] || { name: "", logo: "", tagline: "", intro: "" };
  const base = IDENTITY_INFO[identity] || { tagline: "", intro: "", accent: "" };
  return {
    name: b.name || identity,
    logoUrl: isImage(b.logo) ? fileUrl(b.logo) : "",
    tagline: b.tagline || base.tagline,
    intro: b.intro || base.intro,
    accent: base.accent,
  };
}

export function getSiteBrand() {
  const about = all.find(i => i.type === "About");
  const portrait = [s.profilePhoto, about?.file].find(f => isImage(f)) || "";
  return {
    name: (s.siteName || about?.title || "Abana Philemon O").trim(),
    headline: (s.tagline || about?.summary || "Cybersecurity. Fashion. Visuals.").trim(),
    location: (s.location || about?.location || "").trim(),
    portraitUrl: portrait ? fileUrl(portrait) : "",
    about,
  };
}
