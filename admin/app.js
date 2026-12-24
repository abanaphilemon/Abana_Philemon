const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
let state = { items: [], media: [], settings: null, siteUrl: "http://localhost:5173/", pickPath: null };
let view = "profile";
let editingId = null;
const openSite = () => window.open(state.siteUrl || "http://localhost:5173/", "_blank");

function toast(msg, err = false) {
  const el = $("#toast");
  el.textContent = msg;
  el.className = "toast toast--show" + (err ? " toast--err" : " toast--ok");
  clearTimeout(toast.t);
  toast.t = setTimeout(() => { el.className = "toast"; }, err ? 10000 : 6500);
}
async function api(url, body) {
  const r = await fetch(url, body === undefined
    ? { method: "GET" }
    : { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw Error(d.error || "Something went wrong. Please try again.");
  return d;
}
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const isImg = p => /\.(png|jpe?g|webp|gif|svg|avif)$/i.test(String(p || "").split("?")[0]);
const imgSrc = p => !p ? "" : (/^https?:\/\//i.test(p) ? p : "/" + String(p).replace(/^\//, ""));
const isImageFile = p => isImg(p);
const prettyName = p => String(p || "").split("/").pop();

async function uploadToMedia(file, bucket = "media") {
  const data = await new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result.split(",")[1]);
    r.onerror = rej;
    r.readAsDataURL(file);
  });
  const r = await api("/api/upload", { bucket, name: file.name, data });
  return r.webPath;
}

