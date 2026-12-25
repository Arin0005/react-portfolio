// Start here. Each HTML file declares its page on the body element.
import { navigation } from "./navigation.js";
import { recruiter } from "./recruiter.js";
import { skills } from "./skills.js";
import { caseStudy, projectRows } from "./projects.js";
import { working, footer } from "./working.js";
import { showIcons } from "./ui.js";
import { playIntro } from "./intro.js";

const page = document.body.dataset.page;
if (page === "project") {
  caseStudy();
} else {
  document.querySelector("#closing").innerHTML = working;
  if (page === "home") recruiter();
  if (page === "home" || page === "developer") {
    projectRows();
    skills();
  }
}
navigation(page);
document.body.insertAdjacentHTML("beforeend", footer);
const footerBar = document.querySelector(".contact-footer");
const root = document.documentElement;
function reserveFooterSpace() {
  root.style.setProperty("--footer-height", footerBar.offsetHeight + "px");
}
reserveFooterSpace();
new ResizeObserver(reserveFooterSpace).observe(footerBar);
showIcons();

if (root.classList.contains("intro-pending")) {
  const theme = getComputedStyle(root);
  const logo = getComputedStyle(document.querySelector(".logo"));
  const cleanupIntro = playIntro({
    bg: theme.getPropertyValue("--bg").trim(),
    a: theme.getPropertyValue("--fg").trim(),
    t: theme.getPropertyValue("--accent").trim(),
    font: logo.fontFamily,
    weight: logo.fontWeight,
    deadline: Number(root.dataset.introDeadline),
  });
  root.classList.remove("intro-pending");
  window.addEventListener("pagehide", cleanupIntro, { once: true });
}
