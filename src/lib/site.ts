import { all } from "./content";
import { getSiteBrand } from "./settings";
export function getSite() {
  const brand = getSiteBrand();
  const about = brand.about;
  const contacts = all.filter(i => i.type === "Contact");
  const email = contacts.find(c => /mailto:/i.test(c.link))?.link || "";
  const phone = contacts.find(c => /tel:/i.test(c.link))?.link || "";
  const location = brand.location || contacts.find(c => c.location)?.location || "";
  const socials = contacts.filter(c => /^https?:/i.test(c.link));
  return {
    name: brand.name,
    headline: brand.headline,
    bio: about?.body || "",
    email,
    phone,
    location,
    portrait: brand.portraitUrl,
    socials,
    contacts,
    about,
  };
}