const SECTIONS = {
  Projects: {
    icon: "◈", title: "Projects", singular: "project",
    intro: "Show the work you have done: security audits, applications, fashion collections, photoshoots, or anything you created.",
    cover: { label: "Cover picture for this project", hint: "Photo, screenshot or mockup — PNG, JPG, WebP or SVG (up to 25 MB)" },
    fields: [
      { key: "title", label: "Project name", required: true, full: true, placeholder: "e.g. Secure Access Audit" },
      { key: "summary", label: "Short description", full: true, placeholder: "One or two sentences about what this project is" },
      { key: "body", label: "Full story", type: "textarea", full: true, placeholder: "What was the goal? What did you do? What was the result?" },
      { key: "category", label: "Type of project", placeholder: "e.g. Security Assessment, Collection, Photography" },
      { key: "date", label: "Date", type: "date" },
      { key: "status", label: "Status", placeholder: "e.g. Completed, Ongoing" },
      { key: "location", label: "Location / client / venue", placeholder: "e.g. Accra, Remote, Client name" },
      { key: "link", label: "Website or live link", placeholder: "https://…" },
      { key: "related", label: "Connected product", hint: "Type the exact title of a Product to link them", list: "Products" },
      { key: "tags", label: "Keywords", hint: "Separate with commas", placeholder: "security, audit, web" },
      { key: "repo", label: "Code link (optional)", placeholder: "https://github.com/…" },
      { key: "docLink", label: "Report / documentation link", placeholder: "https://…" },
    ],
    defaultFeatured: true,
  },
  Products: {
    icon: "▣", title: "Products", singular: "product",
    intro: "Show things people can use or buy: tools, toolkits, digital products, clothing pieces, or design deliverables.",
    cover: { label: "Product picture", hint: "A clear product photo, cover or mockup — PNG, JPG, WebP or SVG" },
    fields: [
      { key: "title", label: "Product name", required: true, full: true, placeholder: "e.g. Security Checklist Toolkit" },
      { key: "summary", label: "Short description", full: true, placeholder: "What does this product do in one sentence?" },
      { key: "body", label: "Features & details", type: "textarea", full: true, placeholder: "List the main features, what is included, and how it helps" },
      { key: "category", label: "Type of product", placeholder: "e.g. Digital Tool, Clothing, Template" },
      { key: "date", label: "Launch date", type: "date" },
      { key: "status", label: "Status", placeholder: "e.g. Live, Available, Coming soon" },
      { key: "link", label: "Link to view or buy", placeholder: "https://…" },
      { key: "related", label: "Connected project", hint: "Type the exact title of a Project to link them", list: "Projects" },
      { key: "repo", label: "Code link (optional)", placeholder: "https://github.com/…" },
      { key: "docLink", label: "Documentation link", placeholder: "https://…" },
      { key: "tags", label: "Keywords", hint: "Separate with commas", placeholder: "toolkit, security" },
    ],
    defaultFeatured: true,
  },
  About: {
    icon: "◎", title: "About", singular: "about entry",
    intro: "Tell visitors who you are. This text appears on your About page and in your CV.",
    cover: { label: "Your photo for this section", hint: "Optional — your main portrait is set on the Profile & logos page" },
    fields: [
      { key: "title", label: "Your name", required: true, full: true, placeholder: "e.g. Abana Philemon O" },
      { key: "summary", label: "Headline", full: true, placeholder: "e.g. Cybersecurity, fashion and visual storytelling" },
      { key: "body", label: "Your biography", type: "textarea", full: true, placeholder: "Write about your story, values, and what makes your work distinct…" },
      { key: "location", label: "Where you are based", placeholder: "e.g. Accra, Ghana" },
      { key: "link", label: "Personal website (optional)", placeholder: "https://…" },
      { key: "tags", label: "Keywords", placeholder: "biography, profile" },
    ],
    defaultIdentities: ["Other"],
    defaultFeatured: true,
    hideFeatured: true,
  },
  Experience: {
    icon: "▤", title: "Experience", singular: "experience entry",
    intro: "Add jobs, freelance work, internships and consulting roles.",
    cover: { label: "Company logo or photo", hint: "Optional — appears beside this role on the site and CV" },
    fields: [
      { key: "title", label: "Role or position", required: true, full: true, placeholder: "e.g. Freelance Security Consultant" },
      { key: "issuer", label: "Company / organisation", placeholder: "e.g. Independent, Acme Ltd" },
      { key: "role", label: "Job title (if different)", placeholder: "e.g. Lead Consultant" },
      { key: "location", label: "Location", placeholder: "e.g. Remote, Accra" },
      { key: "date", label: "Start date", type: "date" },
      { key: "endDate", label: "End date", type: "date" },
      { key: "status", label: "Status", placeholder: "e.g. Current, Completed" },
      { key: "body", label: "What you did & achieved", type: "textarea", full: true, placeholder: "Responsibilities, projects, and results…" },
      { key: "link", label: "Company website (optional)", placeholder: "https://…" },
    ],
    currentToggle: true,
  },
  Education: {
    icon: "◫", title: "Education", singular: "school entry",
    intro: "Add degrees, diplomas, schools and training programmes.",
    cover: { label: "School logo or campus photo", hint: "Optional — appears on this entry's page and CV" },
    fields: [
      { key: "title", label: "Degree or qualification", required: true, full: true, placeholder: "e.g. BSc Computer Science" },
      { key: "issuer", label: "School / university", placeholder: "e.g. University of Ghana" },
      { key: "category", label: "Type", placeholder: "e.g. Degree, Diploma, Certificate" },
      { key: "location", label: "Location", placeholder: "e.g. Accra" },
      { key: "date", label: "Start date", type: "date" },
      { key: "endDate", label: "End date", type: "date" },
      { key: "status", label: "Status", placeholder: "e.g. Completed, Ongoing" },
      { key: "body", label: "Coursework, projects & highlights", type: "textarea", full: true, placeholder: "Relevant modules, final project, honours…" },
      { key: "link", label: "School website (optional)", placeholder: "https://…" },
    ],
    defaultFeatured: true,
  },
  Certifications: {
    icon: "◆", title: "Certifications", singular: "certification",
    intro: "Add certificates, courses and professional training. You can upload a photo or PDF of the certificate.",
    cover: { label: "Certificate picture or PDF", hint: "Photo, scan or PDF — PNG, JPG, WebP or PDF", accept: "image/*,.pdf" },
    fields: [
      { key: "title", label: "Certificate name", required: true, full: true, placeholder: "e.g. CompTIA Security+" },
      { key: "issuer", label: "Issued by", placeholder: "e.g. CompTIA" },
      { key: "date", label: "Date earned", type: "date" },
      { key: "status", label: "Status", placeholder: "e.g. Active, Expired" },
      { key: "category", label: "Category", placeholder: "e.g. Cybersecurity" },
      { key: "link", label: "Verification link (optional)", placeholder: "https://…" },
      { key: "body", label: "Notes / credential ID", type: "textarea", full: true, placeholder: "Credential ID, what you learned…" },
      { key: "tags", label: "Keywords", placeholder: "certification, security" },
    ],
  },
  Awards: {
    icon: "★", title: "Awards", singular: "award",
    intro: "Add awards, prizes and recognition, including a photo of the award or certificate.",
    cover: { label: "Award photo or certificate", hint: "Photo, scan or PDF — PNG, JPG, WebP or PDF", accept: "image/*,.pdf" },
    fields: [
      { key: "title", label: "Award name", required: true, full: true, placeholder: "e.g. Creative Excellence Award" },
      { key: "issuer", label: "Awarded by", placeholder: "e.g. Design Association" },
      { key: "date", label: "Date received", type: "date" },
      { key: "category", label: "Category", placeholder: "e.g. Fashion, Visuals" },
      { key: "body", label: "What it was for", type: "textarea", full: true, placeholder: "Describe the recognition and the work behind it…" },
      { key: "link", label: "Announcement link (optional)", placeholder: "https://…" },
    ],
  },
  Skills: {
    icon: "✦", title: "Skills", singular: "skill",
    intro: "Add your abilities across cybersecurity, fashion and visuals.",
    cover: { label: "Skill picture (optional)", hint: "Not required — most skills work fine with just text" },
    fields: [
      { key: "title", label: "Skill name", required: true, full: true, placeholder: "e.g. Threat Analysis" },
      { key: "summary", label: "Short description", full: true, placeholder: "What you can do with this skill" },
      { key: "category", label: "Area", placeholder: "e.g. Cybersecurity, Fashion, Visuals" },
      { key: "level", label: "Proficiency", type: "select", options: ["", "Beginner", "Intermediate", "Advanced", "Expert"] },
      { key: "body", label: "More details (optional)", type: "textarea", full: true, placeholder: "How you use this skill…" },
      { key: "tags", label: "Keywords", placeholder: "security, analysis" },
    ],
  },
  Tools: {
    icon: "⚙", title: "Tools", singular: "tool",
    intro: "Add software, equipment and technologies you work with.",
    cover: { label: "Tool picture (optional)", hint: "Logo or screenshot — not required" },
    fields: [
      { key: "title", label: "Tool name", required: true, full: true, placeholder: "e.g. Wireshark, Adobe Lightroom" },
      { key: "summary", label: "What you use it for", full: true, placeholder: "e.g. Network protocol analysis" },
      { key: "category", label: "Category", placeholder: "e.g. Security Tools, Creative Software" },
      { key: "level", label: "Familiarity", type: "select", options: ["", "Beginner", "Intermediate", "Advanced", "Expert"] },
      { key: "link", label: "Official website (optional)", placeholder: "https://…" },
      { key: "tags", label: "Keywords", placeholder: "network, editing" },
    ],
  },
  Research: {
    icon: "⌕", title: "Research", singular: "research entry",
    intro: "Share investigations, notes and findings. Attach a cover picture or PDF report if you have one.",
    cover: { label: "Cover picture or report PDF", hint: "PNG, JPG, WebP or PDF", accept: "image/*,.pdf" },
    fields: [
      { key: "title", label: "Research title", required: true, full: true, placeholder: "e.g. Human Factors in Phishing Awareness" },
      { key: "summary", label: "Short summary", full: true, placeholder: "What you investigated and why" },
      { key: "body", label: "Findings & notes", type: "textarea", full: true, placeholder: "Method, findings and conclusions…" },
      { key: "category", label: "Area", placeholder: "e.g. Cybersecurity" },
      { key: "date", label: "Date", type: "date" },
      { key: "status", label: "Status", placeholder: "e.g. Ongoing, Completed" },
      { key: "link", label: "Link to report (optional)", placeholder: "https://…" },
      { key: "tags", label: "Keywords", placeholder: "research, phishing" },
    ],
  },
  Publications: {
    icon: "▤", title: "Publications", singular: "publication",
    intro: "Add published papers, guides and formal written work.",
    cover: { label: "Cover picture or PDF", hint: "PNG, JPG, WebP or PDF", accept: "image/*,.pdf" },
    fields: [
      { key: "title", label: "Publication title", required: true, full: true, placeholder: "e.g. A Practical Guide to Safer Digital Habits" },
      { key: "summary", label: "Short summary", full: true, placeholder: "What this publication is about" },
      { key: "body", label: "Abstract or full text", type: "textarea", full: true, placeholder: "Abstract, venue, and details…" },
      { key: "category", label: "Type", placeholder: "e.g. Article, Paper, Guide" },
      { key: "date", label: "Publication date", type: "date" },
      { key: "status", label: "Status", placeholder: "e.g. Published" },
      { key: "link", label: "Link to read it", placeholder: "https://…" },
      { key: "tags", label: "Keywords", placeholder: "publication, guide" },
    ],
  },
  Articles: {
    icon: "✎", title: "Articles", singular: "article",
    intro: "Write blog posts and articles directly on your portfolio.",
    cover: { label: "Article cover picture", hint: "A photo or graphic shown above your article" },
    fields: [
      { key: "title", label: "Article title", required: true, full: true, placeholder: "e.g. Why Digital Hygiene Matters" },
      { key: "summary", label: "Short summary", full: true, placeholder: "A sentence that makes people want to read it" },
      { key: "body", label: "Write your article", type: "textarea", tall: true, full: true, placeholder: "Write your article here. Leave a blank line between paragraphs…" },
      { key: "category", label: "Topic", placeholder: "e.g. Cybersecurity, Fashion, Visuals" },
      { key: "date", label: "Publish date", type: "date" },
      { key: "tags", label: "Keywords", placeholder: "article, tips" },
      { key: "link", label: "External link (optional)", placeholder: "https://…" },
    ],
  },
  Events: {
    icon: "◷", title: "Events", singular: "event",
    intro: "Add talks, workshops, exhibitions and events you took part in.",
    cover: { label: "Event photo", hint: "Optional — photo from the event" },
    fields: [
      { key: "title", label: "Event name", required: true, full: true, placeholder: "e.g. Community Tech & Creativity Talk" },
      { key: "role", label: "Your role", placeholder: "e.g. Speaker, Exhibitor, Host" },
      { key: "location", label: "Venue / location", placeholder: "e.g. Accra, Ghana" },
      { key: "date", label: "Date", type: "date" },
      { key: "status", label: "Status", placeholder: "e.g. Completed, Upcoming" },
      { key: "category", label: "Type", placeholder: "e.g. Speaking, Exhibition" },
      { key: "body", label: "Details", type: "textarea", full: true, placeholder: "What happened, what you shared…" },
      { key: "link", label: "Event link (optional)", placeholder: "https://…" },
    ],
  },
  Contact: {
    icon: "✉", title: "Contact", singular: "contact link",
    intro: "Add the email and social links visitors can use to reach you.",
    noCover: true,
    fields: [
      { key: "title", label: "Contact name", required: true, placeholder: "e.g. Email, Instagram, LinkedIn, Phone" },
      { key: "link", label: "Actual link or address", required: true, full: true, placeholder: "mailto:you@example.com  or  https://instagram.com/yourhandle  or  tel:+233…" },
      { key: "category", label: "Type", placeholder: "e.g. Primary, Social" },
      { key: "location", label: "Location (optional)", placeholder: "e.g. Accra, Ghana" },
      { key: "summary", label: "Note (optional)", placeholder: "e.g. Best way to reach me for projects" },
    ],
    defaultIdentities: ["Other"],
    hideFeatured: true,
  },
};
const SECTION_KEYS = Object.keys(SECTIONS);
const IDENTITIES = ["Cybersecurity", "Fashion", "Visuals", "Other"];
const BRANDS = ["Cybersecurity", "Fashion", "Visuals"];

