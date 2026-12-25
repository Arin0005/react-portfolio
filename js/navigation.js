import icons from "./icons.js";
import { modal, contact } from "./ui.js";

const pages = [
  ["index.html", "Recruiter", "user"],
  ["developer.html", "Developer", "terminal"],
  ["playground.html", "AI Playground", "cpu"],
];
const sectionIcons = {
  home: "house",
  projects: "folder",
  skills: "code-xml",
  experience: "briefcase-business",
  education: "graduation-cap",
  milestones: "award",
  working: "activity",
  developer: "terminal",
  lab: "cpu",
  toolbox: "layers",
  models: "activity",
  tables: "database",
};
const labels = { working: "Working on", lab: "AI Playground" };
function setTheme(light) {
  document.documentElement.classList.toggle("light", light);
  const button = document.querySelector("#theme");
  button.innerHTML = light
    ? icons.moon + "<span>Dark</span>"
    : icons.sun + "<span>Light</span>";
  button.ariaLabel = light ? "Switch to dark mode" : "Switch to light mode";
}
export function navigation(page) {
  const source = new URLSearchParams(location.search).get("from");
  const onProject = page === "project";
  const view = onProject ? source : page;
  const index = view === "developer" ? 1 : view === "lab" ? 2 : 0;
  document.body.dataset.mode = ["home", "developer", "lab"][index];
  const tabs = pages
    .map(
      ([file, label, icon], i) =>
        `<a href="${file}" class="${i === index ? "chosen" : ""}">${icons[icon]}${label}</a>`,
    )
    .join("");
  const header = document.querySelector("header");
  header.innerHTML = `<a class="logo" href="index.html" aria-label="Arin Thamke home">AT</a>
 <nav>${tabs}</nav>
 <button class="mobile" data-menu>${pages[index][1]}${icons["chevron-down"]}</button>
 <button id="theme"></button>${contact}
 <button class="mobile" aria-label="Menu" data-menu>${icons.menu}</button>`;
  setTheme(localStorage.theme === "light");
  document.querySelector("#theme").onclick = () => {
    const light = !document.documentElement.classList.contains("light");
    localStorage.theme = light ? "light" : "dark";
    setTheme(light);
  };
  const sections = [...document.querySelectorAll("main section[id]")];
  const destinations = onProject
    ? index === 1
      ? ["developer", "tables", "models", "toolbox", "projects", "working"]
      : index === 2
        ? ["lab", "working"]
        : [
            "home",
            "projects",
            "skills",
            "experience",
            "education",
            "milestones",
            "working",
          ]
    : sections.map((s) => s.id);
  const sidebar = document.querySelector("aside");
  sidebar.innerHTML = destinations
    .map((id) => {
      const name = labels[id] || id[0].toUpperCase() + id.slice(1);
      const file = onProject ? pages[index][0] : "";
      return `<a href="${file}#${id}" aria-label="${name}">${icons[sectionIcons[id]]}<span>${name}</span></a>`;
    })
    .join("");
  function updateSidebar() {
    let current = onProject ? "projects" : page;
    for (const section of sections) {
      if (
        section.getBoundingClientRect().top <= Math.max(120, innerHeight * 0.32)
      )
        current = section.id;
    }
    for (const link of sidebar.children) {
      const active = link.hash === "#" + current;
      link.classList.toggle("chosen", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  }
  updateSidebar();
  window.addEventListener("scroll", updateSidebar, { passive: true });
  header.querySelectorAll("[data-menu]").forEach((button) => {
    button.onclick = () =>
      modal(
        `<h3>Menu</h3><div class="menu">${tabs}${sidebar.innerHTML}${contact}</div>`,
      );
  });
}
