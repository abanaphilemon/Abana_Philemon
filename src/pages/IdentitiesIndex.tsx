import { Link } from "react-router-dom";
import Hero3D from "../components/Hero3D";
import { byIdentity } from "../lib/content";
import { IDENTITIES } from "../lib/types";
import { getBrand } from "../lib/settings";

export default function IdentitiesIndex() {
  return (
    <div className="page">
      <header className="page-head">
        <p className="eyebrow">One portfolio, three lenses</p>
        <h1>Identities</h1>
        <p className="lead">Three distinct professional practices that inform and strengthen one another.</p>
      </header>
      <div className="identity-rows">
        {IDENTITIES.map((name, i) => {
          const brand = getBrand(name);
          return (
            <Link key={name} to={"/" + name.toLowerCase()} className={`identity-row identity-row--${name.toLowerCase()}`}>
              <div>
                <span className="eyebrow">0{i + 1} · {brand.accent}</span>
                <div className="identity-row__brand">
                  {brand.logoUrl && <img className="identity-row__logo" src={brand.logoUrl} alt={`${brand.name} logo`} />}
                  <h2>{brand.name}</h2>
                </div>
                {brand.tagline && <p className="identity-row__tag">{brand.tagline}</p>}
                <p>{brand.intro}</p>
                <p className="meta">{name} · {byIdentity(name).length} published entries</p>
              </div>
              <Hero3D variant={name.toLowerCase() as "cybersecurity" | "fashion" | "visuals"} />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