async function refresh() {
  state = await api("/api/state");
  if (state.setup) {
    $("#auth-title").textContent = "Create your admin account";
    $("#auth-help").textContent = "This keeps your editor private on this computer. Choose an email and a password of at least 8 characters.";
    $("#auth-btn").textContent = "Create account & open editor";
    $("#auth-screen").hidden = false; $("#app").hidden = true;
  } else if (state.logged) {
    $("#auth-screen").hidden = true; $("#app").hidden = false;
    $("#who").textContent = state.email;
    renderNav();
    render();
  } else {
    $("#auth-title").textContent = "Welcome back";
    $("#auth-help").textContent = "Sign in to edit your portfolio.";
    $("#auth-btn").textContent = "Sign in";
    $("#auth-screen").hidden = false; $("#app").hidden = true;
  }
}

function renderNav() {
  const item = (key, label, icon, count = "") => `<button type="button" class="nav-item ${view === key ? "nav-item--active" : ""}" data-nav="${key}"><span class="nav-item__icon">${icon}</span><span>${label}</span>${count !== "" ? `<span class="nav-item__count">${count}</span>` : ""}</button>`;
  const brandCount = Object.values(state.settings?.identities || {}).filter(b => b?.name).length;
  $("#sidebar-nav").innerHTML = `
    <div class="nav-group"><div class="nav-group__label">Start here</div>${item("profile", "Your profile & logos", "★", brandCount || "")}</div>
    <div class="nav-group"><div class="nav-group__label">Add to your website</div>${SECTION_KEYS.map(k => item(k, SECTIONS[k].title, SECTIONS[k].icon, state.items.filter(i => i.type === k).length)).join("")}</div>
    <div class="nav-group"><div class="nav-group__label">Finish up</div>${item("media", "Picture library", "▣", state.media.length)}${item("publish", "Publish changes", "↑")}</div>`;
  $$("#sidebar-nav [data-nav]").forEach(b => b.onclick = () => go(b.dataset.nav));
}
function go(next) {
  view = next; editingId = null;
  renderNav(); render();
  $("#sidebar").classList.remove("sidebar--open");
  $("#sidebar-overlay").classList.remove("sidebar-overlay--on");
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function render() {
  const meta = view === "profile" ? { kicker: "Start here", title: "Your profile & business logos" }
    : view === "media" ? { kicker: "Finish up", title: "Picture library" }
    : view === "publish" ? { kicker: "Finish up", title: "Publish your changes" }
    : { kicker: "Add to your website", title: SECTIONS[view].title };
  $("#topbar-kicker").textContent = meta.kicker;
  $("#topbar-title").textContent = meta.title;
  const main = $("#main");
  if (view === "profile") main.innerHTML = profileHtml();
  else if (view === "media") main.innerHTML = mediaHtml();
  else if (view === "publish") main.innerHTML = publishHtml();
  else main.innerHTML = sectionHtml(view);
  if (view === "profile" || SECTIONS[view]?.cover) state.pickPath = null;
  bindUploads();
  bindPage();
}

/* Upload widget */
function mediaOptions(current) {
  const imgs = state.media.filter(m => isImg(m.name));
  return `<option value="">Choose a picture already uploaded…</option>` + imgs.map(m =>
    `<option value="${esc(m.webPath)}" ${m.webPath === current ? "selected" : ""}>${esc(prettyName(m.name))} (${esc(m.webPath)})</option>`).join("");
}
function uploader(key, { label, hint, accept = "image/*", value = "", pick = true }) {
  return `<div class="upload" data-upload="${esc(key)}">
    <div class="upload__row">
      <label class="upload__drop" data-drop="${esc(key)}">
        <span class="upload__icon" aria-hidden="true">📷</span>
        <span class="upload__text"><strong>${esc(label)}</strong><small>${esc(hint)}</small></span>
        <input type="file" class="upload__input" data-file="${esc(key)}" accept="${esc(accept)}">
      </label>
      <div class="upload__preview ${value && isImg(value) ? "upload__preview--on" : ""}" data-preview="${esc(key)}">${previewInner(value)}</div>
    </div>
    <div class="upload__actions" data-actions="${esc(key)}" ${value ? "" : "hidden"}>
      <button type="button" class="btn btn--sm btn--ghost" data-change="${esc(key)}">Replace picture</button>
      <button type="button" class="btn btn--sm btn--danger" data-remove="${esc(key)}">Remove</button>
    </div>
    ${pick ? `<div class="upload__exists"><span>Reuse an uploaded picture:</span><select data-pick="${esc(key)}">${mediaOptions(value)}</select></div>` : ""}
    <div class="upload__path"><span>Or paste a picture path / link:</span><input type="text" data-path="${esc(key)}" value="${esc(value)}" placeholder="media/your-picture.png  or  https://…"></div>
    <input type="hidden" name="${esc(key)}" data-value="${esc(key)}" value="${esc(value)}">
  </div>`;
}
function previewInner(value) {
  if (!value) return "";
  return isImg(value) ? `<img src="${esc(imgSrc(value))}" alt="Preview">` : `<span class="doc-badge">${esc(prettyName(value))}</span>`;
}
function setUploadValue(key, path, syncPath = true) {
  const input = document.querySelector(`[data-value="${key}"]`);
  if (!input) return;
  input.value = path;
  const pathInput = document.querySelector(`[data-path="${key}"]`);
  if (pathInput && syncPath) pathInput.value = path;
  const prev = document.querySelector(`[data-preview="${key}"]`);
  if (prev) { prev.innerHTML = previewInner(path); prev.classList.toggle("upload__preview--on", !!path && isImg(path)); }
  const actions = document.querySelector(`[data-actions="${key}"]`);
  if (actions) actions.hidden = !path;
  const pick = document.querySelector(`[data-pick="${key}"]`);
  if (pick) pick.value = path || "";
}
async function handleFile(file, key, bucket = "media") {
  if (!file) return;
  toast("Uploading " + file.name + "…");
  try {
    const path = await uploadToMedia(file, bucket);
    if (key !== "__media__") setUploadValue(key, path);
    await refreshMediaOnly();
    renderNav();
    if (key === "__media__") render();
    else {
      const pick = document.querySelector(`[data-pick="${key}"]`);
      if (pick) { pick.innerHTML = mediaOptions(path); pick.value = path; }
    }
    toast(key === "__media__" ? "Uploaded: " + prettyName(path) : "Picture ready: " + prettyName(path) + ". Now click Save.");
  } catch (e) { toast(e.message, true); }
}
async function refreshMediaOnly() {
  try { const s = await api("/api/state"); state.media = s.media || []; } catch {}
}
function bindUploads() {
  $$("[data-file]").forEach(input => {
    input.onchange = e => {
      const file = e.target.files[0];
      if (file) { setUploadValue(input.dataset.file, ""); handleFile(file, input.dataset.file); e.target.value = ""; }
    };
  });
  $$("[data-change]").forEach(b => b.onclick = () => {
    document.querySelector(`[data-file="${b.dataset.change}"]`)?.click();
  });
  $$("[data-remove]").forEach(b => b.onclick = () => setUploadValue(b.dataset.remove, ""));
  $$("[data-pick]").forEach(sel => sel.onchange = () => setUploadValue(sel.dataset.pick, sel.value));
  $$("[data-path]").forEach(input => input.oninput = () => setUploadValue(input.dataset.path, input.value.trim(), false));
  $$("[data-upload]").forEach(zone => {
    zone.ondragover = e => { e.preventDefault(); zone.classList.add("upload--drag"); };
    zone.ondragleave = () => zone.classList.remove("upload--drag");
    zone.ondrop = e => {
      e.preventDefault(); zone.classList.remove("upload--drag");
      const file = e.dataTransfer?.files?.[0];
      if (file) handleFile(file, zone.dataset.upload);
    };
  });
}

/* Profile & brand page */
function profileHtml() {
  const s = state.settings || {};
  const ids = state.brandIdentities || BRANDS;
  return `<div class="hero-intro">
      <div><h2>Your photo & your business identities</h2><p>Add your own portrait, then give each of your three businesses / startups its own name and logo. Everything here appears automatically on the homepage, the Identities pages and your CV.</p></div>
    </div>
    <form id="profile-form" class="form-stack">
      <section class="card">
        <div class="card__head"><div><h2>1. Your profile</h2><p>Your name, headline and personal photo</p></div></div>
        <div class="form-grid">
          <label class="field"><span>Your name</span><input name="siteName" value="${esc(s.siteName)}" placeholder="e.g. Abana Philemon O"></label>
          <label class="field"><span>Headline</span><input name="tagline" value="${esc(s.tagline)}" placeholder="e.g. Cybersecurity · Fashion · Visuals"></label>
          <label class="field"><span>Where are you based?</span><input name="location" value="${esc(s.location)}" placeholder="e.g. Accra, Ghana — shown on homepage & CV"></label>
          <div class="field field--full"><span>Your photo / portrait</span>${uploader("profilePhoto", { label: "Click to choose your photo or drag it here", hint: "PNG, JPG, WebP or SVG — shown beside your name on the homepage, menu and CV", value: state.pickPath || s.profilePhoto || "", pick: false })}</div>
        </div>
      </section>
      ${ids.map((n, i) => {
        const b = s.identities?.[n] || {};
        return `<section class="brand-card" style="margin-bottom:1.25rem">
          <div class="brand-card__head"><span class="num">${i + 2}</span><div><h3>${esc(n)} — your business / startup</h3><p>Give this side of your work its own name, logo and description</p></div></div>
          <div class="form-grid">
            <label class="field"><span>Business / startup name</span><input name="brand.${n}.name" value="${esc(b.name)}" placeholder="e.g. ${esc(n)} Studio"></label>
            <label class="field"><span>Short tagline</span><input name="brand.${n}.tagline" value="${esc(b.tagline)}" placeholder="e.g. Defend. Analyze. Strengthen."></label>
            <div class="field field--full"><span>Logo for ${esc(n)}</span>${uploader(`brand.${n}.logo`, { label: "Click to choose this business's logo or drag it here", hint: "PNG, JPG, WebP or SVG — transparent PNG or SVG looks best", value: b.logo })}</div>
            <label class="field field--full"><span>About this business</span><textarea name="brand.${n}.intro" placeholder="Introduce this business, what it offers and who it serves…">${esc(b.intro)}</textarea></label>
          </div>
        </section>`;
      }).join("")}
      <div class="row-actions"><button type="submit" class="btn btn--primary">Save profile & logos ✓</button><button type="button" class="btn btn--ghost" id="preview-brand">View website ↗</button></div>
    </form>`;
}

/* Section page */
function fieldHtml(f, values) {
  const val = values[f.key] ?? "";
  const hint = f.hint ? `<small class="hint">${esc(f.hint)}</small>` : "";
  const req = f.required ? ` <span class="req">*</span>` : "";
  const full = f.full ? " field--full" : "";
  let control;
  if (f.type === "textarea") control = `<textarea name="${f.key}" placeholder="${esc(f.placeholder || "")}" class="${f.tall ? "textarea--tall" : ""}">${esc(val)}</textarea>`;
  else if (f.type === "select") control = `<select name="${f.key}">${f.options.map(o => `<option value="${esc(o)}" ${o === val ? "selected" : ""}>${esc(o || "Choose…")}</option>`).join("")}</select>`;
  else if (f.type === "date") control = `<input type="date" name="${f.key}" value="${esc(val)}">`;
  else if (f.list) control = `<input name="${f.key}" value="${esc(val)}" list="titles-${f.list}" placeholder="${esc(f.placeholder || "")}">`;
  else control = `<input name="${f.key}" value="${esc(val)}" placeholder="${esc(f.placeholder || "")}">`;
  return `<label class="field${full}"><span>${esc(f.label)}${req}</span>${hint}${control}</label>`;
}
function sectionHtml(type) {
  const cfg = SECTIONS[type];
  const items = state.items.filter(i => i.type === type).sort((a, b) => (b.date || "").localeCompare(a.date || "") || a.title.localeCompare(b.title));
  const editing = editingId ? state.items.find(i => i.id === editingId) : null;
  const values = editing || {};
  const ids = editing?.identities || cfg.defaultIdentities || [];
  const datalists = SECTION_KEYS.map(t => `<datalist id="titles-${t}">${state.items.filter(i => i.type === t).map(i => `<option value="${esc(i.title)}">`).join("")}</datalist>`).join("");
  return `<div class="hero-intro">
      <div><h2>${esc(cfg.title)}</h2><p>${esc(cfg.intro)}</p></div>
      <button type="button" class="btn" id="new-entry">+ Add new ${esc(cfg.singular)}</button>
    </div>
    ${datalists}
    <form id="section-form" class="card" data-type="${esc(type)}">
      <div class="card__head"><div><h2 id="form-heading">${editing ? "Edit " + esc(cfg.singular) : "Add a new " + esc(cfg.singular)}</h2><p>Choose a picture if you have one, fill in the details, then click Save.</p></div>${editing ? `<button type="button" class="btn btn--ghost btn--sm" id="cancel-edit">Cancel edit</button>` : ""}</div>
      <input type="hidden" name="id" value="${esc(editing?.id || "")}">
      <div class="form-layout">
        <div class="form-stack">
          ${cfg.cover ? `<div class="field"><span>${esc(cfg.cover.label)}</span>${uploader("file", { label: "Click to choose a picture or drag it here", hint: cfg.cover.hint, accept: cfg.cover.accept || "image/*", value: state.pickPath || values.file || "", pick: true })}</div>` : ""}
          <div class="form-grid">${cfg.fields.map(f => fieldHtml(f, values)).join("")}</div>
        </div>
        <div class="form-layout__side">
          <p class="card__title">Which identity is this for?</p>
          <p class="muted" style="margin:-.4rem 0 .8rem">Tick one or more. Your entry will appear on those pages automatically.</p>
          <div class="chips" id="identity-chips">${IDENTITIES.map(n => `<button type="button" class="chip ${ids.includes(n) ? "chip--on" : ""}" data-id-chip="${n}"><span class="chip__dot"></span>${n}</button>`).join("")}</div>
          ${cfg.currentToggle ? `<label class="toggle" style="margin-top:1rem"><input type="checkbox" id="still-working" ${/current|present|ongoing/i.test(values.status || "") ? "checked" : ""}> I still work here</label>` : ""}
          ${cfg.hideFeatured ? "" : `<div class="toggles"><label class="toggle"><input type="checkbox" name="featured" ${editing ? (editing.featured ? "checked" : "") : (cfg.defaultFeatured ? "checked" : "")}> Show on homepage</label><label class="toggle"><input type="checkbox" name="published" ${editing ? (editing.published !== false ? "checked" : "") : "checked"}> Visible on website</label></div>`}
          ${cfg.hideFeatured ? `<input type="hidden" name="featured" value="${editing ? (editing.featured ? "true" : "false") : (cfg.defaultFeatured ? "true" : "false")}"><input type="hidden" name="published" value="${editing ? (editing.published !== false ? "true" : "false") : "true"}">` : ""}
          <div class="form-actions" style="margin-top:1.25rem">
            <button type="submit" class="btn btn--primary">${editing ? "Save changes ✓" : "Save & show on website ✓"}</button>
            <button type="button" class="btn btn--ghost" id="clear-form">Clear</button>
          </div>
        </div>
      </div>
    </form>
    <section class="card">
      <div class="card__head"><div><h2>All ${esc(cfg.title.toLowerCase())} (${items.length})</h2><p>Click Edit to change anything, including the picture.</p></div>${state.items.some(i => i.sample) ? `<button type="button" class="btn btn--ghost btn--sm" id="clear-samples">Remove sample content</button>` : ""}</div>
      ${items.length ? `<div class="entry-list">${items.map(i => `<article class="entry-card">
          <div class="entry-card__img">${i.file && isImg(i.file) ? `<img src="${esc(imgSrc(i.file))}" alt="${esc(i.title)}" loading="lazy">` : `<span class="no-img">${i.file ? "Attached file" : "No picture yet"}</span>`}</div>
          <div class="entry-card__body">
            <h3 class="entry-card__title">${esc(i.title)}</h3>
            <p class="entry-card__meta">${esc(i.summary || i.category || "")}</p>
            <div class="badges">${(i.identities || []).map(x => `<span class="badge">${esc(x)}</span>`).join("")}${i.featured ? `<span class="badge badge--y">Homepage</span>` : ""}${i.published === false ? `<span class="badge badge--draft">Hidden</span>` : ""}${i.sample ? `<span class="badge badge--draft">Sample</span>` : ""}</div>
          </div>
          <div class="entry-card__actions"><button type="button" class="btn btn--sm btn--ghost" data-edit="${esc(i.id)}">Edit</button><button type="button" class="btn btn--sm btn--danger" data-del="${esc(i.id)}">Delete</button></div>
        </article>`).join("")}</div>` : `<div class="empty">No ${esc(cfg.title.toLowerCase())} yet. Use the form above to add your first one.</div>`}
    </section>`;
}

/* Media library */
function mediaHtml() {
  return `<div class="hero-intro"><div><h2>Your uploaded pictures & files</h2><p>Every picture you upload in any section appears here too. You can reuse a picture from here in any entry.</p></div><button type="button" class="btn" id="media-choose">+ Upload a picture</button></div>
    <section class="card">
      <div class="form-grid">
        <label class="field"><span>Choose a picture or file</span><input type="file" id="media-file" accept="image/*,.pdf,.mp4,.webm,.doc,.docx,.txt"></label>
        <label class="field"><span>Folder</span><select id="media-bucket"><option value="media">Pictures & files (recommended)</option><option value="documents">Documents</option><option value="models">3D models</option><option value="textures">Textures</option></select></label>
      </div>
      <p class="muted" style="margin:.7rem 0 0">Upload starts as soon as you choose a file. Maximum size: 25 MB.</p>
    </section>
    <section class="card">
      <div class="card__head"><div><h2>Uploaded files (${state.media.length})</h2><p>Click Copy path, then paste it into the "Reuse an uploaded picture" dropdown or a section's picture field.</p></div></div>
      ${state.media.length ? `<div class="media-grid">${state.media.map(m => `<div class="media-tile">
        <div class="media-tile__view">${isImg(m.name) ? `<img src="/${esc(m.path)}" alt="${esc(m.name)}" loading="lazy">` : `<span>${esc(m.name.split(".").pop().toUpperCase())}</span>`}</div>
        <div class="media-tile__info">${esc(prettyName(m.name))}<br>${esc(m.webPath)} · ${(m.size / 1024).toFixed(0)} KB</div>
        <div class="media-tile__actions"><button type="button" class="btn btn--sm btn--primary" data-use="${esc(m.webPath)}">Use in form</button><button type="button" class="btn btn--sm btn--ghost" data-copy="${esc(m.webPath)}">Copy path</button><button type="button" class="btn btn--sm btn--danger" data-mdel="${esc(m.bucket)}|${esc(m.name)}">Delete</button></div>
      </div>`).join("")}</div>` : `<div class="empty">Nothing uploaded yet. Choose a picture above to get started.</div>`}
    </section>`;
}

/* Publish */
function publishHtml() {
  return `<div class="hero-intro"><div><h2>Your changes are already saved</h2><p>Everything you save appears immediately in the website preview on this computer. Use the steps below to check everything and, when you are ready, put it online on GitHub.</p></div><button type="button" class="btn" id="preview-pub">View website ↗</button></div>
    <section class="card">
      <div class="steps">
        <div class="step"><span class="step__num">1</span><div><h3>Check everything</h3><p>Makes sure every published entry has a title and valid links.</p></div><button type="button" class="btn btn--ghost btn--sm" id="validate">Check now</button></div>
        <div class="step"><span class="step__num">2</span><div><h3>Look at your website</h3><p>Open the preview and click through your homepage, identities and entries to see your pictures and details.</p></div><button type="button" class="btn btn--ghost btn--sm" id="review">See changed files</button></div>
        <div class="step"><span class="step__num">3</span><div><h3>Publish online to GitHub</h3><p>Describe your changes and confirm. Nothing is sent online without your confirmation.</p></div></div>
      </div>
      <pre id="publish-output" class="output" hidden></pre>
      <div class="form-grid" style="margin-top:1.5rem">
        <label class="field field--full"><span>Describe what you changed</span><input id="commit-message" placeholder="e.g. Added my portrait, business logos and three projects"></label>
      </div>
      <label class="toggle" style="margin-top:1rem"><input type="checkbox" id="confirm-push"> I confirm I want to publish these changes to GitHub</label>
      <div class="form-actions"><button type="button" class="btn btn--primary" id="commit-push">Publish to GitHub ↑</button></div>
      <p class="muted" style="margin-top:1rem">Not connected to GitHub yet? Your work is still safely saved on this computer — see <code>DEPLOYMENT_GUIDE.md</code> to connect it.</p>
    </section>`;
}

/* Bind page-specific events */
function bindPage() {
  if (view === "profile") {
    $("#profile-form").onsubmit = async e => {
      e.preventDefault();
      const f = e.target;
      const settings = {
        siteName: f.siteName.value.trim(), tagline: f.tagline.value.trim(),
        location: f.location.value.trim(), profilePhoto: f.profilePhoto.value.trim(), identities: {}
      };
      for (const n of state.brandIdentities || BRANDS) {
        settings.identities[n] = {
          name: f[`brand.${n}.name`].value.trim(), logo: f[`brand.${n}.logo`].value.trim(),
          tagline: f[`brand.${n}.tagline`].value.trim(), intro: f[`brand.${n}.intro`].value.trim()
        };
      }
      try { await api("/api/settings", { settings }); toast("Profile, names and logos saved!"); await refresh(); }
      catch (err) { toast(err.message, true); }
    };
    $("#preview-brand").onclick = () => openSite();
  } else if (view === "media") {
    $("#media-file").onchange = e => {
      const file = e.target.files[0];
      if (file) handleFile(file, "__media__", $("#media-bucket").value);
      e.target.value = "";
    };
    $("#media-choose").onclick = () => $("#media-file").click();
    $$("[data-use]").forEach(b => b.onclick = () => {
      state.pickPath = b.dataset.use;
      toast("Selected " + prettyName(b.dataset.use) + " — open the form where you want to use it, then click Save.");
    });
    $$("[data-copy]").forEach(b => b.onclick = () => {
      navigator.clipboard?.writeText(b.dataset.copy).catch(() => {});
      toast("Copied path: " + b.dataset.copy + " — paste it into any picture box's path field.");
    });
    $$("[data-mdel]").forEach(b => b.onclick = async () => {
      const [bucket, name] = b.dataset.mdel.split("|");
      if (!confirm("Delete " + name + " permanently?")) return;
      try { await api("/api/media/delete", { bucket, name }); toast("File deleted."); await refresh(); }
      catch (e) { toast(e.message, true); }
    });
  } else if (view === "publish") {
    const out = text => { const el = $("#publish-output"); el.hidden = false; el.textContent = text; };
    $("#validate").onclick = async () => {
      try { const r = await api("/api/validate", {}); out(r.errors.length ? "Things to fix:\n" + r.errors.join("\n") : `All ${r.count} entries look good!`); }
      catch (e) { toast(e.message, true); }
    };
    $("#review").onclick = async () => {
      try { const r = await api("/api/status", {}); out(r.text); }
      catch (e) { toast(e.message, true); }
    };
    $("#preview-pub").onclick = () => openSite();
    $("#commit-push").onclick = async () => {
      const message = $("#commit-message").value.trim();
      if (message.length < 3) return toast("Write a short description of your changes first.", true);
      if (!$("#confirm-push").checked) return toast("Tick the confirmation box to publish online.", true);
      if (!confirm("Publish these changes to your public GitHub website now?")) return;
      try {
        const r = await api("/api/publish", { message, push: true });
        out(r.message + (r.pushNote ? "\n" + r.pushNote : ""));
        toast(r.message, !!r.pushNote);
        $("#commit-message").value = ""; $("#confirm-push").checked = false;
      } catch (e) { toast(e.message, true); }
    };
  } else if (SECTIONS[view]) {
    $$("[data-id-chip]").forEach(b => b.onclick = () => b.classList.toggle("chip--on"));
    $("#new-entry").onclick = () => { editingId = null; render(); window.scrollTo({ top: 0, behavior: "smooth" }); };
    $("#clear-form").onclick = () => { editingId = null; render(); };
    const cancel = $("#cancel-edit");
    if (cancel) cancel.onclick = () => { editingId = null; render(); };
    const still = $("#still-working");
    if (still) still.onchange = () => {
      const statusField = $("#section-form [name='status']");
      const endField = $("#section-form [name='endDate']");
      if (still.checked) { if (statusField) statusField.value = "Current"; if (endField) endField.value = ""; }
      else if (statusField && statusField.value === "Current") statusField.value = "";
    };
    $$("[data-edit]").forEach(b => b.onclick = () => {
      editingId = b.dataset.edit;
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
      toast("Editing: " + (state.items.find(i => i.id === editingId)?.title || ""));
    });
    $$("[data-del]").forEach(b => b.onclick = async () => {
      const i = state.items.find(x => x.id === b.dataset.del);
      if (!i || !confirm(`Delete "${i.title}"? This cannot be undone.`)) return;
      try { await api("/api/delete", { id: i.id }); if (editingId === i.id) editingId = null; toast("Deleted: " + i.title); await refresh(); }
      catch (e) { toast(e.message, true); }
    });
    const samples = $("#clear-samples");
    if (samples) samples.onclick = async () => {
      if (!confirm("Remove all sample entries? Your own entries will be kept.")) return;
      try { const r = await api("/api/clear-samples", {}); toast("Removed " + r.removed + " sample entries."); await refresh(); }
      catch (e) { toast(e.message, true); }
    };
    $("#section-form").onsubmit = async e => {
      e.preventDefault();
      const f = e.target;
      const cfg = SECTIONS[f.dataset.type];
      const item = Object.fromEntries(new FormData(f));
      item.type = f.dataset.type;
      item.identities = $$("#identity-chips .chip--on").map(c => c.dataset.idChip);
      item.featured = f.featured?.type === "checkbox" ? f.featured.checked : f.featured?.value === "true";
      item.published = f.published?.type === "checkbox" ? f.published.checked : f.published?.value !== "false";
      if (!String(item.title || "").trim()) return toast("Please enter a name / title first.", true);
      if (!item.identities.length) return toast("Please tick at least one identity on the right.", true);
      if (cfg.noCover) delete item.file;
      try {
        await api("/api/save", item);
        toast((item.published ? "Saved! " : "Saved as hidden draft: ") + item.title + " — it is now on your website.");
        editingId = null;
        await refresh();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch (err) { toast(err.message, true); }
    };
  }
}

/* Shell events */
$("#login-form").onsubmit = async e => {
  e.preventDefault();
  const body = Object.fromEntries(new FormData(e.target));
  try { await api(state.setup ? "/api/setup" : "/api/login", body); toast("Signed in!"); await refresh(); }
  catch (err) { toast(err.message, true); }
};
$("#logout").onclick = async () => { await api("/api/logout"); location.reload(); };
$("#preview-site").onclick = () => openSite();
$("#menu-btn").onclick = () => {
  $("#sidebar").classList.toggle("sidebar--open");
  $("#sidebar-overlay").classList.toggle("sidebar-overlay--on");
};
$("#sidebar-overlay").onclick = () => {
  $("#sidebar").classList.remove("sidebar--open");
  $("#sidebar-overlay").classList.remove("sidebar-overlay--on");
};
refresh().catch(e => toast(e.message, true));
