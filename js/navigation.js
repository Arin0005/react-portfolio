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
  const viewTabs = pages.map(([file, label, icon], i) => {
    const active = i === index;
    const state = active ? ` class="chosen"${onProject ? "" : ' aria-current="page"'}` : "";
    return `<a href="${file}"${state}><span class="view-label">${icons[icon]}${label}</span></a>`;
  }).join("");
  const header = document.querySelector("header");
  header.innerHTML = `<a class="logo" href="index.html" aria-label="Arin Thamke home">AT</a>
 <nav aria-label="Portfolio views">${viewTabs}</nav>
 <button class="mobile" data-menu aria-haspopup="dialog" aria-expanded="false" aria-label="Open menu, current view ${pages[index][1]}">${pages[index][1]}${icons["chevron-down"]}</button>
 <button id="theme"></button>${contact}
 <button class="mobile" aria-label="Menu" data-menu aria-haspopup="dialog" aria-expanded="false">${icons.menu}</button>`;
  const root = document.documentElement;
  setTheme(root.classList.contains("light"));
  let themeTimer;
  header.querySelector("#theme").onclick = () => {
    const light = !root.classList.contains("light");
    root.classList.add("theme-changing");
    clearTimeout(themeTimer);
    themeTimer = setTimeout(() => root.classList.remove("theme-changing"), 350);
    setTheme(light);
    try {
      localStorage.setItem("portfolio-theme", light ? "light" : "dark");
    } catch {
      // The toggle still works for this page.
    }
  };
  window.addEventListener("pageshow", event => {
    if (!event.persisted) return;
    try {
      setTheme(localStorage.getItem("portfolio-theme") === "light");
    } catch {
      // Retain the current theme.
    }
  });
  const sections = [...document.querySelectorAll("main section[id]")];
  sections.forEach(section => section.tabIndex = -1);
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
  const sidebar = document.querySelector("aside nav");
  sidebar.innerHTML = destinations
    .map((id) => {
      const name = labels[id] || id[0].toUpperCase() + id.slice(1);
      const file = onProject ? pages[index][0] : "";
      return `<a href="${file}#${id}" aria-label="${name}">${icons[sectionIcons[id]]}<span>${name}</span></a>`;
    })
    .join("");
  let currentSection;
  let scrollFrame;
  function updateSidebar() {
    scrollFrame = undefined;
    let current = onProject ? (view === "lab" ? "lab" : "projects") : page;
    for (const section of sections) {
      if (
        section.getBoundingClientRect().top <= Math.max(120, innerHeight * 0.32)
      )
        current = section.id;
    }
    const scrollingElement = document.scrollingElement;
    if (sections.length && scrollingElement.scrollTop > 0 &&
        scrollingElement.scrollHeight - scrollingElement.clientHeight - scrollingElement.scrollTop <= 2) {
      current = sections.at(-1).id;
    }
    if (current === currentSection) return;
    currentSection = current;
    for (const link of sidebar.children) {
      const active = link.hash === "#" + current;
      link.classList.toggle("chosen", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  }
  updateSidebar();
  function queueSidebar() {
    if (scrollFrame === undefined) scrollFrame = requestAnimationFrame(updateSidebar);
  }
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  window.addEventListener("scroll", queueSidebar, { ...options, passive: true });
  window.addEventListener("resize", queueSidebar, options);
  window.addEventListener("pageshow", queueSidebar, options);

  // Let the browser update the hash, history and focus for these links.
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let scrollStyleFrame;
  function clearSmoothScroll() {
    cancelAnimationFrame(scrollStyleFrame);
    root.classList.remove("section-scroll");
  }
  document.addEventListener("click", (event) => {
    if (motion.matches || event.defaultPrevented || event.button !== 0 ||
        event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const link = event.target.closest('a[href^="#"]');
    if (!link || !sections.some((section) => "#" + section.id === link.hash)) return;
    clearSmoothScroll();
    root.classList.add("section-scroll");
    scrollStyleFrame = requestAnimationFrame(clearSmoothScroll);
  }, options);
  window.addEventListener("pagehide", (event) => {
    clearSmoothScroll();
    cancelAnimationFrame(scrollFrame);
    scrollFrame = undefined;
    if (!event.persisted) listeners.abort();
  }, options);
  header.querySelectorAll("[data-menu]").forEach((button) => {
    button.onclick = () => {
      button.setAttribute("aria-expanded", "true");
      modal(
        `<h3>Menu</h3><nav class="menu" aria-label="Mobile portfolio navigation">${tabs}${sidebar.innerHTML}${contact}</nav>`,
        button,
      );
      document.querySelector("dialog").addEventListener("close", () => {
        button.setAttribute("aria-expanded", "false");
      }, { once: true });
    };
  });
}
